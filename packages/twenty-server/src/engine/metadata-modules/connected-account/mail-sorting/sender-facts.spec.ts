import { Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { PermissionsService } from 'src/engine/metadata-modules/permissions/permissions.service';
import { getWorkspaceSchemaName } from 'src/engine/workspace-datasource/utils/get-workspace-schema-name.util';
import { MailSortingStore } from './mail-sorting.store';

const fields = {
  person: [
    'emails',
    'company',
    'contactTypes',
    'candidateStatus',
    'isSubcontractor',
  ],
  company: ['customerRelationship'],
  opportunity: ['pointOfContact', 'company', 'salesStage', 'engagementType'],
  jobApplication: ['person'],
  workspaceMember: ['userEmail'],
};
const objects = Object.keys(fields);
const roles: Record<string, string[]> = {
  full: objects,
  sales: objects.filter((name) => name !== 'jobApplication'),
  recruiter: objects.filter((name) => name !== 'opportunity'),
  colleagues: ['workspaceMember'],
  none: [],
  limited: objects,
  hidden: objects,
};
const flatMaps = <Item extends { id: string }>(items: Item[]) => ({
  byUniversalIdentifier: Object.fromEntries(
    items.map((item) => [item.id, item]),
  ),
  universalIdentifierById: Object.fromEntries(items.map(({ id }) => [id, id])),
});
const metadata = Object.entries(fields).flatMap(([objectMetadataId, names]) =>
  ['id', 'deletedAt', ...names].map((name) => ({
    objectMetadataId,
    name,
    id: objectMetadataId + '.' + name,
    applicationId: 'app',
    isActive: true,
    type:
      name === 'emails'
        ? 'EMAILS'
        : ['person', 'pointOfContact', 'company'].includes(name)
          ? 'RELATION'
          : 'TEXT',
  })),
);
const flatObjectMetadataMaps = flatMaps(
  objects.map((id) => ({
    id,
    nameSingular: id,
    isActive: true,
    applicationId: 'app',
    fieldIds: metadata
      .filter((field) => field.objectMetadataId === id)
      .map((field) => field.id),
  })),
);
const flatFieldMetadataMaps = flatMaps(metadata);
const restricted = (ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, { canRead: false }]));
const permissionsData = {
  userWorkspaceRoleMap: Object.fromEntries(
    Object.keys(roles).map((id) => [id, id]),
  ),
  flatRoleMaps: flatMaps(
    Object.keys(roles).map((id) => ({
      id,
      rolePermissionFlagIds: [],
      canAccessAllTools: true,
    })),
  ),
  flatRolePermissionFlagMaps: flatMaps([]),
  flatApplicationMaps: { byId: {} },
  flatObjectMetadataMaps,
  flatFieldMetadataMaps,
  flatFieldMetadataMapsOrm: flatFieldMetadataMaps,
  rolesPermissions: Object.fromEntries(
    Object.entries(roles).map(([role, read]) => [
      role,
      Object.fromEntries(
        objects.map((id) => [
          id,
          {
            canReadObjectRecords: read.includes(id),
            restrictedFields: restricted(
              role === 'limited'
                ? [
                    'person.contactTypes',
                    'person.candidateStatus',
                    'person.isSubcontractor',
                    'company.customerRelationship',
                    'opportunity.engagementType',
                    'jobApplication.person',
                  ]
                : role === 'hidden'
                  ? ['person.emails', 'workspaceMember.userEmail']
                  : [],
            ),
          },
        ]),
      ),
    ]),
  ),
};
const fixture = (
  query: (sql: string) => Promise<unknown>,
  workspaceId = randomUUID(),
) => {
  const permissions: PermissionsService = Object.assign(
    Object.create(PermissionsService.prototype),
    {
      workspaceCacheService: { getOrRecompute: async () => permissionsData },
    },
  );
  const store: MailSortingStore = Object.assign(
    Object.create(MailSortingStore.prototype),
    {
      members: { manager: { query } },
      permissions,
      metadata: {
        getOrRecomputeManyOrAllFlatEntityMaps: async () => permissionsData,
      },
    },
  );
  return Object.assign(
    (userWorkspaceId: string, fresh = false) =>
      store.senderFacts({ workspaceId, userWorkspaceId }, fresh),
    {
      scope: (userWorkspaceId: string) =>
        store.senderScope({ workspaceId, userWorkspaceId }),
    },
  );
};
afterEach(() => jest.restoreAllMocks());

