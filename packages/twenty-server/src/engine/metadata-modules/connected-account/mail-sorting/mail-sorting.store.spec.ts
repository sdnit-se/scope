import { DatabaseSync } from 'node:sqlite';
import { MailSortingStore } from './mail-sorting.store';
import { reviewSchema, updatesSchema } from './sortera';

const owner = { userWorkspaceId: 'seller', workspaceId: 'workspace' };
const custom = '180e2555-b0a2-42f3-8797-86411ad56321';
const why = { who: null, what: 'meeting', by: { [custom]: 'rule' } } as const;
const mail = {
  id: 'one',
  labels: [custom],
  skipsInbox: false,
  why,
  held: null,
  inInbox: true,
  evidence: { facts: { sender: 'prospect' }, mail: { snippet: 'private' } },
};
const activity = {
  sender: 'seller@example.test',
  subject: 'Meeting',
  labels: ['Project'],
  archived: false,
  source: 'incoming' as const,
};
const change = { id: 'one', historyId: '41', added: ['L1'], archived: false };
const fixture = () => {
  const sql = jest.fn();
  const identity = (value: string) => value;
  const store: MailSortingStore = Object.assign(
    Object.create(MailSortingStore.prototype),
    {
      members: { sql },
      secrets: {
        encryptVersioned: identity,
        decryptVersionedOrThrow: identity,
      },
    },
  );
  return { store, sql };
};

it.each([
  { why: { ...why, who: 'prospect' } },
  { why: { ...why, what: 'private' } },
  { why: { ...why, snippet: 'private' } },
  { why: { ...why, by: { 'private text': 'rule' } } },
  { why: { ...why, by: { [custom]: 'private' } } },
  { held: 'private' },
  { evidence: { facts: { sender: 'private' } } },
])('rejects invalid decision data in arrivals and reviews %j', (invalid) => {
  const mails = [{ ...mail, ...invalid }];
  expect(updatesSchema.safeParse({ historyId: '42', mails }).success).toBe(
    false,
  );
  expect(
    reviewSchema.safeParse({ labels: [], unasked: [], mails }).success,
  ).toBe(false);
});

it('keeps only the sender category from evidence and accepts missing facts', () => {
  const { mails } = updatesSchema.parse({
    historyId: '42',
    mails: [
      mail,
      { ...mail, evidence: {} },
      { ...mail, evidence: { facts: {} } },
    ],
  });
  const expected = {
    id: 'one',
    labels: [custom],
    skipsInbox: false,
    why,
    held: null,
  };
  expect(mails).toStrictEqual([
    { ...expected, senderFact: 'prospect' },
    expected,
    expected,
  ]);
});

it('stores only activity fields and reads old and new details with their undo availability', async () => {
  const { store, sql } = fixture();
  const current = {
    ...activity,
    why,
    held: null,
    senderFact: 'prospect' as const,
    labelKeys: [custom],
  };
  sql.mockResolvedValueOnce([{ id: '2' }]);
  const withSnippet = { ...current, snippet: 'private' };
  await store.prepareChange(owner, change, withSnippet);
  const detail = sql.mock.calls[0][3];
  expect(JSON.parse(detail)).toEqual({
    userWorkspaceId: 'seller',
    activity: current,
    change,
  });
  const row = { pending: false, undone: null, at: new Date() };
  const legacy = JSON.stringify({ userWorkspaceId: 'seller', activity });
  const future = JSON.stringify({
    userWorkspaceId: 'seller',
    activity: { ...activity, held: 'future_reason', senderFact: 'vip' },
  });
  sql.mockResolvedValueOnce([
    { ...row, id: '3', detail: future, undoable: false },
    { ...row, id: '2', detail, undoable: true },
    { ...row, id: '1', detail: legacy, undoable: false },
  ]);
  expect(await store.activity(owner)).toMatchObject({
    entries: [
      {
        ...row,
        id: '3',
        ...activity,
        held: undefined,
        senderFact: undefined,
        undoable: false,
      },
      { ...row, id: '2', ...current, undoable: true },
      { ...row, id: '1', ...activity, undoable: false },
    ],
    more: false,
  });
});

it('only offers confirmed receipts that still belong to this member and message', async () => {
  const { store, sql } = fixture();
  const database = new DatabaseSync(':memory:');
  try {
    database.exec(`
      ATTACH DATABASE ':memory:' AS scope;
      CREATE TABLE scope.sortera_activity (id INTEGER PRIMARY KEY, member, message_id, pending_since, undone, sorted_at, detail);
      CREATE TABLE scope.sortera_label (member, message_id, label_id, history_id, undoable);
      INSERT INTO scope.sortera_activity VALUES
        (1, 'seller', 'one', NULL, NULL, NULL, NULL),
        (2, 'seller', 'one', '41', NULL, NULL, NULL),
        (3, 'seller', 'one', NULL, false, NULL, NULL),
        (4, 'seller', 'two', NULL, NULL, NULL, NULL),
        (5, 'other', 'two', NULL, NULL, NULL, NULL),
        (6, 'seller', 'three', NULL, NULL, NULL, NULL),
        (10, 'seller', 'four', NULL, NULL, NULL, NULL);
      INSERT INTO scope.sortera_label VALUES
        ('seller', 'one', 'L1', '41', true),
        ('other', 'two', 'L2', '42', true),
        ('seller', 'three', 'L3', '43', false);
    `);
    database
      .prepare('UPDATE scope.sortera_activity SET detail = ?')
      .run(JSON.stringify({ userWorkspaceId: 'seller', activity }));
    sql.mockImplementation(
      (parts: TemplateStringsArray, ...values: (string | null)[]) =>
        database
          .prepare(parts.join('?').replace(/\?::bigint/g, 'CAST(? AS INTEGER)'))
          .all(...values)
          .map((row) => ({
            ...row,
            id: String(row.id),
            undoable: Boolean(row.undoable),
          })),
    );
    const { entries } = await store.activity(owner, '7');
    expect(entries.map(({ id, undoable }) => [id, undoable])).toEqual([
      ['6', false],
      ['4', false],
      ['3', false],
      ['2', false],
      ['1', true],
    ]);
    await expect(store.undoableEntry(owner, '1')).resolves.toEqual(change);
    for (const id of ['2', '3', '4', '5', '6', '7']) {
      await expect(store.undoableEntry(owner, id)).rejects.toMatchObject({
        status: 409,
      });
    }
  } finally {
    database.close();
  }
});

it('binds a single undo to the receipt and the selected activity row', async () => {
  const { store, sql } = fixture();
  await store.forget(owner, change, false, '7');
  const [parts, ...values] = sql.mock.calls[0];
  const query = parts.join('?');
  expect(query).toContain('DELETE FROM scope.sortera_label');
  expect(query).toContain('a.undone IS NULL AND a.pending_since IS NULL');
  expect(query).toContain('a.id = ?::bigint');
  expect(values).toEqual(['seller', 'one', '41', false, '7', '7']);
});
