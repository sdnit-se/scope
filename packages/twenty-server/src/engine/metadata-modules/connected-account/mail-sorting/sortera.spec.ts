import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Test } from '@nestjs/testing';
import { CustomPermissionGuard } from 'src/engine/guards/custom-permission.guard';
import { MailSortingStore } from './mail-sorting.store';
import { CacheLockService } from 'src/engine/core-modules/cache-lock/cache-lock.service';
import { createHash, randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import RedisMock from 'ioredis-mock';
import { EventEmitter, once } from 'node:events';
import { createServer } from 'node:http';
import { promisify } from 'node:util';
import { execFile, type ChildProcess } from 'node:child_process';
import { google } from 'googleapis';
import { z } from 'zod';
import { CacheLockException } from 'src/engine/core-modules/cache-lock/exceptions/cache-lock.exception';

import { MailSortingService } from './mail-sorting.service';
import { updateLabels } from './gmail-labels';
import { sortera, SorteraError, reviewSchema, warnFailure } from './sortera';

jest.mock('node:child_process', () => ({
  ...jest.requireActual('node:child_process'),
  execFile: jest.fn(),
}));
jest.mock('./gmail-labels', () => {
  const actual = jest.requireActual('./gmail-labels');
  return { ...actual, updateLabels: jest.fn(actual.updateLabels) };
});
jest.mock('./sortera', () => {
  const actual = jest.requireActual('./sortera');
  return { ...actual, sortera: jest.fn(actual.sortera) };
});
const previewId = '180e2555-b0a2-42f3-8797-86411ad56321';
const account = 'seller@example.test';
const label = {
  key: 'project',
  name: 'Project',
  on: true,
  action: 'label' as const,
  ask: 'Project mail for project@example.test',
};
const config = { labels: [label] };
const ids = ['one', 'two'];
const mails = ids.map((id) => ({ mail: { id } }));
const request = {
  action: 'start',
  account,
  config,
  previewId,
  mails,
  include: true,
  future: true,
  manual: { two: ['project'] },
};
const facts = { 'anna@customer.test': { sender: 'customer' } };
const authorize = jest.fn();
const connection = { account, config, scope: 'readonly', historyId: '41' };
const client = new google.auth.OAuth2();
client.setCredentials({ access_token: 'fixture' });
const service = Object.assign(Object.create(MailSortingService.prototype), {
  store: {
    load: () => connection,
    owner: jest.fn(),
    save: jest.fn(),
    forgetPreviews: jest.fn(),
    recorded: () => new Map(),
    answers: async () => ({ known: {}, keep: jest.fn(), entries: {} }),
    senderFacts: jest.fn(async () => facts),
    recall: () => ({
      account,
      id: previewId,
      inbox: ids,
      ids,
      historyId: connection.historyId,
    }),
  },
  google: { client: () => client, authorize },
  exclusive: (_: unknown, run: () => Promise<void>) => run(),
});
const standIn = (script: string, timeout?: number, command = 'review') => {
  const binary =
    jest.requireActual<typeof import('node:child_process')>(
      'node:child_process',
    );
  const env = jest.replaceProperty(process, 'env', {
    ...process.env,
    SORTERA_ACCOUNT_ID: 'example',
    SORTERA_TOKEN_FILE: 'unused',
  });
  jest.mocked(execFile).mockImplementation(((
    _: string,
    args: string[],
    options: object,
    cb: () => void,
  ) => {
    expect(args).toEqual([command]);
    return binary.execFile(
      process.execPath,
      ['-e', script],
      timeout ? { ...options, timeout } : options,
      cb,
    );
  }) as typeof execFile);
  return env;
};
it('passes saved rules and who the senders are to the new mail command', async () => {
  const input = {
    config,
    account,
    accessToken: 'fixture',
    since: '41',
    facts,
  };
  const script = `
 const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
 require('node:assert/strict').deepEqual(input,${JSON.stringify(input)});
 console.log(JSON.stringify({historyId:'42',mails:[]}));`;
  const env = standIn(script);
  try {
    connection.scope = 'modify';
    const owner = { workspaceId: randomUUID(), userWorkspaceId: randomUUID() };
    await service.newMail(owner);
    expect(service.store.senderFacts).toHaveBeenCalledWith(owner);
    expect(service.store.save).toHaveBeenCalledWith(
      owner,
      expect.objectContaining({ historyId: '42' }),
    );
  } finally {
    connection.scope = 'readonly';
    env.restore();
  }
});
it.each(['decide', 'start'])(
  'rejects evidence outside the preview before %s',
  async (action) => {
    const foreign = [{ mail: { id: 'other' } }];
    const engine = jest.mocked(sortera).mockClear();
    await expect(
      service.command({}, { ...request, action, mails: foreign }),
    ).rejects.toThrow();
    expect(engine).not.toHaveBeenCalled();
  },
);
it('asks with the exact settings at start and uses server decisions or label-only corrections', async () => {
  const choices = ids.map((id) => ({
    id,
    labels: ['project'],
    skipsInbox: false,
  }));
  jest.mocked(sortera).mockResolvedValueOnce({
    labels: [],
    unasked: [],
    mails: choices.map((c) => ({
      ...c,
      labels: c.id === 'two' ? ['other'] : c.labels,
      inInbox: true,
      skipsInbox: c.id === 'two',
      evidence: {},
    })),
  });
  await service.command(
    {},
    { ...request, choices: [{ ...choices[0], skipsInbox: true }] },
  );
  expect(service.store.senderFacts).toHaveBeenLastCalledWith({}, true);
  expect(sortera).toHaveBeenLastCalledWith({
    config,
    mails,
    ask: true,
    client,
    account,
    facts,
  });
  jest.mocked(sortera).mockResolvedValueOnce({
    labels: [],
    unasked: [],
    mails: [],
  });
  Object.assign(service.store, { remember: jest.fn() });
  await service.command({}, { ...request, action: 'decide', ask: false });
  expect(sortera).toHaveBeenLastCalledWith({ config, mails, ask: false });
  expect(authorize.mock.calls[0][2]).toEqual({
    account,
    config,
    future: true,
    choices,
  });
});

it.each(['start', 'decide', 'correct'])(
  'refuses %s made under another account before using the mailbox',
  async (action) => {
    const engine = jest.mocked(sortera).mockClear();
    const client = jest
      .spyOn(service.google, 'client')
      .mockImplementation(() => {
        throw new Error('unexpected mailbox');
      });
    try {
      await expect(
        service.command(
          {},
          {
            ...request,
            action,
            account: 'other@example.test',
            id: ids[0],
            labels: ['project'],
          },
        ),
      ).rejects.toMatchObject({ status: 409 });
      expect(engine).not.toHaveBeenCalled();
      expect(client).not.toHaveBeenCalled();
    } finally {
      client.mockRestore();
    }
  },
);
it.each([false, true])(
  'keeps decisions offline for a future-only or entirely manual start (include %s)',
  async (include) => {
    const manual = include ? { one: ['project'], two: ['project'] } : {};
    const engine = jest.mocked(sortera).mockResolvedValueOnce({
      labels: [],
      unasked: [],
      mails: ids.map((id) => ({
        id,
        labels: [],
        skipsInbox: true,
        inInbox: true,
        evidence: {},
      })),
    });
    await service.command({}, { ...request, include, manual });
    expect(engine).toHaveBeenLastCalledWith({
      config,
      mails,
      ask: true,
      ...(include ? { facts } : {}),
    });
    expect(authorize.mock.lastCall?.[2].choices).toHaveLength(include ? 2 : 0);
  },
);
const seen = {
  who: 'vendor',
  what: 'newsletter',
  p_who: 0.9,
  p_what: 0.8,
  needs_me: 0.2,
  now: 0.1,
  money: 0.1,
  recruiting: 0.2,
  many: 0.95,
};
const answers = { [label.ask]: 0.75 };
const evidence = {
  model: 'clef',
  seen: { ...seen, subject: 'private subject' },
  answers: { ...answers, 'private@example.test': 0.1 },
  facts: { sender: 'correspondent' as const, company: 'private company' },
  mail: {
    snippet: 'private text',
    from_address: 'private@example.test',
    from_name: 'private name',
  },
};
const known = { model: 'clef', seen, answers, wrote: true };

describe('personal preview isolation', () => {
  const owner = { userWorkspaceId: randomUUID(), workspaceId: randomUUID() };
  const key = 'sortera:' + owner.userWorkspaceId + ':seen';
  const port = process.env.MAIL_SORTING_TEST_REDIS_PORT;
  let redis: Redis;
  beforeAll(() => {
    jest.useRealTimers();
    redis = port ? new Redis(Number(port), '127.0.0.1') : new RedisMock();
  });
  const personal = {
    ...connection,
    scope: 'readonly' as const,
    refreshToken: 'fixture',
    connectionId: randomUUID(),
  };
  let current:
    | (Omit<typeof personal, 'historyId'> & { historyId?: string })
    | undefined;
  const store: MailSortingStore = Object.assign(
    Object.create(MailSortingStore.prototype),
    {
      redis: { getClient: () => redis },
      owner: () => owner,
      load: async () => current && { ...current },
      members: { sql: async () => [] },
      recorded: async () => new Map(),
      senderFacts: async () => facts,
    },
  );
  const other = 'other@example.test';
  const otherId = randomUUID();
  let linked = true;
  const preview = async (
    accountId = 'personal',
    during?: () => Promise<void>,
    closeAtCommit: boolean | 'submitted' = false,
    locks?: CacheLockService,
  ) => {
    const { MailSortingController } =
      await import('../controllers/mail-sorting.controller');
    const parts: string[] = [];
    const response = Object.assign(new EventEmitter(), {
      headersSent: false,
      set: jest.fn(),
      write(line: string) {
        this.headersSent = true;
        parts.push(line);
      },
      end(line?: string) {
        if (line) parts.push(line);
      },
    });
    const controller = Object.assign(
      Object.create(MailSortingController.prototype),
      {
        store,
        google: { client: () => client },
        connected: { getClient: () => client },
        accounts: {
          findOne: () =>
            linked && {
              id: otherId,
              handle: other,
              scopes: ['https://www.googleapis.com/auth/gmail.readonly'],
            },
        },
        sorting: locks
          ? Object.assign(Object.create(MailSortingService.prototype), {
              locks,
            })
          : {
              exclusive: async (_: unknown, run: () => Promise<void>) => {
                if (closeAtCommit === true) response.emit('close');
                return run();
              },
            },
      },
    );
    if (closeAtCommit === 'submitted') {
      const remember = store.remember.bind(store);
      jest.spyOn(store, 'remember').mockImplementationOnce((...args) => {
        const submitted = remember(...args);
        response.emit('close');
        return submitted;
      });
    }
    let input: object | undefined;
    jest.mocked(sortera).mockImplementationOnce(async (request, _, emit) => {
      input = request;
      if (!emit) throw new Error('expected stream');
      await emit({ labels: [] });
      await emit({ ids });
      for (const id of ids) {
        await emit({
          mail: {
            id,
            labels: [],
            inInbox: true,
            skipsInbox: false,
            evidence:
              id === 'one'
                ? evidence
                : { ...evidence, facts: { sender: 'unknown' } },
          },
        });
        if (id === 'one') await during?.();
      }
      await emit({ unasked: [], unread: 0 });
    });
    await controller.preview({}, owner.userWorkspaceId, accountId, response);
    return {
      input,
      last: parts.length ? JSON.parse(parts[parts.length - 1]) : undefined,
    };
  };
  beforeEach(() => {
    current = { ...personal };
    linked = true;
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });
  afterEach(async () => {
    jest.restoreAllMocks();
    await store.disconnect(owner);
  });
  afterAll(() => {
    redis.disconnect();
    jest.useFakeTimers();
  });

  it.each([
    { account: other, automatic: true },
    { account, automatic: false },
  ])('refuses a switch between status and preview (%j)', async (expected) => {
    const { MailSortingController } =
      await import('../controllers/mail-sorting.controller');
    const controller = Object.assign(
      Object.create(MailSortingController.prototype),
      {
        store,
        mailbox: () => ({ client, handle: account, connection: personal }),
      },
    );
    const engine = jest.mocked(sortera).mockClear();
    await expect(
      controller.preview(
        {},
        owner.userWorkspaceId,
        'personal',
        new EventEmitter(),
        expected,
      ),
    ).rejects.toMatchObject({ status: 409 });
    expect(engine).not.toHaveBeenCalled();
  });
  it('only reuses answers on the original personal connection, even with overlapping mail ids', async () => {
    await preview();
    const saved = await redis.hgetall(key);
    const second = await preview(otherId);
    expect(second.input).not.toHaveProperty('known', expect.anything());
    expect(second.input).not.toHaveProperty('config', expect.anything());
    expect(await redis.hgetall(key)).toEqual(saved);
    expect((await preview()).input).toMatchObject({ known: { one: known } });
    current = { ...personal, connectionId: randomUUID() };
    expect((await preview()).input).toMatchObject({ known: {} });
    current = { ...current, account: other };
    expect((await preview()).input).toMatchObject({ known: {} });
  });
  it('cannot replace the personal preview if the linked account disappears during a read', async () => {
    const first = await preview();
    const saved = await redis.hgetall(key);
    const result = await preview(otherId, async () => {
      linked = false;
    });
    expect(result.last).toEqual({ failed: true });
    expect(await redis.hgetall(key)).toEqual(saved);
    expect(
      (await store.recall(owner, 'preview', first.last.previewId))?.id,
    ).toBe(first.last.previewId);
  });
  it('does not let a cached identity decide mail after a contact changes or disappears', async () => {
    const first = await store.answers(owner, personal);
    for (const sender of [
      'customer',
      'colleague',
      'candidate',
      'contact',
      'prospect',
      'partner',
    ])
      first.keep(sender, {
        ...evidence,
        seen: { ...seen, who: 'customer' },
        facts: { sender },
      });
    await store.remember(
      owner,
      'preview',
      { account, inbox: ids, ids, historyId: null },
      undefined,
      first.entries,
    );
    expect(await redis.hlen(key)).toBe(0);
    const second = await store.answers(owner, personal);
    expect(second.known).toEqual({});
  });
  const binary = process.env.MAIL_SORTING_TEST_BINARY;
  (binary ? it : it.skip)(
    'drops the customer label when the CRM contact is deleted or reclassified',
    async () => {
      const sender = 'contact@invented.test';
      const headers = [
        { name: 'From', value: sender },
        { name: 'To', value: account },
        { name: 'Subject', value: 'Workshop' },
      ];
      const low = { noul: 0.01 };
      const answers = {
        who: { choice: 'stranger', probabilities: { stranger: 0.99 } },
        what: { choice: 'conversation', probabilities: { conversation: 0.99 } },
        money: low,
        needs_me: low,
        many: low,
        now: low,
        recruiting: low,
      };
      const responses: Record<string, object> = {
        '/profile': { emailAddress: account },
        '/messages': { messages: [{ id: 'one' }] },
        '/messages/one': {
          id: 'one',
          threadId: 'topic',
          internalDate: '1700000000000',
          labelIds: ['INBOX'],
          payload: { headers },
        },
      };
      const server = createServer((request, response) => {
        const path = request.url?.split('?')[0] ?? '';
        response.end(
          JSON.stringify(
            responses[path] ?? {
              success: true,
              result: {
                usage: { input_tokens: 42, output_tokens: 0 },
                answers,
              },
            },
          ),
        );
      });
      server.listen(0, '127.0.0.1');
      await once(server, 'listening');
      try {
        const address = server.address();
        if (!binary || !address || typeof address === 'string')
          throw new Error('test server');
        const url = 'http://127.0.0.1:' + address.port;
        const run = promisify(
          jest.requireActual<typeof import('node:child_process')>(
            'node:child_process',
          ).execFile,
        );
        const review = async (kind?: string) => {
          const cache = await store.answers(owner, personal);
          const child = run(binary, ['review'], {
            env: {
              GMAIL_API_URL: url,
              CLOUDFLARE_API_URL: url,
              CLOUDFLARE_ACCOUNT_ID: 'fixture',
              CLOUDFLARE_API_TOKEN: 'fixture',
            },
            timeout: 3000,
          });
          child.child.stdin?.end(
            JSON.stringify({
              account,
              accessToken: 'fixture',
              facts: kind ? { [sender]: { sender: kind } } : {},
              known: cache.known,
            }),
          );
          const row = reviewSchema.parse(JSON.parse((await child).stdout))
            .mails[0];
          cache.keep(row.id, row.evidence);
          await store.remember(
            owner,
            'preview',
            { account, inbox: ids, ids, historyId: null },
            undefined,
            cache.entries,
          );
          return row.labels;
        };
        expect(await review('customer')).toEqual(['kunder']);
        expect(await review()).toEqual([]);
        expect(await review('candidate')).toEqual(['kandidater']);
      } finally {
        server.close();
      }
    },
  );
  it('stores scores with hashed descriptions and positive correspondence at completion', async () => {
    const result = await preview('personal', async () => {
      expect(await redis.exists(key)).toBe(0);
    });
    expect(result.last.previewId).toBeDefined();
    const saved = Object.values(await redis.hgetall(key)).map((value) =>
      JSON.parse(value),
    );
    const digest = createHash('sha256').update(label.ask).digest('hex');
    const stored = { model: 'clef', seen, answers: { [digest]: 0.75 } };
    const keys = await redis.keys('sortera:' + owner.userWorkspaceId + ':*');
    for (const name of keys) {
      const raw =
        (await redis.type(name)) === 'hash'
          ? await redis.hgetall(name)
          : (await redis.type(name)) === 'set'
            ? await redis.smembers(name)
            : await redis.get(name);
      expect(JSON.stringify([name, raw])).not.toContain('project@example.test');
      expect(JSON.stringify([name, raw])).not.toContain(label.ask);
    }
    expect(saved).toEqual(
      expect.arrayContaining([{ ...stored, wrote: true }, stored]),
    );
    expect(saved).toHaveLength(2);
    expect(await redis.ttl(key)).toBeGreaterThan(29 * 86400);
    await store.disconnect(owner);
    expect(await redis.keys('sortera:' + owner.userWorkspaceId + ':*')).toEqual(
      [],
    );
  });
  it('restores scores only through the current label descriptions', async () => {
    await preview();
    current = {
      ...personal,
      config: { labels: [{ ...label, ask: 'Another description' }] },
    };
    const next = await preview();
    expect(next.input).toMatchObject({
      known: { one: { ...known, answers: {} } },
    });
    expect(JSON.stringify(next.input)).not.toContain(label.ask);
  });
  it.each([false, true])(
    'publishes neither answers nor a preview after disconnect (reconnected %s)',
    async (reconnect) => {
      await preview();
      const result = await preview('personal', async () => {
        await store.disconnect(owner);
        current = reconnect
          ? { ...personal, connectionId: randomUUID() }
          : undefined;
      });
      expect(await redis.hgetall(key)).toEqual({});
      expect(
        await redis.keys('sortera:' + owner.userWorkspaceId + ':*'),
      ).toEqual([]);
      expect(result.last).toEqual({ failed: true });
    },
  );
  it('preserves the prior preview when the browser leaves before commit', async () => {
    const first = await preview();
    await preview('personal', undefined, true);
    expect(
      (await store.recall(owner, 'preview', first.last.previewId))?.id,
    ).toBe(first.last.previewId);
  });
  it('keeps an issued preview usable when the browser leaves during the final Redis write', async () => {
    const first = await preview();
    const id = first.last.previewId;
    const aborted = await preview('personal', undefined, 'submitted');
    expect((await store.recall(owner, 'preview', id))?.id).toBe(id);
    expect(aborted.last).not.toHaveProperty('previewId');
    const keys = await redis.keys(
      'sortera:' + owner.userWorkspaceId + ':preview:*',
    );
    expect(keys).toHaveLength(1);
    expect(await redis.ttl(keys[0])).toBeGreaterThan(890);
  });
  it('waits out six seconds of member lock contention without another read', async () => {
    let elapsed = 0;
    const locks = Object.assign(Object.create(CacheLockService.prototype), {
      cacheStorageService: {
        acquireLock: async () => (elapsed < 6000 ? undefined : 'test'),
        releaseLock: async () => true,
      },
      delay: async (ms: number) => {
        elapsed += ms;
        if (port) await new Promise((resolve) => setTimeout(resolve, ms));
      },
    });
    const engine = jest.mocked(sortera).mockClear();
    const result = await preview('personal', undefined, false, locks);
    expect(result.last.previewId).toBeDefined();
    expect(elapsed).toBe(6000);
    expect(engine).toHaveBeenCalledTimes(1);
    expect(await redis.hlen(key)).toBe(2);
  }, 15000);
  it.each([undefined, '42'])(
    'refuses start if another tab changed the cursor from %s during the read',
    async (historyId) => {
      current = { ...personal, historyId };
      const stale = await preview('personal', async () => {
        current = { ...personal, historyId: '43' };
      });
      const sorting = Object.assign(
        Object.create(MailSortingService.prototype),
        { store, google: { authorize } },
      );
      const engine = jest.mocked(sortera).mockClear();
      await expect(
        sorting.command(owner, {
          ...request,
          previewId: stale.last.previewId,
          future: false,
        }),
      ).rejects.toMatchObject({ status: 409 });
      expect(engine).not.toHaveBeenCalled();
      expect(current?.historyId).toBe('43');
    },
  );
});

describe('streaming a mail preview', () => {
  const mail = {
    id: 'one',
    labels: [],
    inInbox: true,
    skipsInbox: true,
    evidence,
  };
  const rows = [
    { labels: [] },
    { ids: [...ids, 'missing'] },
    { mail },
    { mail: { ...mail, id: 'two' } },
  ];
  const end = { unasked: [], unread: 1 };
  const print = (parts: object[]) =>
    parts
      .map(
        (part) => 'console.log(' + JSON.stringify(JSON.stringify(part)) + ');',
      )
      .join('\n');
  const start = async (script: string) => {
    const { MailSortingController } =
      await import('../controllers/mail-sorting.controller');
    const [guard] = Reflect.getMetadata(GUARDS_METADATA, MailSortingController);
    const module = await Test.createTestingModule({
      controllers: [MailSortingController],
    })
      .overrideGuard(guard)
      .useValue({ canActivate: () => true })
      .overrideGuard(CustomPermissionGuard)
      .useValue({ canActivate: () => true })
      .useMocker(() => ({}))
      .compile();
    const cache = { known: { one: known }, keep: jest.fn(), entries: {} };
    const remember = jest.fn().mockResolvedValue(previewId);
    const recorded = jest
      .fn()
      .mockResolvedValue(new Map([['one', ['project']]]));
    const owner = { userWorkspaceId: 'seller', workspaceId: 'workspace' };
    const store = {
      ...service.store,
      owner: () => owner,
      answers: () => cache,
      recorded,
      remember,
    };
    Object.assign(module.get(MailSortingController), {
      store,
      sorting: service,
      mailbox: () => ({ client, handle: account, connection }),
    });
    const app = module.createNestApplication();
    app.use((req: object, _res: object, next: () => void) => {
      Object.assign(req, {
        workspace: { id: 'workspace' },
        userWorkspaceId: 'seller',
      });
      next();
    });
    await app.listen(0, '127.0.0.1');
    const expected = {
      stream: true,
      account,
      config,
      accessToken: 'fixture',
      known: cache.known,
      facts,
    };
    standIn(
      `
      const data=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
      require('node:assert/strict').deepEqual(data,${JSON.stringify(expected)});
      ${script}`,
      4000,
    );
    const response = await fetch(
      (await app.getUrl()) + '/rest/metadata/mail-sorting/personal',
      { method: 'POST' },
    );
    return { response, app, cache, remember, recorded, owner };
  };
  afterEach(() => jest.restoreAllMocks());
  it('delivers lines over HTTP while the binary still waits and grants a preview only after exit', async () => {
    const script = `
      const timeout=setTimeout(()=>process.exit(2),3000);
      process.once('SIGUSR2',()=>{clearTimeout(timeout);${print([end])}});
      ${print(rows)}`;
    const { response, app, cache, remember, recorded, owner } =
      await start(script);
    try {
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain(
        'application/x-ndjson',
      );
      expect(response.headers.get('cache-control')).toContain('no-transform');
      const reader = response
        .body!.pipeThrough(new TextDecoderStream())
        .getReader();
      let text = '';
      while (text.split('\n').length < 5) {
        const { value, done } = await reader.read();
        expect(done).toBe(false);
        text += value;
      }
      const child: ChildProcess = jest
        .mocked(execFile)
        .mock.results.slice(-1)[0].value;
      expect(child.exitCode).toBeNull();
      expect(remember).not.toHaveBeenCalled();
      expect(child.kill('SIGUSR2')).toBe(true);
      const lines = text
        .trimEnd()
        .split('\n')
        .map((line) => JSON.parse(line));
      expect(lines).toEqual([
        { labels: [] },
        { total: 3 },
        {
          mail: {
            ...mail,
            alreadySorted: true,
            labels: ['project'],
            skipsInbox: false,
          },
        },
        { mail: { ...mail, id: 'two', alreadySorted: false } },
      ]);
      let last = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        last += value;
      }
      expect(JSON.parse(last)).toEqual({ ...end, previewId, config });
      expect(recorded).toHaveBeenCalledTimes(1);
      expect(recorded).toHaveBeenCalledWith(owner, [
        { id: 'one' },
        { id: 'two' },
        { id: 'missing' },
      ]);
      expect(cache.keep).toHaveBeenCalledWith('one', evidence);
      expect(remember).toHaveBeenCalledWith(
        owner,
        'preview',
        {
          account,
          inbox: ['two'],
          ids,
          historyId: connection.historyId,
        },
        undefined,
        cache.entries,
      );
    } finally {
      await app.close();
    }
  }, 15000);
  it.each([
    print(rows),
    print([...rows.slice(0, 2), { unasked: [], unread: 3 }]),
    print([...rows, end]) + 'process.exitCode=2;',
  ])('never grants an incomplete or failed read a preview', async (script) => {
    const warn = jest
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
    const { response, app, remember } = await start(script);
    try {
      expect((await response.text()).trim().split('\n').pop()).toEqual(
        '{"failed":true}',
      );
      expect(warn).toHaveBeenCalled();
      expect(remember).not.toHaveBeenCalled();
    } finally {
      await app.close();
    }
  });
});

