import { execFile } from 'node:child_process';
import { google } from 'googleapis';
import { MailSortingService } from './mail-sorting.service';
import { sortera } from './sortera';

jest.mock('node:child_process', () => ({
  ...jest.requireActual('node:child_process'),
  execFile: jest.fn(),
}));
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
it('passes saved rules to the new mail command', async () => {
  const binary =
    jest.requireActual<typeof import('node:child_process')>(
      'node:child_process',
    );
  const env = jest.replaceProperty(process, 'env', {
    ...process.env,
    SORTERA_ACCOUNT_ID: 'example',
    SORTERA_TOKEN_FILE: 'unused',
  });
  const input = { config, account, accessToken: 'fixture', since: '41' };
  const script = `
 const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
 require('node:assert/strict').deepEqual(input,${JSON.stringify(input)});
 console.log(JSON.stringify({historyId:'42',mails:[]}));`;
  try {
    jest.mocked(execFile).mockImplementation(((
      _: string,
      args: string[],
      options: object,
      cb: () => void,
    ) => {
      expect(args).toEqual(['review']);
      return binary.execFile(process.execPath, ['-e', script], options, cb);
    }) as typeof execFile);
    connection.scope = 'modify';
    await service.newMail({});
    expect(connection.historyId).toBe('42');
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
