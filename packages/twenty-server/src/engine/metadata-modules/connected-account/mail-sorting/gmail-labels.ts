import { google, type Auth, type gmail_v1 } from 'googleapis';

import {
  type LabelChange,
  type MailSortingStore,
  type MailboxOwner,
  type LabelChoice,
  type LabelNames,
  type SortingConnection,
} from './mail-sorting.store';

const onlyUserLabel = (label: gmail_v1.Schema$Label) => {
  if (label.type !== 'user' || !label.id)
    throw new Error('Expected a personal Gmail label');

  return label.id;
};

const normalise = (name: string) => name.normalize().toLowerCase();

const isInbox = (labels: string[]) =>
  labels.includes('INBOX') &&
  !labels.some((label) => ['SPAM', 'TRASH', 'DRAFT', 'SENT'].includes(label));

const currentMessage = async (users: gmail_v1.Resource$Users, id: string) => {
  try {
    const { data } = await users.messages.get({
      userId: 'me',
      id,
      format: 'metadata',
      fields: 'id,labelIds,historyId',
    });

    if (data.id !== id || !data.historyId)
      throw new Error('Could not verify message history');

    return data;
  } catch (error) {
    if (error?.response?.status === 404) return;

    throw error;
  }
};

const change = async (
  users: gmail_v1.Resource$Users,
  item: LabelChange | LabelChoice,
  labelFor: (key: string) => Promise<string>,
) => {
  const { id } = item;
  const before = await currentMessage(users, id);
  const labels = before?.labelIds ?? [];

  if ('historyId' in item) {
    // A later edit may have removed and re-added the same label.
    if (before?.historyId !== item.historyId || !labels.includes(item.labelId))
      return;

    await users.messages.modify({
      userId: 'me',
      id,
      requestBody: { removeLabelIds: [item.labelId] },
    });

    return;
  }

  if (!isInbox(labels)) return;
  const labelId = await labelFor(item.label);

  if (labels.includes(labelId)) return;

  const { data } = await users.messages.modify({
    userId: 'me',
    id,
    requestBody: { addLabelIds: [labelId] },
  });
  const after =
    data.historyId && data.labelIds ? data : await currentMessage(users, id);

  if (
    after?.id !== id ||
    !after.historyId ||
    after.historyId === before?.historyId ||
    !after.labelIds?.includes(labelId)
  ) {
    throw new Error('Could not confirm Gmail change');
  }

  return { id, labelId, historyId: after.historyId };
};

export const updateLabels = async (
  client: Auth.OAuth2Client,
  connection: SortingConnection,
  action: { names: LabelNames; choices: LabelChoice[] } | 'undo',
  store: Pick<MailSortingStore, 'undoBatch' | 'unsorted' | 'record' | 'forget'>,
  owner: MailboxOwner,
) => {
  if (connection.scope !== 'modify')
    throw new Error('Gmail permission required');

  const items =
    action === 'undo'
      ? await store.undoBatch(owner)
      : await store.unsorted(owner, action.choices);

  if (!items.length) return;

  const { users } = google.gmail({
    auth: client,
    version: 'v1',
    timeout: 10000,
  });
  const { data } = await users.labels.list({ userId: 'me' });
  if (!data.labels?.length)
    throw new Error('Could not check the existing Gmail labels');

  const labels = new Map<string, Promise<string>>();
  const labelFor = (key: string) => {
    const name = action === 'undo' ? undefined : action.names[key];

    if (!name) throw new Error('Unknown label');
    const pending = labels.get(key);

    if (pending) return pending;
    const existing = data.labels?.find(
      (label) => label.name && normalise(label.name) === normalise(name),
    );
    const creating = existing
      ? Promise.resolve(onlyUserLabel(existing))
      : users.labels
          .create({ userId: 'me', requestBody: { name } })
          .then((response) => onlyUserLabel(response.data));

    labels.set(key, creating);

    return creating;
  };

  const userLabels = new Set(
    data.labels
      ?.filter((label) => label.type === 'user')
      .map((label) => label.id),
  );

  for (let index = 0; index < items.length; index += 5) {
    const batch = items.slice(index, index + 5);
    const results = await Promise.allSettled(
      batch.map(async (item) => {
        if ('historyId' in item) {
          if (userLabels.has(item.labelId)) await change(users, item, labelFor);
          await store.forget(owner, item);

          return;
        }

        const receipt = await change(users, item, labelFor);

        if (receipt) await store.record(owner, receipt);
      }),
    );

    if (results.some((result) => result.status === 'rejected')) {
      throw new Error('Gmail did not complete the batch');
    }
  }
};