it('hands the mailbox to a decision that will change Gmail, and only then', async () => {
  const actual = jest.requireActual<typeof import('./sortera')>('./sortera');
  const echo =
    "process.stdin.once('data',d=>console.log(JSON.stringify(Object.keys(JSON.parse(d)).sort())))";
  standIn(echo, undefined, 'decide');
  const decide = { config, mails, ask: true };
  await expect(actual.sortera(decide)).resolves.toEqual([
    'ask',
    'config',
    'mails',
  ]);
  await expect(
    actual.sortera({ ...decide, client, account, facts }),
  ).resolves.toEqual([
    'accessToken',
    'account',
    'ask',
    'config',
    'facts',
    'mails',
  ]);
  await expect(
    actual.sortera({ ...decide, client: new google.auth.OAuth2(), account }),
  ).rejects.toThrow(/^google-token$/);
  jest.restoreAllMocks();
});

describe('mail sorting diagnostics', () => {
  const actual = jest.requireActual<typeof import('./sortera')>('./sortera');
  const diagnostics = () =>
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  const review = { labels: [], mails: [], unasked: [] };
  const errorLine = (reason: string) =>
    JSON.stringify({
      level: 'ERROR',
      fields: { message: 'stopped', reason },
      target: 'sortera',
    });
  const safe = 'gmail.refused: Gmail answered 403 to get.';
  const secret = 'sender@example.test';
  afterEach(() => jest.restoreAllMocks());

  it.each([
    [errorLine(safe), 'sortera: gmail.refused 403 get'],
    [errorLine('gmail.refused'), 'sortera: gmail.refused'],
    [errorLine('gmail.refused: ' + secret), 'sortera: gmail.refused'],
    [
      errorLine(`gmail.refused: ${secret} answered 404 to history.`),
      'sortera: gmail.refused 404 history',
    ],
    [errorLine('Invalid history cursor'), 'sortera: Invalid history cursor'],
    [errorLine('read.slow: The read ran out of time.'), 'sortera: read.slow'],
    [
      errorLine('mail.failed: ' + 'a'.repeat(121)),
      'sortera: unreadable reason',
    ],
    [errorLine('mail.failed: subject\nnew line'), 'sortera: unreadable reason'],
    ['raw ' + secret, 'sortera: exit 7'],
  ])('only logs a safe final reason from %s', async (last, expected) => {
    const warn = diagnostics();
    standIn(
      `console.error('${secret}'); console.error(${JSON.stringify(last)});process.exitCode=7;`,
    );
    const failure = actual.sortera({ client, account });
    await expect(failure).rejects.toThrow(expected);
    await failure.catch((error) => warnFailure('preview', error));
    expect(warn.mock.calls).toEqual([
      ['Mail sorting preview failed: ' + expected],
    ]);
  });

  it('counts omitted mail and warns once per distinct safe reason', async () => {
    const warn = diagnostics();
    const lines = [safe, safe, 'mail.missing', secret].map((reason) =>
      JSON.stringify({
        level: 'WARN',
        fields: { message: 'mail left out', reason },
      }),
    );
    standIn(
      `console.error(${JSON.stringify(lines.join('\n'))}); console.log('${JSON.stringify({ ...review, unread: 4 })}');`,
    );
    expect(
      reviewSchema.parse(await actual.sortera({ client, account })).unread,
    ).toBe(4);
    expect(reviewSchema.parse(review).unread).toBe(0);
    expect(warn.mock.calls).toEqual(
      ['gmail.refused 403 get', 'unreadable reason'].map((reason) => [
        'Mail sorting left out mail: sortera: ' + reason,
      ]),
    );
  });

  it('separates invalid output, timeout, cancellation and token failure', async () => {
    standIn(`console.log('${secret}')`);
    await expect(actual.sortera({ client, account })).rejects.toThrow(
      /^output$/,
    );
    standIn('setTimeout(()=>{},5000)', 40);
    await expect(actual.sortera({ client, account })).rejects.toThrow(
      /^timeout$/,
    );
    await expect(
      actual.sortera({ client, account }, AbortSignal.abort()),
    ).rejects.toThrow(/^aborted$/);
    await expect(
      actual.sortera({ client: new google.auth.OAuth2(), account }),
    ).rejects.toThrow(/^google-token$/);
    const refusal = Object.assign(new Error('refused'), {
      response: { data: { error: 'invalid_grant', error_description: secret } },
    });
    const revoked = Object.assign(new google.auth.OAuth2(), {
      getAccessToken: () => Promise.reject(refusal),
    });
    await expect(actual.sortera({ client: revoked, account })).rejects.toThrow(
      /^google-refused$/,
    );
  });

  it('returns a bare 503 and logs only paths, stages and numeric statuses', async () => {
    const { MailSortingController } =
      await import('../controllers/mail-sorting.controller');
    const warn = diagnostics();
    const controller = Object.assign(
      Object.create(MailSortingController.prototype),
      {
        store: service.store,
        mailbox: () => ({ client, handle: account, connection }),
      },
    );
    standIn(`console.log('${JSON.stringify({ labels: [{ key: secret }] })}');`);
    const read = () =>
      controller.preview({}, 'seller', 'personal', new EventEmitter());
    await expect(read()).rejects.toEqual(new ServiceUnavailableException());
    const dynamic = z
      .record(z.string(), z.number())
      .safeParse({ [secret]: secret });
    warnFailure('settings', dynamic.error);
    warnFailure('settings', new Error(secret), 'decide');
    warnFailure('settings', new Error(secret), 'checkNow');
    warnFailure('settings', new Error(secret), 'undoEntry');
    warnFailure('settings', new Error(secret), 'private');
    warnFailure(
      'settings',
      new CacheLockException(secret, 'LOCK_ACQUISITION_TIMEOUT'),
      secret,
    );
    warnFailure('settings', { response: { status: 403, body: secret } });
    warnFailure('settings', { response: { status: secret } });
    expect(warn.mock.calls).toEqual([
      ['Mail sorting preview failed: schema'],
      ['Mail sorting settings failed: schema'],
      ['Mail sorting settings failed: store Error (decide)'],
      ['Mail sorting settings failed: store Error (checkNow)'],
      ['Mail sorting settings failed: store Error (undoEntry)'],
      ['Mail sorting settings failed: store Error'],
      ['Mail sorting settings failed: busy'],
      ['Mail sorting settings failed: gmail-write 403'],
      ['Mail sorting settings failed: store'],
    ]);
  });

  it('drops abandoned commands after waiting for the member lock', async () => {
    const { MailSortingController } =
      await import('../controllers/mail-sorting.controller');
    const command = jest.fn().mockResolvedValue({});
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const controller = Object.assign(
      Object.create(MailSortingController.prototype),
      {
        store: service.store,
        sorting: {
          command,
          exclusive: async (_: unknown, run: () => Promise<void>) => {
            await gate;
            return run();
          },
        },
      },
    );
    const responses = Array.from({ length: 5 }, () => ({ destroyed: false }));
    const pending = responses.map((response) =>
      controller.settings(
        {},
        'seller',
        'application/json',
        { action: 'decide' },
        response,
      ),
    );
    await Promise.resolve();
    for (const response of responses.slice(0, 4)) response.destroyed = true;
    release();
    await Promise.all(pending);
    expect(command).toHaveBeenCalledTimes(1);
  });
  it('keeps the settings failure private and returns 503', async () => {
    const { MailSortingController } =
      await import('../controllers/mail-sorting.controller');
    const warn = diagnostics();
    const controller = Object.assign(
      Object.create(MailSortingController.prototype),
      {
        store: service.store,
        sorting: {
          ...service,
          command: jest
            .fn()
            .mockRejectedValue({ response: { status: 429, data: secret } }),
        },
      },
    );
    const result = controller.settings(
      {},
      'seller',
      'application/json',
      {},
      new EventEmitter(),
    );
    await expect(result).rejects.toEqual(new ServiceUnavailableException());
    expect(warn.mock.calls).toEqual([
      ['Mail sorting settings failed: gmail-write 429'],
    ]);
  });

  it('finishes silently when the browser leaves during a read', async () => {
    const { MailSortingController } =
      await import('../controllers/mail-sorting.controller');
    const controller = Object.assign(
      Object.create(MailSortingController.prototype),
      {
        store: service.store,
        mailbox: () => ({ client, handle: account, connection }),
      },
    );
    const warn = diagnostics();
    const response = new EventEmitter();
    jest.mocked(sortera).mockImplementationOnce(async (_, signal) => {
      response.emit('close');
      expect(signal?.aborted).toBe(true);
      throw new Error('abandoned');
    });
    await expect(
      controller.preview({}, 'seller', 'personal', response),
    ).resolves.toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
  });

  const automatic = () => {
    const saved = { ...connection, scope: 'modify', failures: 0 };
    const save = jest.fn(async (_: unknown, next: typeof saved) => {
      Object.assign(saved, next);
    });
    const removeCron = jest.fn();
    const job = Object.assign(Object.create(MailSortingService.prototype), {
      ...service,
      store: { ...service.store, load: () => ({ ...saved }), save },
      queue: { removeCron },
    });
    const run = () => job.newMail({ userWorkspaceId: 'seller' });
    return { saved, save, removeCron, run };
  };

  it('keeps the cursor after a failure and advances once on recovery', async () => {
    const warn = diagnostics();
    const { saved, save, run, removeCron } = automatic();
    const engine = jest
      .mocked(sortera)
      .mockRejectedValueOnce(new Error(secret))
      .mockResolvedValueOnce({ historyId: '42', mails: [] });
    await run();
    expect(saved).toMatchObject({ historyId: '41', failures: 1 });
    await run();
    expect(
      engine.mock.calls.map(([input]) => 'since' in input && input.since),
    ).toEqual(['41', '41']);
    expect(saved).toMatchObject({ historyId: '42', failures: 0 });
    expect(save).toHaveBeenCalledTimes(2);
    expect(removeCron).not.toHaveBeenCalled();
    expect(warn.mock.calls).toEqual([
      ['Mail sorting new mail failed: store Error'],
    ]);
  });

  it('saves the old cursor if persisting the new one fails', async () => {
    diagnostics();
    const { saved, save, run } = automatic();
    save.mockRejectedValueOnce(new Error(secret));
    jest.mocked(sortera).mockResolvedValueOnce({ historyId: '42', mails: [] });
    await run();
    expect(saved).toMatchObject({ historyId: '41', failures: 1 });
  });

  it('resets the failure count even without new mail', async () => {
    const { saved, run } = automatic();
    saved.failures = 11;
    jest.mocked(sortera).mockResolvedValueOnce({ historyId: '41', mails: [] });
    await run();
    expect(saved.failures).toBe(0);
  });

  it.each([
    'sortera: gmail.refused 404 history',
    'sortera: gmail.refused 401 profile',
    'google-refused',
  ])(
    'pauses at once when only the person can put it right: %s',
    async (cause) => {
      const warn = diagnostics();
      const { save, run, removeCron } = automatic();
      jest.mocked(sortera).mockRejectedValueOnce(new SorteraError(cause));
      await run();
      expect(removeCron).toHaveBeenCalledTimes(1);
      expect(save.mock.lastCall?.[1]).toMatchObject({ interrupted: true });
      expect(warn.mock.calls).toEqual([
        ['Mail sorting new mail failed: ' + cause],
      ]);
    },
  );

  it('counts a failure to set up the Google client like any other failed read', async () => {
    diagnostics();
    const { saved, run, removeCron } = automatic();
    const setup = jest.spyOn(service.google, 'client');
    setup.mockImplementationOnce(() => {
      throw new Error(secret);
    });
    await run();
    expect(saved).toMatchObject({ historyId: '41', failures: 1 });
    expect(removeCron).not.toHaveBeenCalled();
  });

  it('tries again when Gmail or the model is only busy', async () => {
    diagnostics();
    const { saved, run, removeCron } = automatic();
    for (const cause of [
      'sortera: gmail.refused 429 history',
      'sortera: read.slow',
      'timeout',
    ]) {
      jest.mocked(sortera).mockRejectedValueOnce(new SorteraError(cause));
      await run();
    }
    expect(removeCron).not.toHaveBeenCalled();
    expect(saved).toMatchObject({ historyId: '41', failures: 3 });
    expect(saved).not.toHaveProperty('interrupted');
  });

  it('retries the same arrivals after a quota refusal without pausing sorting', async () => {
    diagnostics();
    const { run, saved, removeCron } = automatic();
    const update = {
      historyId: '42',
      mails: [{ id: 'one', labels: ['project'], skipsInbox: false }],
    };
    jest
      .mocked(sortera)
      .mockResolvedValueOnce(update)
      .mockResolvedValueOnce(update);
    jest
      .mocked(updateLabels)
      .mockRejectedValueOnce({
        response: {
          status: 403,
          data: { error: { errors: [{ reason: 'userRateLimitExceeded' }] } },
        },
      })
      .mockResolvedValueOnce(undefined);
    await run();
    expect(saved).toMatchObject({ historyId: '41', failures: 1 });
    await run();
    expect(saved).toMatchObject({ historyId: '42', failures: 0 });
    expect(removeCron).not.toHaveBeenCalled();
  });

  it('pauses at once when a write may not have reached Gmail, and never moves the cursor past it', async () => {
    diagnostics();
    const { save, run, removeCron } = automatic();
    const arrived = { id: 'one', labels: ['project'], skipsInbox: false };
    const engine = jest
      .mocked(sortera)
      .mockResolvedValueOnce({ historyId: '42', mails: [arrived] });
    jest
      .mocked(updateLabels)
      .mockRejectedValueOnce(new Error('Gmail did not complete the batch'));
    await run();
    expect(engine).toHaveBeenCalledTimes(1);
    expect(removeCron).toHaveBeenCalledTimes(1);
    const paused = save.mock.lastCall?.[1];
    expect(paused).toMatchObject({ interrupted: true });
    expect(save.mock.calls.map(([, next]) => next.historyId)).not.toContain(
      '42',
    );
  });

  it('pauses only on the twelfth consecutive failure', async () => {
    const warn = diagnostics();
    const { save, run, removeCron } = automatic();
    for (let i = 1; i <= 12; i++) {
      jest.mocked(sortera).mockRejectedValueOnce(new Error(secret));
      await run();
      expect(removeCron).toHaveBeenCalledTimes(i === 12 ? 1 : 0);
      if (i < 12)
        expect(save.mock.calls[i - 1][1]).toMatchObject({
          historyId: '41',
          failures: i,
        });
    }
    const paused = save.mock.calls[11][1];
    expect(paused).toMatchObject({ interrupted: true, failures: 12 });
    expect(paused).not.toHaveProperty('historyId');
    expect(warn).toHaveBeenCalledTimes(12);
  });
});

