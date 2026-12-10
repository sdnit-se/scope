import request from 'supertest';
import { ALLOWED_ORIGIN } from 'test/integration/graphql/suites/auth/user-sessions/constants/session-origins.constants';
import {
  extractSessionCookie,
  signInWithCookieCapture,
} from 'test/integration/graphql/suites/auth/user-sessions/utils/sign-in-with-cookie-capture.util';
import { callMcp, callMcpTool } from 'test/integration/utils/call-mcp.util';

type Row = Record<string, unknown> & { id: string };

const tool = async (
  toolName: string,
  toolArguments: object,
  token: Parameters<typeof callMcpTool>[0]['token'] = API_KEY_ACCESS_TOKEN,
) => {
  const result = await callMcpTool({ toolName, toolArguments, token });

  if (result.isError) {
    throw new Error(`${toolName} failed: ${result.content[0].text}`);
  }

  return result.structuredContent as { records: Row[] } & Row;
};

const mcp = () => request(`http://localhost:${APP_PORT}`).post('/mcp');

describe('MCP endpoint (integration)', () => {
  it('should answer an anonymous call with a pointer to the OAuth metadata', async () => {
    const response = await mcp().send({});

    expect(response.status).toBe(401);
    expect(response.headers['www-authenticate']).toContain(
      '/.well-known/oauth-protected-resource/mcp',
    );
  });

  it('should serve a modern client without a session', async () => {
    const { status, body } = await callMcp({
      method: 'tools/list',
      token: API_KEY_ACCESS_TOKEN,
    });

    expect(status).toBe(200);
    expect(
      body.result.tools.map((listed: { name: string }) => listed.name),
    ).toEqual([
      'schema',
      'find',
      'search',
      'create',
      'update',
      'delete',
      'restore',
      'metadata',
      'configure',
    ]);
  });

  it('should serve a legacy client that starts with initialize', async () => {
    const initialize = await mcp()
      .set('Authorization', `Bearer ${API_KEY_ACCESS_TOKEN}`)
      .set('Accept', 'application/json, text/event-stream')
      .send({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'legacy', version: '1' },
        },
      })
      .expect(200);

    expect(initialize.body.result.protocolVersion).toBe('2025-06-18');

    const tools = await mcp()
      .set('Authorization', `Bearer ${API_KEY_ACCESS_TOKEN}`)
      .set('Accept', 'application/json, text/event-stream')
      .set('Mcp-Session-Id', initialize.headers['mcp-session-id'])
      .set('MCP-Protocol-Version', '2025-06-18')
      .send({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
      .expect(200);

    expect(tools.body.result.tools).toHaveLength(9);
  });

  it('should describe a relation by the column that writes it', async () => {
    const { objects } = await tool('schema', { objects: ['person'] });
    const [person] = objects as { fields: Row[] }[];

    expect(person.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'company',
          relation: {
            type: 'MANY_TO_ONE',
            object: 'company',
            joinColumn: 'companyId',
          },
        }),
        expect.objectContaining({
          name: 'name',
          subfields: ['firstName', 'lastName'],
        }),
      ]),
    );
  });

  it('should write a note on a person as the API key, find it by search, and erase it', async () => {
    const title = `MCP note ${crypto.randomUUID().slice(0, 8)}`;
    const {
      records: [person],
    } = await tool('create', {
      object: 'person',
      records: [{ name: { firstName: 'MCP', lastName: title } }],
    });
    const {
      records: [note],
    } = await tool('create', { object: 'note', records: [{ title }] });

    expect(note.createdBy).toMatchObject({ source: 'API' });

    await tool('create', {
      object: 'noteTarget',
      records: [{ noteId: note.id, targetPersonId: person.id }],
    });

    const { records: targets } = await tool('find', {
      object: 'noteTarget',
      filter: { noteId: { eq: note.id } },
      fields: ['targetPerson'],
    });

    expect(targets).toEqual([
      expect.objectContaining({
        targetPerson: expect.objectContaining({ id: person.id }),
      }),
    ]);

    const { records: found } = await tool('search', {
      query: title,
      objects: ['note'],
    });

    expect(found).toEqual(
      expect.arrayContaining([{ object: 'note', id: note.id, label: title }]),
    );

    const { records: untouched } = await tool('restore', {
      object: 'note',
      id: note.id,
    });

    expect(untouched).toEqual([]);

    await tool('delete', { object: 'note', id: note.id });
    await tool('restore', { object: 'note', filter: { id: { eq: note.id } } });

    for (const [object, id] of [
      ['note', note.id],
      ['person', person.id],
    ]) {
      await tool('delete', { object, id, permanent: true });
    }

    const { records: left } = await tool('find', {
      object: 'note',
      filter: {
        id: { eq: note.id },
        or: [{ deletedAt: { is: 'NULL' } }, { deletedAt: { is: 'NOT_NULL' } }],
      },
    });

    expect(left).toEqual([]);
  });

  it('should refuse a join column as a field to return', async () => {
    const result = await callMcpTool({
      toolName: 'find',
      toolArguments: { object: 'person', fields: ['companyId'], limit: 1 },
      token: API_KEY_ACCESS_TOKEN,
    });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('companyId');
  });

  it('should change settings only through configure, for a key and for a session', async () => {
    const refused = await callMcpTool({
      toolName: 'metadata',
      toolArguments: {
        query: 'mutation { deleteOneField(input: { id: "x" }) { id } }',
      },
      token: API_KEY_ACCESS_TOKEN,
    });

    expect(refused.isError).toBe(true);

    const session = extractSessionCookie(
      await signInWithCookieCapture({ originHeader: ALLOWED_ORIGIN }),
    );
    const cookie = {
      Cookie: session?.cookieHeader ?? '',
      Origin: ALLOWED_ORIGIN,
    };
    const objects =
      '{ objects(paging: { first: 1000 }) { edges { node { id nameSingular } } } }';

    for (const caller of [API_KEY_ACCESS_TOKEN, cookie]) {
      const { data } = await tool('metadata', { query: objects }, caller);
      const note = (
        data as { objects: { edges: { node: Row }[] } }
      ).objects.edges.find(({ node }) => node.nameSingular === 'note');
      const field = async (query: string, variables: object) =>
        (await tool('configure', { query, variables }, caller)).data as Record<
          string,
          Row
        >;

      const { createOneField } = await field(
        'mutation ($input: CreateOneFieldMetadataInput!) { createOneField(input: $input) { id } }',
        {
          input: {
            field: {
              objectMetadataId: note?.node.id,
              type: 'TEXT',
              name: 'mcpProbe',
              label: 'MCP probe',
            },
          },
        },
      );

      await field(
        'mutation ($id: UUID!) { updateOneField(input: { id: $id, update: { isActive: false } }) { id } }',
        { id: createOneField.id },
      );
      await field(
        'mutation ($id: UUID!) { deleteOneField(input: { id: $id }) { id } }',
        { id: createOneField.id },
      );
    }
  });
});
