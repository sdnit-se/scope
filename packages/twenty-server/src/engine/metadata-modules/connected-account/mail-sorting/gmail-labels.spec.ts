import { google } from 'googleapis';
import { updateLabels } from './gmail-labels';
import { MailSortingService } from './mail-sorting.service';
import type {
  LabelChange,
  SortingActivity,
  SortingConnection,
} from './mail-sorting.store';

const owner = { userWorkspaceId: 'member', workspaceId: 'workspace' };
const previewId = '180e2555-b0a2-42f3-8797-86411ad56321';
const label = {
  key: 'news',
  name: 'News',
  on: true,
  action: 'skipInbox' as const,
};
const project = { ...label, key: 'project', name: 'Project' };
const config = { labels: [label, project] };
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
    load: () => connection,
    activity: async () => ({ entries: [], more: false }),
    trimActivity: jest.fn(),
    undoCount: () => receipts.size,
    recall: () => ({ account, id: previewId, inbox: ['one'] }),
    applyWithReceipt: jest.fn(
      async (
        _: unknown,
        entry: LabelChange,
        _activity: SortingActivity,
        write: () => Promise<void>,
      ) => {
        if (entry.added.length || entry.archived) await write();
        receipts.set(entry.id, entry);
      },
    ),
    forget: async (_: unknown, entry: LabelChange) => {
      receipts.delete(entry.id);
    },
    recorded: async () =>
      new Map([...receipts].map(([id, e]) => [id, e.manual])),
    undoBatch: async () => [...receipts.values()],
  };
  const names = new Map([
    ['L1', 'Renamed'],
    ['L2', 'Project'],
  ]);
  const mail = { id: 'one', historyId: '1', labelIds: ['INBOX', 'UNREAD'] };
  const reject = jest.fn();
  const client = new google.auth.OAuth2({
    transporterOptions: {
      fetchImplementation: async (url, options) => {
        const path = new URL(String(url)).pathname;
        const body = JSON.parse(String(options?.body ?? '{}'));
        if (path.endsWith('/profile'))
          return Response.json({ emailAddress: account });
        if (path.endsWith('/labels')) {
          if (body.name) {
            const id = 'new' + names.size;
            names.set(id, body.name);
            return Response.json({ id, type: 'user', name: body.name });
          }
          const labels = Array.from(names, ([id, name]) => ({
            id,
            name,
            type: 'user',
          }));
          return Response.json({ labels });
        }
        if (options?.method === 'PATCH')
          names.set(path.split('/').pop()!, body.name);
        if (path.endsWith('/modify')) {
          const status = reject();
          if (status) return Response.json({}, { status });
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
  const apply = (automatic = false) =>
    updateLabels(
      client,
      connection,
      { config, choices, automatic },
      store,
      owner,
    );
  const undo = () => updateLabels(client, connection, 'undo', store, owner);
  const service = Object.assign(Object.create(MailSortingService.prototype), {
    store,
    google: { client: () => client },
  });
  const correct = (key = 'news') =>
    service.command(owner, {
      action: 'correct',
      account,
      previewId,
      id: 'one',
      labels: [key],
      skipsInbox: true,
    });
  return {
    apply,
    undo,
    mail,
    store,
    names,
    connection,
    correct,
    reject,
    receipts,
  };
};

it('labels newly starred mail without moving it', async () => {
  const { mail, apply } = fixture();
  mail.labelIds.push('STARRED');
  await apply();
  expect(mail.labelIds).toEqual(['INBOX', 'UNREAD', 'STARRED', 'L1', 'L2']);
});
it('does not write to Gmail if the journal fails', async () => {
  const { mail, store, apply } = fixture();
  store.applyWithReceipt.mockRejectedValueOnce(new Error());
  await expect(apply()).rejects.toThrow();
  expect(mail.labelIds).toEqual(['INBOX', 'UNREAD']);
});
it('restores labels and inbox after reading, preserving unrelated edits', async () => {
  const { mail, apply, undo, receipts } = fixture();
  await apply();
  expect(receipts.get('one')?.manual).toEqual(['news', 'project']);
  expect(mail.labelIds).toEqual(['UNREAD', 'L1', 'L2']);
  mail.labelIds = ['L1', 'L2', 'STARRED'];
  mail.historyId = '3';
  await undo();
  expect(mail.labelIds).toEqual(['STARRED', 'INBOX']);
});
it.each([
  ['L1'],
  ['L1', 'L2', 'INBOX'],
  ['L1', 'L2', 'TRASH'],
  ['L1', 'L2', 'SPAM'],
])('leaves protected mail alone: %j', async (...labels) => {
  const { mail, apply, undo } = fixture();
  await apply();
  mail.labelIds = labels;
  await undo();
  expect(mail.labelIds).toEqual(labels);
});
it.each([403, 503])(
  'never undoes a seller’s own label after an unconfirmed correction (%i)',
  async (status) => {
    const { reject, receipts, correct, mail, undo } = fixture();
    reject.mockReturnValueOnce(status);
    await expect(correct()).rejects.toThrow();
    expect(receipts.size).toBe(0);
    mail.labelIds = ['INBOX', 'UNREAD', 'L1'];
    await undo();
    expect(mail.labelIds).toEqual(['INBOX', 'UNREAD', 'L1']);
    await correct();
    expect(receipts.get('one')?.added).toEqual([]);
  },
);
it.each([true, false])(
  'keeps a correction through automatic sorting (already labelled %s)',
  async (existing) => {
    const { mail, correct, apply, receipts, undo } = fixture();
    if (existing) mail.labelIds.push('L1');
    await correct();
    await apply(true);
    expect(receipts.get('one')?.manual).toEqual(['news']);
    expect(mail.labelIds).toEqual(['INBOX', 'UNREAD', 'L1']);
    await undo();
    expect(mail.labelIds.includes('L1')).toBe(existing);
  },
);
it.each(['unknown', 'news'])(
  'checks the key and mail before creating labels for %s',
  async (key) => {
    const { names, correct, mail, store } = fixture();
    names.delete('L1');
    if (key === 'news') mail.labelIds = [];
    await expect(correct(key)).rejects.toThrow();
    expect(names.size).toBe(1);
    expect(store.save).not.toHaveBeenCalled();
  },
);
it('adopts by exact name after a failed save without numbering a second label', async () => {
  const { names, store, apply, connection } = fixture();
  names.delete('L1');
  store.save.mockRejectedValueOnce(new Error());
  await expect(apply()).rejects.toThrow();
  await apply();
  expect([...names.values()]).toEqual(['Project', 'News']);
  expect(connection.labelIds?.news).toBe('new1');
});
it('adopts a label of the same name whatever its capitals', async () => {
  const { names, apply, connection } = fixture();
  names.delete('L1');
  names.set('own', 'NEWS');
  await apply();
  expect([...names.keys()]).toEqual(['L2', 'own']);
  expect(connection.labelIds?.news).toBe('own');
});
it('only a settings change restores enabled names by id', async () => {
  const { apply, names, connection } = fixture();
  await apply(true);
  expect(names.get('L1')).toBe('Renamed');
  connection.config = { labels: [{ ...label, on: false }, project] };
  await apply();
  expect(names.get('L1')).toBe('News');
});