it('scopes the query and the cache to the mailbox owner’s readable objects and fields', async () => {
  const query = jest.fn(async (sql: string) => [
    ...(sql.includes('.person ')
      ? [
          {
            address: 'person@example.test',
            rank: sql.includes('_jobApplication') ? 3 : 7,
            sender: 'candidate',
          },
        ]
      : []),
    { address: 'team@example.test', rank: 1, sender: 'colleague' },
  ]);
  const facts = fixture(query);
  const team = { 'team@example.test': { sender: 'colleague' } };
  expect(await facts('full')).toEqual({
    ...team,
    'person@example.test': { sender: 'candidate' },
  });
  expect(await facts('sales')).toEqual({
    ...team,
    'person@example.test': { sender: 'contact' },
  });
  expect(query.mock.calls[1][0]).not.toContain('_jobApplication');
  await facts('recruiter');
  expect(query.mock.calls[2][0]).not.toContain('.opportunity');
  expect(await facts('colleagues')).toEqual(team);
  expect(query.mock.calls[3][0]).not.toContain('.person');
  await facts('limited');
  expect(query.mock.calls[4][0]).not.toMatch(
    /contactTypes|candidateStatus|isSubcontractor|customerRelationship|_jobApplication|opportunity/,
  );
  expect(await facts('none')).toEqual({});
  expect(await facts('hidden')).toEqual({});
  await facts('full');
  expect(query).toHaveBeenCalledTimes(5);
});

it('binds the tab preview to the member and their current read access without querying contacts', async () => {
  const query = jest.fn();
  const facts = fixture(query);
  const before = await facts.scope('full');
  expect(before).toBe(await facts.scope('full'));
  expect(before).not.toBe(await fixture(query).scope('full'));
  const roles = permissionsData.userWorkspaceRoleMap;
  try {
    roles.full = 'sales';
    expect(before).not.toBe(await facts.scope('full'));
  } finally {
    roles.full = 'full';
  }
  expect(query).not.toHaveBeenCalled();
});

it('omits inactive fields and reads only the current workspace schema', async () => {
  const workspaceId = randomUUID();
  const schema = getWorkspaceSchemaName(workspaceId);
  const query = jest.fn().mockResolvedValue([]);
  const field =
    flatFieldMetadataMaps.byUniversalIdentifier['person.candidateStatus'];
  try {
    field.isActive = false;
    await fixture(query, workspaceId)('full');
    const [sql] = query.mock.calls[0];
    expect(sql).not.toContain('candidateStatus');
    const tables = [...sql.matchAll(/(?:FROM|JOIN) ("?[\w.$"]+)/g)].map(
      ([, table]) => table,
    );
    expect(tables).toContain('"' + schema + '".person');
    expect(
      tables.every(
        (table) => table === 'LATERAL' || table.startsWith('"' + schema + '".'),
      ),
    ).toBe(true);
  } finally {
    field.isActive = true;
  }
});

