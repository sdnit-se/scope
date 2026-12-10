import {
  makeMcpHandler,
  type McpServices,
} from 'src/engine/api/mcp/mcp.toolkit';
import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';

const authContext = {
  type: 'apiKey',
  workspace: { id: 'workspace-id' },
} as WorkspaceAuthContext;

const queryRunnerContext = { flatObjectMetadata: { nameSingular: 'person' } };

const services = {
  context: {
    build: jest.fn(async () => ({
      queryRunnerContext,
      selectedFields: { id: true, name: { firstName: true }, city: true },
    })),
  },
  find: {
    execute: jest.fn(async () => ({
      results: {
        records: [{ id: 'person-1', city: 'Oslo' }],
        totalCount: 1,
        pageInfo: { hasNextPage: true, endCursor: 'cursor-1' },
      },
    })),
  },
  create: { execute: jest.fn(async () => ({ results: [{ id: 'note-1' }] })) },
  many: {
    update: { execute: jest.fn(async () => ({ results: [] })) },
    remove: { execute: jest.fn(async () => ({ results: [{ id: 'p-1' }] })) },
    destroy: { execute: jest.fn(async () => ({ results: [{ id: 'p-1' }] })) },
    restore: { execute: jest.fn(async () => ({ results: [] })) },
  },
  one: {
    update: { execute: jest.fn(async () => ({ results: { id: 'p-1' } })) },
    remove: { execute: jest.fn(async () => ({ results: { id: 'p-1' } })) },
    destroy: { execute: jest.fn(async () => ({ results: { id: 'p-1' } })) },
  },
  search: {},
  maps: {},
} as unknown as McpServices;

const metadata = jest.fn(async () => ({
  data: { createOneField: { id: 'f' } },
}));

let handle: ReturnType<typeof makeMcpHandler>;

const META = {
  'io.modelcontextprotocol/protocolVersion': '2026-07-28',
  'io.modelcontextprotocol/clientCapabilities': {},
};

const post = async (
  method: string,
  params: Record<string, unknown> = {},
  headers: Record<string, string> = {},
) => {
  const name: Record<string, string> =
    typeof params.name === 'string' ? { 'mcp-name': params.name } : {};
  const response = await handle(
    new Request('http://localhost/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'mcp-protocol-version': '2026-07-28',
        'mcp-method': method,
        ...name,
        ...headers,
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method,
        params: { ...params, _meta: META },
      }),
    }),
    { authContext, metadata },
  );

  return { response, body: await response.json() };
};

const call = async (name: string, args: Record<string, unknown>) =>
  (await post('tools/call', { name, arguments: args })).body.result;

describe('MCP toolkit', () => {
  beforeAll(() => {
    jest.useRealTimers();
    handle = makeMcpHandler(services);
  });
  beforeEach(() => jest.clearAllMocks());

  it('lists nine tools whose annotations tell reads from writes', async () => {
    const { body } = await post('tools/list');
    const hints = Object.fromEntries(
      body.result.tools.map(
        (tool: { name: string; annotations: Record<string, boolean> }) => [
          tool.name,
          [
            tool.annotations.readOnlyHint,
            tool.annotations.destructiveHint,
            tool.annotations.idempotentHint,
          ],
        ],
      ),
    );

    expect(hints).toEqual({
      schema: [true, false, true],
      find: [true, false, true],
      search: [true, false, true],
      create: [false, false, false],
      update: [false, true, false],
      delete: [false, true, true],
      restore: [false, false, false],
      metadata: [true, false, true],
      configure: [false, true, false],
    });
    expect(body.result.ttlMs).toBe(3600000);
  });

  it('advertises the modern and legacy protocol versions', async () => {
    const { body } = await post('server/discover');

    expect(body.result.supportedVersions).toEqual([
      '2026-07-28',
      '2025-11-25',
      '2025-06-18',
      '2025-03-26',
    ]);
  });

  it('finds records through the common query runner with a stable order', async () => {
    const result = await call('find', {
      object: 'person',
      filter: { city: { eq: 'Oslo' } },
      limit: 500,
    });

    expect(services.context.build).toHaveBeenCalledWith({
      authContext,
      objectName: 'person',
    });
    expect(services.find.execute).toHaveBeenCalledWith(
      {
        filter: { city: { eq: 'Oslo' } },
        orderBy: [{ id: 'AscNullsLast' }],
        first: 200,
        after: undefined,
        selectedFields: {
          id: true,
          name: { firstName: true },
          city: true,
          totalCount: true,
        },
      },
      queryRunnerContext,
    );
    expect(result.structuredContent).toEqual({
      records: [{ id: 'person-1', city: 'Oslo' }],
      totalCount: 1,
      next: 'cursor-1',
    });
  });

  it('writes one record by id and many by filter, erasing only when asked', async () => {
    const one = await call('delete', { object: 'person', id: 'p-1' });

    expect(one.structuredContent).toEqual({ records: [{ id: 'p-1' }] });
    expect(services.one.remove.execute).toHaveBeenCalledWith(
      { id: 'p-1', selectedFields: { id: true } },
      queryRunnerContext,
    );

    await call('delete', {
      object: 'person',
      filter: { city: { eq: 'Oslo' } },
      permanent: true,
    });

    expect(services.many.destroy.execute).toHaveBeenCalledTimes(1);
    expect(services.many.remove.execute).not.toHaveBeenCalled();
    expect(services.one.destroy.execute).not.toHaveBeenCalled();
  });

  it('restores only records that are in the trash', async () => {
    await call('restore', { object: 'person', id: 'p-1' });

    expect(services.many.restore.execute).toHaveBeenCalledWith(
      {
        filter: {
          and: [{ id: { eq: 'p-1' } }, { deletedAt: { is: 'NOT_NULL' } }],
        },
        selectedFields: { id: true },
      },
      queryRunnerContext,
    );

    for (const untargeted of [{}, { filter: { and: [{}] } }]) {
      const result = await call('restore', { object: 'person', ...untargeted });

      expect(result.isError).toBe(true);
    }
    expect(services.many.restore.execute).toHaveBeenCalledTimes(1);
  });

  it('reports a refused write as a tool error', async () => {
    jest
      .mocked(services.create.execute)
      .mockRejectedValueOnce(new Error('Permission denied'));

    const result = await call('create', { object: 'note', records: [{}] });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Permission denied');
  });

  it('keeps metadata read-only and runs configure as the caller', async () => {
    const refused = await call('metadata', {
      query: 'mutation { deleteOneField(input: { id: "f" }) { id } }',
    });

    expect(refused.isError).toBe(true);
    expect(metadata).not.toHaveBeenCalled();

    const query = 'mutation { createOneField(input: $input) { id } }';
    const changed = await call('configure', { query });

    expect(changed.structuredContent).toEqual({
      data: { createOneField: { id: 'f' } },
    });
    expect(metadata).toHaveBeenCalledWith({ query });
  });

  it('serves legacy clients that start with initialize', async () => {
    const response = await handle(
      new Request('http://localhost/mcp', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: {
            protocolVersion: '2025-11-25',
            capabilities: {},
            clientInfo: { name: 'legacy', version: '1' },
          },
        }),
      }),
      { authContext, metadata },
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('mcp-session-id')).toBeTruthy();
    expect((await response.json()).result.protocolVersion).toBe('2025-11-25');
  });
});
