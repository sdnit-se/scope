import { ConflictException } from '@nestjs/common';
import { google, type Auth } from 'googleapis';
import { z } from 'zod';
import type {
  LabelChange,
  MailSortingStore,
  MailboxOwner,
  SortingPlan,
  SortingConnection,
} from './mail-sorting.store';

type Write = Pick<SortingPlan, 'config' | 'choices'> & {
  correction?: boolean;
  automatic?: boolean;
};

const limit = z.object({
  response: z.discriminatedUnion('status', [
    z.object({ status: z.literal(429) }),
    z.object({
      status: z.literal(403),
      data: z.object({
        error: z.object({
          errors: z
            .array(
              z.object({
                reason: z.enum(['rateLimitExceeded', 'userRateLimitExceeded']),
              }),
            )
            .min(1),
        }),
      }),
    }),
  ]),
});
export const rateLimited = (error: unknown) => limit.safeParse(error).success;

const refused = z.object({
  response: z.object({
    status: z
      .number()
      .min(400)
      .lt(500)
      .refine((code) => code !== 408),
  }),
});

type UndoEntry = { undoEntry: string; change: LabelChange };
type Recovery = { entry: string; change: LabelChange };

export const updateLabels = async (
  client: Auth.OAuth2Client,
  connection: SortingConnection,
  action: Write | 'undo' | Recovery | UndoEntry,
  store: Pick<
    MailSortingStore,
    | 'undoBatch'
    | 'recorded'
    | 'prepareChange'
    | 'cancelChange'
    | 'confirmChange'
    | 'resolveChange'
    | 'forget'
    | 'save'
    | 'trimActivity'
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
  const plan = action !== 'undo' && 'config' in action ? action : undefined;
  const single = action !== 'undo' && 'change' in action ? action : undefined;
  const done = plan && (await store.recorded(owner, plan.choices));
  const items = plan
    ? plan.choices.filter((m) => !done?.has(m.id))
    : single
      ? [single.change]
      : await store.undoBatch(owner);
  const settings = plan && !plan.correction && !plan.automatic;
  const labels = plan?.config.labels ?? [];
  const enabled = labels.filter((l) => l.on);
  const ids = new Map(Object.entries(connection.labelIds ?? {}));
  for (const key of ids.keys())
    if (!labels.some((l) => l.key === key)) ids.delete(key);
  if (plan?.correction && !items.length) throw new ConflictException();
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
      .get({
        userId,
        id,
        format: 'metadata',
        ...(plan
          ? {
              metadataHeaders: ['From', 'Subject'],
              fields: 'id,labelIds,historyId,threadId,payload(headers)',
            }
          : { fields: 'id,labelIds,historyId' }),
      })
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
    return { item, before, blocked, data };
  };
  const write = async (row: NonNullable<Awaited<ReturnType<typeof read>>>) => {
    const { item, before, blocked, data } = row;
    const { id } = item;
    const modify = (addLabelIds: string[], removeLabelIds: string[]) =>
      users.messages.modify({
        userId,
        id,
        requestBody: { addLabelIds, removeLabelIds },
      });
    if ('added' in item) {
      const { added, archived } = item;
      const restore =
        !blocked &&
        (added.length > 0 || archived) &&
        added.every((l) => before.includes(l)) &&
        !(archived && before.includes('INBOX'));
      if (restore) await modify(archived ? ['INBOX'] : [], added);
      const restored =
        restore ||
        (!blocked &&
          added.every((label) => !before.includes(label)) &&
          (!archived || before.includes('INBOX')));
      if (single) {
        return 'entry' in single
          ? store.resolveChange(owner, single.entry, restored)
          : store.forget(owner, item, restored, single.undoEntry);
      }
      return store.forget(owner, item, restored);
    }
    const manual = item.labels;
    const added = [...new Set(manual.map((key) => ids.get(key)!))].filter(
      (l) => !before.includes(l),
    );
    const archived = item.skipsInbox && !before.includes('STARRED');
    const held = item.skipsInbox && !archived ? 'starred' : item.held;
    const entry = { id, added, archived, manual, historyId: data!.historyId! };
    const header = (name: string) =>
      data?.payload?.headers
        ?.find((h) => h.name?.toLowerCase() === name)
        ?.value?.trim()
        .slice(0, 320) ?? '';
    const pending = await store.prepareChange(owner, entry, {
      sender: header('from'),
      subject: header('subject'),
      threadId: data?.threadId ?? undefined,
      labelKeys: manual,
      ...(item.why && { why: item.why }),
      ...(held !== undefined && { held }),
      ...(item.senderFact && { senderFact: item.senderFact }),
      labels: manual.map(
        (key) =>
          personal.find((label) => label.id === ids.get(key))?.name ?? key,
      ),
      archived,
      source: plan?.automatic
        ? 'incoming'
        : plan?.correction
          ? 'correction'
          : 'inbox',
    });
    if (!pending) return;
    try {
      await modify(added, archived ? ['INBOX'] : []);
    } catch (error) {
      if (refused.safeParse(error).success)
        await store.cancelChange(owner, pending);
      throw error;
    }
    await store.confirmChange(owner, pending, entry);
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
        const rename = connection.rename?.includes(key);
        if (known && rename && i === 0 && known.name !== name) {
          await users.labels.patch({
            userId,
            id: known.id!,
            requestBody: { name },
          });
          known.name = name;
        }
        if (rename && i === 0 && known) save = true;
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
          rename: connection.rename?.filter(
            (key) => !enabled.some((label) => label.key === key),
          ),
        };
        await store.save(owner, next);
        Object.assign(connection, next);
      }
    }
    const failed = (await Promise.allSettled(valid.map(write))).filter(
      (r) => r.status === 'rejected',
    );
    if (failed.some((r) => r.reason instanceof ConflictException))
      throw new ConflictException();
    if (failed.some((r) => !rateLimited(r.reason)))
      throw new Error('Gmail did not complete the batch');
    if (failed.length) throw failed[0].reason;
  }
  if (plan && items.length) await store.trimActivity(owner);
};
