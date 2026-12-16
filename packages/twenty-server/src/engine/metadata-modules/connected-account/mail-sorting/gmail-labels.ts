import { google, type Auth } from 'googleapis';
import type {
  MailSortingStore,
  MailboxOwner,
  SortingPlan,
  SortingConnection,
} from './mail-sorting.store';

type Write = Pick<SortingPlan, 'config' | 'choices'> & {
  correction?: boolean;
  automatic?: boolean;
};
export const updateLabels = async (
  client: Auth.OAuth2Client,
  connection: SortingConnection,
  action: Write | 'undo',
  store: Pick<
    MailSortingStore,
    'undoBatch' | 'recorded' | 'record' | 'forget' | 'save'
  >,
  owner: MailboxOwner,
) => {
  if (connection.scope !== 'modify')
    throw new Error('Gmail permission required');
  const userId = 'me';
  const { users } = google.gmail({
    auth: client,
    version: 'v1',
    timeout: 10000,
  });
  const plan = action === 'undo' ? undefined : action;
  const done = plan && (await store.recorded(owner, plan.choices));
  const items = plan
    ? plan.choices.filter((m) => !done?.has(m.id))
    : await store.undoBatch(owner);
  const settings = plan && !plan.correction && !plan.automatic;
  const labels = plan?.config.labels ?? [];
  const enabled = labels.filter((l) => l.on);
  const ids = new Map(Object.entries(connection.labelIds ?? {}));
  for (const key of ids.keys())
    if (!labels.some((l) => l.key === key)) ids.delete(key);
  if (plan?.correction && !items.length) throw new Error('Already sorted');
  for (const key of plan?.choices.flatMap((m) => m.labels) ?? [])
    if (!enabled.some((l) => l.key === key)) throw new Error('Invalid label');
  if (!items.length && !settings) return;
  const personal = plan
    ? (await users.labels.list({ userId })).data.labels?.filter(
        (l) => l.type === 'user' && l.id,
      )
    : [];
  if (!personal) throw new Error('Cannot read labels');
  const read = async (item: (typeof items)[number]) => {
    const { id } = item;
    const { data } = await users.messages
      .get({ userId, id, format: 'metadata', fields: 'id,labelIds,historyId' })
      .catch((error) => {
        if (error?.response?.status !== 404) throw error;
        return { data: null };
      });
    if (data && (data.id !== id || !data.historyId))
      throw new Error('Unknown message');
    const before = data?.labelIds ?? [];
    const blocked =
      !data || before.includes('TRASH') || before.includes('SPAM');
    const outside =
      blocked ||
      !before.includes('INBOX') ||
      before.includes('DRAFT') ||
      before.includes('SENT');
    if (plan?.correction && outside) throw new Error('Message left the inbox');
    if (plan && outside) return;
    return { item, before, blocked, historyId: data?.historyId ?? '' };
  };
  const write = async (row: NonNullable<Awaited<ReturnType<typeof read>>>) => {
    const { item, before, blocked, historyId } = row;
    const { id } = item;
    const modify = (addLabelIds: string[], removeLabelIds: string[]) =>
      users.messages.modify({
        userId,
        id,
        requestBody: { addLabelIds, removeLabelIds },
      });
    if ('added' in item) {
      const { added, archived } = item;
      if (
        !blocked &&
        (added.length > 0 || archived) &&
        added.every((l) => before.includes(l)) &&
        !(archived && before.includes('INBOX'))
      )
        await modify(archived ? ['INBOX'] : [], added);
      return store.forget(owner, item);
    }
    const manual = item.labels;
    const added = [...new Set(manual.map((key) => ids.get(key)!))].filter(
      (l) => !before.includes(l),
    );
    const archived = item.skipsInbox && !before.includes('STARRED');
    const entry = { id, added, archived, manual, historyId };
    await store.record(owner, entry);
    if (!added.length && !archived) return;
    try {
      await modify(added, archived ? ['INBOX'] : []);
    } catch (error) {
      const status = error?.response?.status;
      if (status >= 400 && status < 500 && status !== 408)
        await store.forget(owner, entry);
      throw error;
    }
  };
  for (let i = 0; i < Math.max(items.length, 1); i += 5) {
    const checked = await Promise.all(items.slice(i, i + 5).map(read));
    const valid = checked.filter((m) => !!m);
    if (plan) {
      const used = new Set(
        valid.flatMap(({ item }) => ('labels' in item ? item.labels : [])),
      );
      let save = settings && i === 0;
      for (const { key, name } of enabled) {
        const known = personal.find((l) => l.id === ids.get(key));
        if (known && settings && i === 0 && known.name !== name) {
          await users.labels.patch({
            userId,
            id: known.id!,
            requestBody: { name },
          });
          known.name = name;
        }
        if (known) continue;
        // Gmail refuses a second label whose name differs only in capitals.
        const fold = (text?: string | null) => text?.normalize().toLowerCase();
        const existing = personal.find((l) => fold(l.name) === fold(name));
        if (!existing && !used.has(key)) continue;
        const label =
          existing ??
          (await users.labels.create({ userId, requestBody: { name } })).data;
        if (!label.id || label.type !== 'user')
          throw new Error('Invalid label');
        if (!existing) personal.push(label);
        ids.set(key, label.id);
        save = true;
      }
      if (save) {
        const next = {
          ...connection,
          config: plan.config,
          labelIds: Object.fromEntries(ids),
        };
        await store.save(owner, next);
        Object.assign(connection, next);
      }
    }
    const writes = await Promise.allSettled(valid.map(write));
    if (writes.some((r) => r.status === 'rejected'))
      throw new Error('Gmail did not complete the batch');
  }
};
