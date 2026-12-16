import { google, type Auth } from 'googleapis';
import {
  type MailSortingStore,
  type MailboxOwner,
  type SortingPlan,
  type SortingConnection,
} from './mail-sorting.store';

export const updateLabels = async (
  client: Auth.OAuth2Client,
  connection: SortingConnection,
  action:
    | (Pick<SortingPlan, 'config' | 'choices'> & { correction?: boolean })
    | 'undo',
  store: Pick<
    MailSortingStore,
    'undoBatch' | 'recorded' | 'corrected' | 'record' | 'forget' | 'save'
  >,
  owner: MailboxOwner,
) => {
  if (connection.scope !== 'modify')
    throw new Error('Gmail permission required');
  const { users } = google.gmail({
    auth: client,
    version: 'v1',
    timeout: 10000,
  });
  const userId = 'me';
  const done =
    action === 'undo' ? null : await store.recorded(owner, action.choices);
  const items =
    action === 'undo'
      ? await store.undoBatch(owner)
      : action.choices.filter((item) => !done?.has(item.id));
  const correction = action !== 'undo' && action.correction;
  if (correction && !items.length) throw new Error('Already sorted');
  const ids = new Map(Object.entries(connection.labelIds ?? {}));
  if (
    action !== 'undo' &&
    (items.length || action.config !== connection.config)
  ) {
    const { config, choices } = action;
    const { data } = await users.labels.list({ userId });
    if (!data.labels?.length) throw new Error('Cannot read Gmail labels');
    const used = new Set(choices.flatMap((c) => c.labels));
    const rollback: { id: string; name: string }[] = [];
    const rename = (id: string, name: string) =>
      users.labels.patch({ userId, id, requestBody: { name } });
    try {
      for (const { key, name, on } of config.labels) {
        if (!on) continue;
        const old = connection.config?.labels.find((l) => l.key === key);
        const id = ids.get(key);
        const existing = data.labels.find(
          (l) => l.type === 'user' && l.id === id,
        );
        if (existing?.id && existing.name) {
          if (old && old.name !== name && existing.name !== name) {
            await rename(existing.id, name);
            rollback.push({ id: existing.id, name: existing.name });
          }
        } else if (used.has(key) || id) {
          let available = name;
          const occupied = new Set(
            data.labels.map((l) => l.name?.normalize().toLowerCase()),
          );
          let n = 2;
          while (occupied.has(available.normalize().toLowerCase()))
            available = `${name} (${n++})`;
          const { data: label } = await users.labels.create({
            userId,
            requestBody: { name: available },
          });
          data.labels.push(label);
          if (!label.id || label.type !== 'user')
            throw new Error('Invalid Gmail label');
          ids.set(key, label.id);
        }
      }
      for (const key of ids.keys())
        if (!config.labels.some((l) => l.key === key)) ids.delete(key);
      const next = { ...connection, config, labelIds: Object.fromEntries(ids) };
      await store.save(owner, next);
      Object.assign(connection, next);
    } catch (error) {
      for (const { id, name } of rollback.reverse()) await rename(id, name);
      throw error;
    }
  }
  const change = async (item: (typeof items)[number]) => {
    const { id } = item;
    const { data } = await users.messages
      .get({ userId, id, format: 'metadata', fields: 'id,labelIds,historyId' })
      .catch((error) => {
        if (error?.response?.status !== 404) throw error;
        return { data: null };
      });
    const labels = data?.labelIds ?? [];
    const modify = (addLabelIds: string[], removeLabelIds: string[]) =>
      users.messages.modify({
        userId,
        id,
        requestBody: { addLabelIds, removeLabelIds },
      });
    if ('added' in item) {
      if (
        data &&
        item.added.every((label) => labels.includes(label)) &&
        !(item.archived && labels.includes('INBOX'))
      )
        await modify(item.archived ? ['INBOX'] : [], item.added);
      await store.forget(owner, item);
      return;
    }
    if (
      !labels.includes('INBOX') ||
      ['SPAM', 'TRASH', 'DRAFT', 'SENT'].some((l) => labels.includes(l))
    ) {
      if (correction) throw new Error('Message left the inbox');
      return;
    }
    if (data?.id !== id || !data.historyId)
      throw new Error('Unknown Gmail message');
    const added = [
      ...new Set(
        item.labels.map((key) => {
          const labelId = ids.get(key);
          if (
            !connection.config?.labels.some((l) => l.key === key && l.on) ||
            !labelId
          )
            throw new Error('Unknown label');
          return labelId;
        }),
      ),
    ].filter((label) => !labels.includes(label));
    const archived = item.skipsInbox && !labels.includes('STARRED');
    if (!added.length && !archived) return;
    await store.record(owner, {
      id,
      added,
      archived,
      historyId: data.historyId,
    });
    await modify(added, archived ? ['INBOX'] : []);
    if (correction) await store.corrected(owner, id, item.labels);
  };
  for (let i = 0; i < items.length; i += 5) {
    const results = await Promise.allSettled(items.slice(i, i + 5).map(change));
    if (results.some((r) => r.status === 'rejected'))
      throw new Error('Gmail did not complete the batch');
  }
};
