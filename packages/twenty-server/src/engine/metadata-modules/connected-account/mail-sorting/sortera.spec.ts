import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { EventEmitter } from 'node:events';
import { execFile } from 'node:child_process';
import { google } from 'googleapis';
import { z } from 'zod';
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
  action: 'label',
  ask: 'Rollout',
};
const config = { labels: [label] };
const ids = ['one', 'two'];
const mails = ids.map((id) => ({ mail: { id } }));
const request = {
  action: 'start',
  config,
  previewId,
  mails,
  include: true,
  future: true,
  manual: { two: ['project'] },
};
const authorize = jest.fn();
const connection = { account, config, scope: 'readonly', historyId: '41' };
const client = new google.auth.OAuth2();
client.setCredentials({ access_token: 'fixture' });
const service = Object.assign(Object.create(MailSortingService.prototype), {
  store: {
    load: () => connection,
    owner: jest.fn(),
    save: jest.fn(),
    recorded: () => new Map(),
    recall: () => ({ account, id: previewId, inbox: ids, ids }),
  },
  google: { client: () => client, authorize },
  exclusive: (_: unknown, run: () => Promise<void>) => run(),
});
const standIn = (script: string, timeout?: number) => {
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
    expect(args).toEqual(['review']);
    return binary.execFile(
      process.execPath,
      ['-e', script],
      timeout ? { ...options, timeout } : options,
      cb,
    );
  }) as typeof execFile);
  return env;
};
it('passes saved rules to the new mail command', async () => {
  const input = { config, account, accessToken: 'fixture', since: '41' };
  const script = `
 const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
 require('node:assert/strict').deepEqual(input,${JSON.stringify(input)});
 console.log(JSON.stringify({historyId:'42',mails:[]}));`;
  const env = standIn(script);
  try {
    connection.scope = 'modify';
    await service.newMail({});
    expect(service.store.save).toHaveBeenCalledWith(
      {},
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
  expect(sortera).toHaveBeenLastCalledWith({ config, mails, ask: true });
  expect(authorize.mock.calls[0][2]).toEqual({
    account,
    config,
    future: true,
    choices,
  });
});

it('shows the first eight without replacing the preview used for decisions', async () => {
  const { MailSortingController } =
    await import('../controllers/mail-sorting.controller');
  const engine = jest
    .mocked(sortera)
    .mockResolvedValue({ mails: [], labels: [], unasked: [] });
  const remember = jest.fn().mockResolvedValue(previewId);
  const controller = Object.assign(
    Object.create(MailSortingController.prototype),
    {
      store: { ...service.store, remember },
      mailbox: () => ({ client, handle: account }),
    },
  );
  const read = (limit?: number) =>
    controller.preview({}, 'seller', 'personal', limit, { once: jest.fn() });
  expect((await read(8)).previewId).toBeUndefined();
  expect(engine).toHaveBeenLastCalledWith(
    expect.objectContaining({ limit: 8 }),
    expect.any(AbortSignal),
  );
  expect(remember).not.toHaveBeenCalled();
  expect((await read()).previewId).toBe(previewId);
  expect(remember).toHaveBeenCalledTimes(1);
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
        mailbox: () => ({ client, handle: account }),
      },
    );
    const mail = {
      id: 'sample',
      labels: [secret],
      skipsInbox: false,
      inInbox: true,
      evidence: {},
    };
    jest.mocked(sortera).mockResolvedValueOnce({ ...review, mails: [mail] });
    const read = () =>
      controller.preview({}, 'seller', 'personal', 8, new EventEmitter());
    await expect(read()).rejects.toEqual(new ServiceUnavailableException());
    const dynamic = z
      .record(z.string(), z.number())
      .safeParse({ [secret]: secret });
    warnFailure('settings', dynamic.error);
    warnFailure('settings', new Error(secret));
    warnFailure('settings', { response: { status: 403, body: secret } });
    warnFailure('settings', { response: { status: secret } });
    expect(warn.mock.calls).toEqual([
      ['Mail sorting preview failed: schema mails.0.labels.0'],
      ['Mail sorting settings failed: schema'],
      ['Mail sorting settings failed: store'],
      ['Mail sorting settings failed: gmail-write 403'],
      ['Mail sorting settings failed: store'],
    ]);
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
        mailbox: () => ({ client, handle: account }),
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
      controller.preview({}, 'seller', 'personal', 8, response),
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
    expect(warn.mock.calls).toEqual([['Mail sorting new mail failed: store']]);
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