it('can set up incoming mail with no preview and starts at confirmation, without touching older mail', async () => {
  const owner = { userWorkspaceId: randomUUID(), workspaceId: randomUUID() };
  const accountId = randomUUID();
  const incoming = {
    action: 'incoming',
    account,
    connectionId: accountId,
    config,
  };
  const state = {
    account,
    connectionId: accountId,
    scope: 'readonly',
    refreshToken: 'unused',
  };
  const calls = jest.fn(async (_url: string | URL | Request) =>
    Response.json({ emailAddress: account, historyId: '301' }),
  );
  const gmail = new google.auth.OAuth2({
    transporterOptions: { fetchImplementation: calls },
  });
  gmail.setCredentials({ access_token: 'fixture' });
  const consent = jest.fn();
  const planId = randomUUID();
  const recall = jest.fn();
  const save = jest.fn();
  const addCron = jest.fn();
  const job = Object.assign(Object.create(MailSortingService.prototype), {
    store: {
      load: () => state,
      senderScope: () => 'fixture',
      save,
      recall,
      forgetPreviews: jest.fn(),
      undoCount: () => 0,
      activity: () => ({ entries: [], more: false }),
    },
    google: { client: () => gmail, authorize: consent },
    queue: { addCron },
  });
  const engine = jest.mocked(sortera).mockClear();
  await expect(
    job.command(owner, { ...incoming, account: 'another@example.test' }),
  ).rejects.toMatchObject({ status: 409 });
  await expect(
    job.command(owner, { ...incoming, connectionId: randomUUID() }),
  ).rejects.toMatchObject({ status: 409 });
  await expect(
    job.command(owner, { ...incoming, mails }),
  ).rejects.toMatchObject({ status: 400 });
  expect(consent).not.toHaveBeenCalled();
  await job.command(owner, { ...incoming, action: 'save', automatic: false });
  expect(save).toHaveBeenCalledWith(owner, expect.objectContaining({ config }));
  await job.command(owner, incoming);
  expect(consent).toHaveBeenCalledWith(owner, state, {
    account,
    config,
    choices: [],
    future: true,
  });
  expect(addCron).not.toHaveBeenCalled();
  expect(calls).not.toHaveBeenCalled();
  state.scope = 'modify';
  recall.mockResolvedValueOnce({ ...consent.mock.calls[0][2], id: planId });
  const result = await job.command(owner, { action: 'confirm', id: planId });
  expect(result.automatic).toBe(true);
  expect(addCron).toHaveBeenCalledWith({
    jobName: 'SorteraNewMail',
    jobId: owner.userWorkspaceId,
    data: owner,
    options: { repeat: { every: 300000 } },
  });
  expect(save).toHaveBeenLastCalledWith(
    owner,
    expect.objectContaining({ config, historyId: '301' }),
  );
  expect(calls).toHaveBeenCalledTimes(1);
  expect(String(calls.mock.calls[0][0])).toContain('/profile');
  expect(engine).not.toHaveBeenCalled();
  await expect(job.command(owner, incoming)).rejects.toMatchObject({
    status: 409,
  });
});

