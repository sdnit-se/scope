import { execFile } from 'node:child_process';
import { google } from 'googleapis';

import { MailSortingService } from './mail-sorting.service';
import { sortera } from './sortera';

jest.mock('node:child_process', () => ({
  ...jest.requireActual('node:child_process'),
  execFile: jest.fn(),
}));

it('passes saved rules to new mail and keeps decisions independent of Gmail', async () => {
  const config = {
    labels: [
      {
        key: 'project',
        name: 'Project',
        on: true,
        action: 'label' as const,
        ask: 'Rollout',
      },
    ],
  };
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
    unsorted: async () => [],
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
      sortera({ config, mails: [{ id: 'one' }], ask: true }),
    ).resolves.toMatchObject({ mails: [] });
  } finally {
    env.restore();
  }
});
