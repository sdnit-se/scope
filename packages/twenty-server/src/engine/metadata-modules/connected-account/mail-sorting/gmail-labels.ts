import { google, type Auth, type gmail_v1 } from 'googleapis';

import {
  type LabelChange,
  type MailSortingStore,
  type MailboxOwner,
  type LabelChoice,
  type SortingPlan,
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
    if (
      before?.historyId !== item.historyId ||
      !item.added.every((label) => labels.includes(label))
    )
      return;
    await users.messages.modify({
      userId: 'me',
      id,
      requestBody: {
        removeLabelIds: item.added,
        addLabelIds: item.archived ? ['INBOX'] : [],
      },
    });
    return;
  }
  if (!isInbox(labels)) return;
  const added = (await Promise.all(item.labels.map(labelFor))).filter(
    (label) => !labels.includes(label),
  );
  const archived = item.skipsInbox;
  if (!added.length && !archived) return;
  const { data } = await users.messages.modify({
    userId: 'me',
    id,
    requestBody: {
      addLabelIds: added,
      removeLabelIds: archived ? ['INBOX'] : [],
    },
  });
  const after =
    data.historyId && data.labelIds ? data : await currentMessage(users, id);
  if (
    after?.id !== id ||
    !after.historyId ||
    after.historyId === before?.historyId ||
    !after.labelIds ||
    !added.every((label) => after.labelIds?.includes(label)) ||
    (archived && after.labelIds.includes('INBOX'))
  )
    throw new Error('Could not confirm Gmail change');
  return { id, added, archived, historyId: after.historyId };
};

export const updateLabels = async (
  client: Auth.OAuth2Client,
  connection: SortingConnection,
  action: Pick<SortingPlan, 'config' | 'choices'> | 'undo',
  store: Pick<MailSortingStore, 'undoBatch' | 'unsorted' | 'record' | 'forget'>,
  owner: MailboxOwner,
) => {
  if (connection.scope !== 'modify')
    throw new Error('Gmail permission required');

  const items =
    action === 'undo'
      ? await store.undoBatch(owner)
      : await store.unsorted(owner, action.choices);

  const settings = action === 'undo' ? [] : action.config.labels;
  const previous = new Map(
    connection.config?.labels
      .filter((label) => label.on || label.name !== label.key)
      .map(({ key, name }) => [key, name]),
  );
  const renames = settings.filter(
    ({ key, name }) => previous.has(key) && previous.get(key) !== name,
  );
  if (!items.length && !renames.length) return;

  const { users } = google.gmail({
    auth: client,
    version: 'v1',
    timeout: 10000,
  });
  const { data } = await users.labels.list({ userId: 'me' });
  if (!data.labels?.length)
    throw new Error('Could not check the existing Gmail labels');

  const findLabel = (name: string) =>
    data.labels?.find(
      (label) => label.name && normalise(label.name) === normalise(name),
    );
  for (const { key, name } of renames) {
    const existing = findLabel(previous.get(key) ?? '');
    if (!existing) continue;
    await users.labels.patch({
      userId: 'me',
      id: onlyUserLabel(existing),
      requestBody: { name },
    });
    existing.name = name;
  }

  const labels = new Map<string, Promise<string>>();
  const labelFor = (key: string) => {
    const name = settings.find((label) => label.key === key && label.on)?.name;

    if (!name) throw new Error('Unknown label');
    const pending = labels.get(key);

    if (pending) return pending;
    const existing = findLabel(name);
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
          if (item.added.every((label) => userLabels.has(label)))
            await change(users, item, labelFor);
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
