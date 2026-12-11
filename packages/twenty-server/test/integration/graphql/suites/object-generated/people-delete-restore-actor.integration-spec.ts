import gql from 'graphql-tag';
import { makeGraphqlApiRequest } from 'test/integration/graphql/utils/make-graphql-api-request.util';

import { SEED_APPLE_WORKSPACE_ID } from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';

const updatedBy = async (personId: string) => {
  const [{ databaseSchema }] = await global.testDataSource.query(
    `SELECT "databaseSchema" FROM core.workspace WHERE id = $1`,
    [SEED_APPLE_WORKSPACE_ID],
  );
  const [row] = await global.testDataSource.query(
    `SELECT "updatedBySource" AS source, "updatedByWorkspaceMemberId" AS member FROM "${databaseSchema}".person WHERE id = $1`,
    [personId],
  );

  return row;
};

const mutate = async (query: string, id: string, token: string) => {
  const response = await makeGraphqlApiRequest(
    { query: gql(query), variables: { id } },
    token,
  );

  expect(response.body.errors).toBeUndefined();

  return response.body.data;
};

describe('who deleted or restored a person', () => {
  it('credits the deleting member and the restoring API key, not the last editor', async () => {
    const { createPerson } = await mutate(
      'mutation ($id: UUID) { createPerson(data: { id: $id, jobTitle: "Deleted and restored" }) { id } }',
      crypto.randomUUID(),
      API_KEY_ACCESS_TOKEN,
    );

    expect(await updatedBy(createPerson.id)).toMatchObject({
      source: 'API',
      member: null,
    });

    await mutate(
      'mutation ($id: UUID!) { deletePerson(id: $id) { id } }',
      createPerson.id,
      APPLE_JANE_ADMIN_ACCESS_TOKEN,
    );

    const deleted = await updatedBy(createPerson.id);

    expect(deleted.source).toBe('MANUAL');
    expect(deleted.member).not.toBeNull();

    await mutate(
      'mutation ($id: UUID!) { restorePerson(id: $id) { id } }',
      createPerson.id,
      API_KEY_ACCESS_TOKEN,
    );

    expect(await updatedBy(createPerson.id)).toMatchObject({
      source: 'API',
      member: null,
    });

    await mutate(
      'mutation ($id: UUID!) { destroyPerson(id: $id) { id } }',
      createPerson.id,
      APPLE_JANE_ADMIN_ACCESS_TOKEN,
    );
  });
});
