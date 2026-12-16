import { google } from 'googleapis';
import { updateLabels } from './gmail-labels';
import { MailSortingService } from './mail-sorting.service';
import { type LabelChange, type SortingConnection } from './mail-sorting.store';

const owner = { userWorkspaceId: 'member', workspaceId: 'workspace' };
const previewId = '180e2555-b0a2-42f3-8797-86411ad56321';
const label = {
  key: 'news',
  name: 'News',
  on: true,
  action: 'skipInbox' as const,
};
const config = {
  labels: [label, { ...label, key: 'project', name: 'Project' }],
};
const fixture = () => {
  const account = 'seller@example.test';
  const connection: SortingConnection = {
    account,
    config,
    scope: 'modify',
    historyId: '41',
    refreshToken: 'unused',
    labelIds: { news: 'L1', project: 'L2' },
  };
  const receipts = new Map<string, LabelChange>();
  const store = {
    save: jest.fn(),
    load: async () => connection,
    undoCount: () => receipts.size,
    recall: (_: unknown, kind: string) =>
      kind === 'preview'
        ? { account, id: previewId, inbox: ['one'] }
        : undefined,
    record: jest.fn(async (_: unknown, entry: LabelChange) => {
      receipts.set(entry.id, entry);
    }),
    forget: async (_: unknown, entry: LabelChange) => {
      receipts.delete(entry.id);
    },
    recorded: async () =>
      new Map([...receipts.keys()].map((id) => [id, undefined])),
    corrected: jest.fn(),
    undoBatch: async () => [...receipts.values()],
  };
  const names = new Map([
    ['L1', 'Renamed in Gmail'],
    ['L2', 'Project'],
    ['L3', 'News'],
  ]);
  const mail = { id: 'one', historyId: '1', labelIds: ['INBOX', 'UNREAD'] };
  const client = new google.auth.OAuth2({
    transporterOptions: {
      fetchImplementation: async (url, options) => {
        const path = new URL(String(url)).pathname;
        const body = JSON.parse(String(options?.body ?? '{}'));
        if (path.endsWith('/profile'))
          return Response.json({ emailAddress: account });
        if (path.endsWith('/labels')) {
          if (body.name)
            return Response.json({ id: 'new', type: 'user', name: body.name });
          return Response.json({
            labels: Array.from(names, ([id, name]) => ({
              id,
              name,
              type: 'user',
            })),
          });
        }
        if (options?.method === 'PATCH') {
          names.set(path.split('/').pop()!, body.name);
          return Response.json({});
        }
        if (path.endsWith('/modify')) {
          mail.labelIds = mail.labelIds
            .concat(body.addLabelIds)
            .filter((l) => !body.removeLabelIds.includes(l));
          mail.historyId = '2';
        }
        return Response.json(mail);
      },
    },
  });
  client.setCredentials({ access_token: 'fixture' });
  const choices = [
    { id: 'one', labels: ['news', 'project'], skipsInbox: true },
  ];
  const apply = (settings = config) =>
    updateLabels(
      client,
      connection,
      { config: settings, choices },
      store,
      owner,
    );
  const undo = () => updateLabels(client, connection, 'undo', store, owner);
  const service = Object.assign(Object.create(MailSortingService.prototype), {
    store,
    google: { client: () => client },
  });
  return { apply, undo, mail, store, names, connection, service };
};

it('labels newly starred mail without moving it', async () => {
  const { mail, apply } = fixture();
  mail.labelIds.push('STARRED');
  await apply();
  expect(mail.labelIds).toEqual(['INBOX', 'UNREAD', 'STARRED', 'L1', 'L2']);
});
it('does not write to Gmail if the journal fails', async () => {
  const { mail, store, apply } = fixture();
  store.record.mockRejectedValueOnce(new Error());
  await expect(apply()).rejects.toThrow();
  expect(mail.labelIds).toEqual(['INBOX', 'UNREAD']);
});
it('restores both labels and inbox after reading, preserving unrelated edits', async () => {
  const { mail, apply, undo } = fixture();
  await apply();
  expect(mail.labelIds).toEqual(['UNREAD', 'L1', 'L2']);
  mail.labelIds = ['L1', 'L2', 'STARRED'];
  mail.historyId = '3';
  await undo();
  expect(mail.labelIds).toEqual(['STARRED', 'INBOX']);
});
it.each([['L1'], ['L1', 'L2', 'INBOX']])(
  'leaves a later label or inbox change alone (%s)',
  async (...labels) => {
    const { mail, apply, undo } = fixture();
    await apply();
    mail.labelIds = labels;
    await undo();
    expect(mail.labelIds).toEqual(labels);
  },
);
it('renames by id, rolls back a failed save and ignores disabled labels', async () => {
  const { names, store, apply, connection } = fixture();
  const next = { labels: [{ ...label, name: 'Updates' }, config.labels[1]] };
  store.save.mockRejectedValueOnce(new Error());
  await expect(apply(next)).rejects.toThrow();
  expect(names.get('L1')).toBe('Renamed in Gmail');
  expect(connection.config).toEqual(config);
  await apply(next);
  expect([...names.values()]).toEqual(['Updates', 'Project', 'News']);
  names.delete('L1');
  await apply({
    labels: [label, { ...config.labels[1], name: 'Disabled', on: false }],
  });
  expect(connection.labelIds?.news).toBe('new');
  expect(names.get('L2')).toBe('Project');
});
it.each([false, true])(
  'can undo a live correction even if the final receipt fails (failure %s)',
  async (failure) => {
    const { service, mail, undo, store } = fixture();
    if (failure) store.corrected.mockRejectedValueOnce(new Error());
    const write = service.command(owner, {
      action: 'correct',
      previewId,
      id: 'one',
      labels: ['news'],
      skipsInbox: true,
    });
    if (failure) await expect(write).rejects.toThrow();
    else await write;
    expect(mail.labelIds).toEqual(['INBOX', 'UNREAD', 'L1']);
    expect(store.corrected).toHaveBeenCalledWith(owner, 'one', ['news']);
    await undo();
    expect(mail.labelIds).toEqual(['INBOX', 'UNREAD']);
  },
);
