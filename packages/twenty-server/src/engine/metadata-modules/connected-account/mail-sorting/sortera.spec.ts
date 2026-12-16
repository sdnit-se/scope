import { execFile } from 'node:child_process';
import { google } from 'googleapis';

import { MailSortingService } from './mail-sorting.service';
import * as engine from './sortera';

jest.mock('./sortera', () => {
  const actual = jest.requireActual('./sortera');
  return { ...actual, sortera: jest.fn(actual.sortera) };
});
jest.mock('node:child_process', () => ({
  ...jest.requireActual('node:child_process'),
  execFile: jest.fn(),
}));

it('passes saved rules to new mail and keeps decisions independent of Gmail', async () => {
  const label = {
    key: 'project',
    name: 'Project',
    on: true,
    action: 'label' as const,
  };
  const config = { labels: [{ ...label, ask: 'Rollout' }] };
  const connection = {
    account: 'seller@example.test',
    config,
    scope: 'modify',
    historyId: '41',
  };
  const client = new google.auth.OAuth2();
  client.setCredentials({ access_token: 'fixture' });
  const store = {
    load: async () => connection,
    owner: jest.fn(),
    save: jest.fn(),
    recorded: async () => new Map(),
  };
  const service = Object.assign(Object.create(MailSortingService.prototype), {
    store,
    google: { client: () => client },
    exclusive: (_: unknown, run: () => Promise<void>) => run(),
  });
  const binary =
    jest.requireActual<typeof import('node:child_process')>(
      'node:child_process',
    );
  const env = jest.replaceProperty(process, 'env', {
    ...process.env,
    SORTERA_ACCOUNT_ID: 'example',
    SORTERA_TOKEN_FILE: 'unused',
  });
  try {
    jest.mocked(execFile).mockImplementation(((
      _file: string,
      [command]: string[],
      options: object,
      callback: () => void,
    ) =>
      binary.execFile(
        process.execPath,
        [
          '-e',
          `
 const input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
 require('node:assert/strict').deepEqual(input,${JSON.stringify(command === 'review' ? { config, account: connection.account, accessToken: 'fixture', since: '41' } : { config, mails: [{ id: 'one' }], ask: true })});
 console.log(JSON.stringify({historyId:'42',mails:[]}));`,
        ],
        options,
        callback,
      )) as typeof execFile);
    await service.newMail({
      workspaceId: 'workspace',
      userWorkspaceId: 'member',
    });
    expect(connection.historyId).toBe('42');
    await expect(
      engine.sortera({ config, mails: [{ id: 'one' }], ask: true }),
    ).resolves.toMatchObject({ mails: [] });
  } finally {
    env.restore();
  }
});

it('asks with the exact settings at start and trusts only decisions or label-only corrections', async () => {
  const previewId = '180e2555-b0a2-42f3-8797-86411ad56321';
  const account = 'seller@example.test';
  const config = {
    labels: [
      {
        key: 'project',
        name: 'Project',
        on: true,
        action: 'label',
        ask: 'Rollout',
      },
    ],
  };
  const mails = [{ id: 'one' }, { id: 'two' }];
  const decide = jest.mocked(engine.sortera).mockResolvedValueOnce({
    labels: [],
    unasked: [],
    mails: mails.map(({ id }) => ({
      id,
      labels: id === 'two' ? ['other'] : ['project'],
      inInbox: true,
      skipsInbox: id === 'two',
      evidence: {},
    })),
  });
  const authorize = jest.fn();
  const store = {
    load: () => ({ account, scope: 'readonly' }),
    recall: () => ({ account, id: previewId, inbox: ['one', 'two'] }),
  };
  const service = Object.assign(Object.create(MailSortingService.prototype), {
    store,
    google: { authorize },
  });
  await service.command(
    {},
    {
      action: 'start',
      config,
      previewId,
      mails,
      include: true,
      future: true,
      manual: { two: ['project'] },
      choices: [{ id: 'one', labels: ['project'], skipsInbox: true }],
    },
  );
  expect(decide).toHaveBeenLastCalledWith({ config, mails, ask: true });
  expect(authorize.mock.calls[0][2]).toEqual({
    account,
    config,
    future: true,
    choices: mails.map(({ id }) => ({
      id,
      labels: ['project'],
      skipsInbox: false,
    })),
  });
});
