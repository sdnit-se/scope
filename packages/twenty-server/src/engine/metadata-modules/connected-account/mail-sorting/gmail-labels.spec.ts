import { google } from 'googleapis';

import { updateLabels } from './gmail-labels';
import {
  type LabelChange,
  type MailboxOwner,
  type SortingConnection,
} from './mail-sorting.store';

it('undo only removes confirmed additions that the seller has not touched since', async () => {
  const owner = { userWorkspaceId: 'member', workspaceId: 'workspace' };
  const connection: SortingConnection = {
    account: 'seller@example.test',
    scope: 'readonly',
    refreshToken: 'unused',
  };
  const receipts = new Map<string, LabelChange>();
  const store = {
    record: async (_owner: MailboxOwner, change: LabelChange) => {
      receipts.set(change.id, change);
    },
    forget: async (_owner: MailboxOwner, change: LabelChange) => {
      receipts.delete(change.id);
    },
    unsorted: async <Entry extends { id: string }>(
      _owner: MailboxOwner,
      items: Entry[],
    ) => items.filter((item) => !receipts.has(item.id)),
    undoBatch: async () => [...receipts.values()],
  };
  const messages = new Map([
    ['new', ['INBOX', 'UNREAD', 'STARRED']],
    ['existing', ['INBOX', 'Label_1']],
    ['edited', ['INBOX']],
    ['archived', ['UNREAD']],
    ['refused', ['INBOX']],
  ]);
  let undoing = false;
  const client = new google.auth.OAuth2({
    transporterOptions: {
      fetchImplementation: async (url, options) => {
        const path = new URL(String(url)).pathname;
        if (path.endsWith('/labels')) {
          return Response.json({
            labels: [
              { name: 'News', id: 'Label_1', type: 'user' },
              { name: 'Project', id: 'Label_2', type: 'user' },
            ],
          });
        }
        const id = path.split('/messages/')[1].split('/')[0];
        let labelIds = messages.get(id) ?? [];
        const historyId =
          undoing && id === 'edited'
            ? '3'
            : labelIds.includes('Label_1')
              ? '2'
              : '1';

        if (options?.method === 'POST') {
          if (id === 'refused') return Response.json({}, { status: 400 });
          const body = JSON.parse(String(options.body));

          if (body.addLabelIds) labelIds = labelIds.concat(body.addLabelIds);
          if (body.removeLabelIds)
            labelIds = labelIds.filter(
              (label) => !body.removeLabelIds.includes(label),
            );
          messages.set(id, labelIds);

          return Response.json({ id, labelIds });
        }

        return Response.json({ id, labelIds, historyId });
      },
    },
  });
  client.setCredentials({ access_token: 'fixture' });

  const plan = {
    config: {
      labels: ['News', 'Project'].map((name) => ({
        key: name,
        name,
        on: true,
        action: 'label' as const,
      })),
    },
    choices: [...messages.keys()].map((id) => ({
      id,
      labels: id === 'new' ? ['News', 'Project'] : ['News'],
      skipsInbox: id === 'new',
    })),
  };
  const apply = () => updateLabels(client, connection, plan, store, owner);

  await expect(apply()).rejects.toThrow('Gmail permission required');
  connection.scope = 'modify';
  await expect(apply()).rejects.toThrow('Gmail did not complete the batch');
  expect([...receipts.keys()].sort()).toEqual(['edited', 'new']);
  expect(messages.get('new')).toEqual([
    'UNREAD',
    'STARRED',
    'Label_1',
    'Label_2',
  ]);
  undoing = true;
  await updateLabels(client, connection, 'undo', store, owner);
  expect([...messages.values()]).toEqual([
    ['UNREAD', 'STARRED', 'INBOX'],
    ['INBOX', 'Label_1'],
    ['INBOX', 'Label_1'],
    ['UNREAD'],
    ['INBOX'],
  ]);
  expect(receipts.size).toBe(0);
});