it('compares the full rank across rows and folds Unicode addresses in JavaScript', async () => {
  const query = jest.fn().mockResolvedValue([
    { address: 'İ@example.test', rank: 5 },
    { address: 'i\u0307@example.test', rank: 3 },
    { address: 'other@example.test', rank: 3 },
    { address: 'OTHER@example.test', rank: 2 },
    { address: 'peer@example.test', rank: 7 },
    { address: 'bad@example.test', rank: 8 },
  ]);
  expect(await fixture(query)('full')).toEqual({
    'i\u0307@example.test': { sender: 'candidate' },
    'other@example.test': { sender: 'customer' },
    'peer@example.test': { sender: 'contact' },
  });
  expect(query.mock.calls[0][0]).not.toMatch(/lower\(/i);
});

it('shares reads for five minutes, evicts idle workspaces and refreshes on start', async () => {
  jest.useFakeTimers();
  const query = jest.fn().mockResolvedValue([]);
  const read = fixture(query);
  const baseline = jest.getTimerCount();
  await read('full');
  await read('full');
  expect(query).toHaveBeenCalledTimes(1);
  await read('full', true);
  await fixture(query)('full');
  expect(query).toHaveBeenCalledTimes(3);
  expect(jest.getTimerCount()).toBe(baseline + 2);
  jest.advanceTimersByTime(300000);
  expect(jest.getTimerCount()).toBe(baseline);
  await read('full');
  expect(query).toHaveBeenCalledTimes(4);
});

it('sorts without facts and logs no private detail on query failure', async () => {
  const warn = jest
    .spyOn(Logger.prototype, 'warn')
    .mockImplementation(() => undefined);
  await expect(
    fixture(jest.fn().mockRejectedValue(new Error('private')))('full'),
  ).resolves.toEqual({});
  expect(warn.mock.calls).toEqual([
    ['Mail sorting has no sender facts for this workspace'],
  ]);
});

const port = process.env.MAIL_SORTING_TEST_POSTGRES_PORT;
(port ? it : it.skip)(
  'ranks the readable evidence in PostgreSQL for each role',
  async () => {
    jest.useRealTimers();
    const db = new Client({
      host: '127.0.0.1',
      port: Number(port),
      database: 'postgres',
      user: 'postgres',
    });
    const workspaceId = randomUUID();
    const schema = getWorkspaceSchemaName(workspaceId);
    await db.connect();
    try {
      await db.query(`BEGIN; CREATE SCHEMA "${schema}"; SET LOCAL search_path TO "${schema}";
      CREATE TABLE person(id int,"emailsPrimaryEmail" text,"emailsAdditionalEmails" jsonb,"companyId" int,"contactTypes" text[],"candidateStatus" text,"isSubcontractor" boolean,"deletedAt" timestamp);
      CREATE TABLE company(id int,"customerRelationship" text,"deletedAt" timestamp);
      CREATE TABLE "_jobApplication"("personId" int,"deletedAt" timestamp);
      CREATE TABLE opportunity("companyId" int,"pointOfContactId" int,"salesStage" text,"engagementType" text,"deletedAt" timestamp);
      CREATE TABLE "workspaceMember"("userEmail" text,"deletedAt" timestamp);
      INSERT INTO "workspaceMember" VALUES ('Team@example.test',null),('former@example.test',now());
      INSERT INTO company VALUES(1,'CURRENT'),(2,'FORMER'),(3,'DESIRED');
      INSERT INTO person SELECT i,i||'@example.test',null,i FROM generate_series(1,18) i;
      UPDATE person SET "emailsAdditionalEmails"='["Shared@example.test","Team@example.test"]' WHERE id=1;
      UPDATE person SET "emailsAdditionalEmails"='["shared@example.test"]',"contactTypes"='{RECRUITMENT}' WHERE id=4;
      UPDATE person SET "contactTypes"='{CUSTOMER,RECRUITMENT}' WHERE id=5;
      UPDATE person SET "contactTypes"='{CONSULTANT_BROKER}' WHERE id=6;
      UPDATE person SET "candidateStatus"='ACTIVE' WHERE id=7;
      UPDATE person SET "isSubcontractor"=true WHERE id=8;
      INSERT INTO "_jobApplication" VALUES(9,null),(10,now());
      INSERT INTO opportunity VALUES (11,null,'CLOSED_WON','SALES'),(12,null,'CLOSED_LOST','SALES'),(13,null,'OPEN',null),(14,null,'CLOSED_WON','RECRUITMENT'),(null,15,'OPEN','SALES'),(null,16,'OPEN','RECRUITMENT'); INSERT INTO opportunity VALUES (null,17,'OPEN','SALES',now());
      UPDATE person SET "deletedAt"=now() WHERE id=18;`);
      const read = fixture(
        async (sql) => (await db.query(sql)).rows,
        workspaceId,
      );
      const all = await read('full');
      expect(
        Array.from(
          { length: 18 },
          (_, index) => all[index + 1 + '@example.test']?.sender,
        ),
      ).toEqual([
        'customer',
        'customer',
        'prospect',
        'candidate',
        'customer',
        'partner',
        'candidate',
        'candidate',
        'candidate',
        'contact',
        'customer',
        'contact',
        'prospect',
        'contact',
        'prospect',
        'contact',
        'contact',
        undefined,
      ]);
      expect(all['shared@example.test'].sender).toBe('candidate');
      expect((await read('sales'))['9@example.test'].sender).toBe('contact');
      expect((await read('recruiter'))['11@example.test'].sender).toBe(
        'contact',
      );
      expect(await read('colleagues')).toEqual({
        'team@example.test': { sender: 'colleague' },
      });
      expect((await read('limited'))['5@example.test'].sender).toBe('contact');
      expect(await read('hidden')).toEqual({});
      await db.query('DELETE FROM "_jobApplication"');
      expect((await read('full', true))['9@example.test'].sender).toBe(
        'contact',
      );
    } finally {
      await db.query('ROLLBACK');
      await db.end();
      jest.useFakeTimers();
    }
  },
);