it('rechecks just the proposed moves after consent and keeps mail from a new customer', async () => {
  const id = randomUUID();
  const person = { ...connection, scope: 'readonly', historyId: undefined };
  const approve = jest.fn();
  const apply = jest.fn();
  const remember = jest.fn();
  const seal = jest.fn((_: unknown, rows: object[]) => rows);
  const job = Object.assign(Object.create(MailSortingService.prototype), {
    store: {
      ...service.store,
      load: () => person,
      senderScope: () => 'fixture',
      activity: () => ({ entries: [], more: false }),
      undoCount: () => 0,
      recall: remember,
      sealForConfirmation: seal,
      confirmationMails: (_: unknown, rows: object[]) => rows,
    },
    google: { client: () => client, authorize: approve },
    apply,
  });
  const result = (skipsInbox: boolean) => ({
    labels: [],
    unasked: [],
    mails: ids.map((key) => ({
      id: key,
      inInbox: true,
      labels: ['project'],
      skipsInbox,
      evidence: { mail: { id: key, snippet: 'not needed' } },
    })),
  });
  const engine = jest
    .mocked(sortera)
    .mockClear()
    .mockResolvedValueOnce(result(true));
  remember.mockResolvedValueOnce({
    account,
    id: previewId,
    inbox: ids,
    ids,
    historyId: null,
  });
  await job.command({}, request);
  expect(seal).toHaveBeenCalledWith({}, [{ mail: { id: 'one', snippet: '' } }]);
  const plan = { ...approve.mock.calls[0][2], id };
  person.scope = 'modify';
  remember.mockResolvedValueOnce(plan);
  engine.mockResolvedValueOnce(result(false));
  await job.command({}, { action: 'confirm', id });
  expect(engine).toHaveBeenLastCalledWith({
    config,
    mails: [{ mail: { id: 'one', snippet: '' } }],
    client,
    account,
    ask: false,
    facts,
  });
  expect(apply.mock.calls[0][2].choices).toEqual(
    ids.map((id) => ({ id, labels: ['project'], skipsInbox: false })),
  );
});
