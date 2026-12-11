import { writeFileSync } from 'node:fs';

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
  `{ objects(paging: { first: 200 }) { edges { node { id nameSingular
    fields(paging: { first: 200 }) { edges { node { id name } } } } } } }`,
);
const person = objects.edges.find(
  (edge) => edge.node.nameSingular === 'person',
).node;
const emails = person.fields.edges.find((edge) => edge.node.name === 'emails')
  .node.id;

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

const blindRole = await role('Scope test: no people', (roleId) =>
  metadata(
    `mutation ($input: UpsertObjectPermissionsInput!) {
      upsertObjectPermissions(upsertObjectPermissionsInput: $input) { objectMetadataId }
    }`,
    {
      input: {
        roleId,
        objectPermissions: [
          {
            objectMetadataId: person.id,
            canReadObjectRecords: false,
            canUpdateObjectRecords: false,
            canSoftDeleteObjectRecords: false,
            canDestroyObjectRecords: false,
          },
        ],
      },
    },
  ),
);
const maskedRole = await role('Scope test: no e-mail', (roleId) =>
  metadata(
    `mutation ($input: UpsertFieldPermissionsInput!) {
      upsertFieldPermissions(upsertFieldPermissionsInput: $input) { fieldMetadataId }
    }`,
    {
      input: {
        roleId,
        fieldPermissions: [
          {
            objectMetadataId: person.id,
            fieldMetadataId: emails,
            canReadFieldValue: false,
            canUpdateFieldValue: false,
          },
        ],
      },
    },
  ),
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
const live = await key('Scope test');
const revoked = await key('Scope test, revoked');
await metadata(
  'mutation ($id: UUID!) { revokeApiKey(input: { id: $id }) { id } }',
  { id: revoked.key },
);

writeFileSync(
  process.argv[2],
  `${JSON.stringify({ admin, blind, masked, key: live, revoked }, null, 2)}\n`,
);
