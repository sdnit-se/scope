import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { computePackageJsonChecksum } = createRequire(
  `${process.cwd()}/package.json`,
)('twenty-shared/application');

const server = process.env.SERVER_URL;
const origin = server;

const call = async (path, token, query, variables = {}) => {
  const response = await fetch(`${server}/${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });
  const answer = await response.json();
  if (answer.errors) throw new Error(JSON.stringify(answer.errors));
  return answer.data;
};

const signIn = async (email) => {
  const { getLoginTokenFromCredentials: login } = await call(
    'metadata',
    null,
    `mutation ($email: String!, $origin: String!) {
      getLoginTokenFromCredentials(email: $email, password: "tim@apple.dev", origin: $origin) { loginToken { token } }
    }`,
    { email, origin },
  );
  const { getAuthTokensFromLoginToken: auth } = await call(
    'metadata',
    null,
    `mutation ($token: String!, $origin: String!) {
      getAuthTokensFromLoginToken(loginToken: $token, origin: $origin) {
        tokens { accessOrWorkspaceAgnosticToken { token } }
      }
    }`,
    { token: login.loginToken.token, origin },
  );
  const token = auth.tokens.accessOrWorkspaceAgnosticToken.token;
  const { currentUser } = await call(
    'metadata',
    token,
    '{ currentUser { workspaceMember { id } } }',
  );
  return { token, member: currentUser.workspaceMember.id };
};

const admin = await signIn('tim@apple.dev');
const metadata = (query, variables) =>
  call('metadata', admin.token, query, variables);

const { getRoles: roles } = await metadata('{ getRoles { id label } }');
const adminRole = roles.find((role) => role.label === 'Admin').id;
const { objects } = await metadata(
  `{ objects(paging: { first: 200 }) { edges { node { id nameSingular universalIdentifier
    fields(paging: { first: 200 }) { edges { node { id name } } } } } } }`,
);
const object = (name) =>
  objects.edges.find((edge) => edge.node.nameSingular === name).node;
const field = (owner, name) =>
  owner.fields.edges.find((edge) => edge.node.name === name).node.id;
const person = object('person');
const company = object('company');

const role = async (label, permissions) => {
  const { createOneRole } = await metadata(
    `mutation ($input: CreateRoleInput!) { createOneRole(createRoleInput: $input) { id } }`,
    {
      input: {
        label,
        canReadAllObjectRecords: true,
        canUpdateAllObjectRecords: true,
        canSoftDeleteAllObjectRecords: true,
        canDestroyAllObjectRecords: true,
        canBeAssignedToUsers: true,
      },
    },
  );
  await permissions(createOneRole.id);
  return createOneRole.id;
};

const unreadableObject = (owner) => (roleId) =>
  metadata(
    `mutation ($input: UpsertObjectPermissionsInput!) {
      upsertObjectPermissions(upsertObjectPermissionsInput: $input) { objectMetadataId }
    }`,
    {
      input: {
        roleId,
        objectPermissions: [
          {
            objectMetadataId: owner.id,
            canReadObjectRecords: false,
            canUpdateObjectRecords: false,
            canSoftDeleteObjectRecords: false,
            canDestroyObjectRecords: false,
          },
        ],
      },
    },
  );

const unreadableField = (owner, name) => (roleId) =>
  metadata(
    `mutation ($input: UpsertFieldPermissionsInput!) {
      upsertFieldPermissions(upsertFieldPermissionsInput: $input) { fieldMetadataId }
    }`,
    {
      input: {
        roleId,
        fieldPermissions: [
          {
            objectMetadataId: owner.id,
            fieldMetadataId: field(owner, name),
            canReadFieldValue: false,
            canUpdateFieldValue: false,
          },
        ],
      },
    },
  );

const blindRole = await role('Scope test: no people', unreadableObject(person));
const maskedRole = await role(
  'Scope test: no e-mail',
  unreadableField(person, 'emails'),
);
const untitledRole = await role(
  'Scope test: no job title',
  unreadableField(person, 'jobTitle'),
);
const companylessRole = await role(
  'Scope test: no companies',
  unreadableObject(company),
);

const probe = {
  application: '5c09e7a1-0000-4000-8000-000000000001',
  role: '5c09e7a1-0000-4000-8000-000000000002',
  object: '5c09e7a1-0000-4000-8000-000000000003',
  relation: '5c09e7a1-0000-4000-8000-000000000004',
  inverse: '5c09e7a1-0000-4000-8000-000000000005',
  name: '5c09e7a1-0000-4000-8000-000000000006',
};
await metadata(
  `mutation ($input: CreateApplicationRegistrationInput!) {
    createApplicationRegistration(input: $input) { applicationRegistration { id } }
  }`,
  { input: { name: 'Scope probe', universalIdentifier: probe.application } },
);
await metadata(
  `mutation ($id: String!) {
    createDevelopmentApplication(universalIdentifier: $id, name: "Scope probe") { id }
  }`,
  { id: probe.application },
);
const packageJson = JSON.stringify({ name: 'scope-probe', version: '1.0.0' });
const upload = new FormData();
upload.append(
  'operations',
  JSON.stringify({
    query: `mutation ($file: Upload!, $id: String!) {
      uploadApplicationFile(file: $file, applicationUniversalIdentifier: $id,
        fileFolder: Dependencies, filePath: "package.json") { id }
    }`,
    variables: { file: null, id: probe.application },
  }),
);
upload.append('map', JSON.stringify({ 0: ['variables.file'] }));
upload.append('0', new Blob([packageJson], { type: 'application/json' }), 'package.json');
const uploaded = await fetch(`${server}/metadata`, {
  method: 'POST',
  headers: { authorization: `Bearer ${admin.token}`, 'apollo-require-preflight': 'true' },
  body: upload,
}).then((response) => response.json());
if (uploaded.errors) throw new Error(JSON.stringify(uploaded.errors));
await metadata(
  'mutation ($manifest: JSON!) { syncApplication(manifest: $manifest) { actions } }',
  {
    manifest: {
      application: {
        universalIdentifier: probe.application,
        defaultRoleUniversalIdentifier: probe.role,
        displayName: 'Scope probe',
        description: 'A relation to people whose read is switched off',
        applicationVariables: {},
        packageJsonChecksum: computePackageJsonChecksum(packageJson),
        yarnLockChecksum: null,
      },
      roles: [{ universalIdentifier: probe.role, label: 'Scope probe' }],
      objects: [
        {
          universalIdentifier: probe.object,
          nameSingular: 'scopeProbe',
          namePlural: 'scopeProbes',
          labelSingular: 'Scope probe',
          labelPlural: 'Scope probes',
          labelIdentifierFieldMetadataUniversalIdentifier: probe.name,
          fields: [
            { universalIdentifier: probe.name, type: 'TEXT', name: 'name', label: 'Name' },
          ],
        },
      ],
      fields: [
        {
          universalIdentifier: probe.relation,
          objectUniversalIdentifier: probe.object,
          type: 'RELATION',
          name: 'person',
          label: 'Person',
          disabledFieldPermissionActions: ['canReadFieldValue'],
          relationTargetFieldMetadataUniversalIdentifier: probe.inverse,
          relationTargetObjectMetadataUniversalIdentifier:
            person.universalIdentifier,
          universalSettings: {
            relationType: 'MANY_TO_ONE',
            joinColumnName: 'personId',
            onDelete: 'SET_NULL',
          },
        },
        {
          universalIdentifier: probe.inverse,
          objectUniversalIdentifier: person.universalIdentifier,
          type: 'RELATION',
          name: 'scopeProbes',
          label: 'Scope probes',
          relationTargetFieldMetadataUniversalIdentifier: probe.relation,
          relationTargetObjectMetadataUniversalIdentifier: probe.object,
          universalSettings: { relationType: 'ONE_TO_MANY' },
        },
      ],
      permissionFlags: [],
      skills: [],
      agents: [],
      logicFunctions: [],
      frontComponents: [],
      publicAssets: [],
      views: [],
      viewFields: [],
      navigationMenuItems: [],
      pageLayouts: [],
      pageLayoutTabs: [],
      pageLayoutWidgets: [],
      commandMenuItems: [],
      timelineActivityTypes: [],
      settingsMenuItems: [],
    },
  },
);

const member = async (email, roleId) => {
  const { member } = await signIn(email);
  await metadata(
    `mutation ($member: UUID!, $role: UUID!) {
      updateWorkspaceMemberRole(workspaceMemberId: $member, roleId: $role) { id }
    }`,
    { member, role: roleId },
  );
  return signIn(email);
};

const key = async (name) => {
  const expiresAt = '2126-01-01T00:00:00.000Z';
  const { createApiKey } = await metadata(
    `mutation ($input: CreateApiKeyInput!) { createApiKey(input: $input) { id } }`,
    { input: { name, expiresAt, roleId: adminRole } },
  );
  const { generateApiKeyToken } = await metadata(
    `mutation ($id: UUID!, $expiresAt: String!) {
      generateApiKeyToken(apiKeyId: $id, expiresAt: $expiresAt) { token }
    }`,
    { id: createApiKey.id, expiresAt },
  );
  return { token: generateApiKeyToken.token, key: createApiKey.id };
};

const blind = await member('jony.ive@apple.dev', blindRole);
const masked = await member('phil.schiler@apple.dev', maskedRole);
const untitled = await member('aaron.munoz185@apple.dev', untitledRole);
const companyless = await member('aaron.ortiz245@apple.dev', companylessRole);
const live = await key('Scope test');
const revoked = await key('Scope test, revoked');
await metadata(
  'mutation ($id: UUID!) { revokeApiKey(input: { id: $id }) { id } }',
  { id: revoked.key },
);

writeFileSync(
  process.argv[2],
  `${JSON.stringify({ admin, blind, masked, untitled, companyless, key: live, revoked }, null, 2)}\n`,
);
