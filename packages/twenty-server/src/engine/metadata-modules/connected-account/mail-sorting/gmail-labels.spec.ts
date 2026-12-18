import { ConflictException } from '@nestjs/common';
import { google } from 'googleapis';
import { updateLabels } from './gmail-labels';
import { MailSortingService } from './mail-sorting.service';
import type { LabelChange, SortingConnection } from './mail-sorting.store';
import { sortera } from './sortera';

jest.mock('./sortera', () => ({
  ...jest.requireActual('./sortera'),
  sortera: jest.fn(),
}));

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
  const pending = new Map<string, LabelChange>();
  const store = {
    save: jest.fn(),
    load: jest.fn((): SortingConnection | undefined => connection),
    owner: () => owner,
    senderFacts: () => ({}),
    undoableEntry: jest.fn((_: unknown, entry: string) => {
      const change = receipts.get('one');
      if (entry !== '7' || !change) throw new ConflictException();
      return change;
    }),
    forgetPreviews: jest.fn(),
    activity: async () => ({ entries: [...receipts.keys()], more: false }),
    trimActivity: jest.fn(),
    undoCount: () => receipts.size,
    senderScope: () => 'fixture',
    recall: (_: unknown, kind: string) =>
      kind === 'preview'
        ? {
            account,
            id: previewId,
            inbox: ['one'],
            ids: ['one'],
            historyId: connection.historyId,
          }
        : undefined,
    prepareChange: jest.fn(async (_: unknown, entry: LabelChange) => {
      if (!entry.added.length && !entry.archived) {
        receipts.set(entry.id, entry);
        return;
      }
      pending.set(entry.id, entry);
      return entry.id;
    }),
    confirmChange: jest.fn(
      async (_: unknown, id: string, entry: LabelChange) => {
        pending.delete(id);
        receipts.set(entry.id, entry);
      },
    ),
    cancelChange: jest.fn(async (_: unknown, id: string) => {
      pending.delete(id);
    }),
    resolveChange: jest.fn(
      async (_: unknown, id: string, _restored: boolean) => {
        pending.delete(id);
      },
    ),
    forget: jest.fn(
      async (_: unknown, entry: LabelChange, _restored: boolean) => {
        receipts.delete(entry.id);
      },
    ),
    recorded: async () =>
      new Map([...receipts].map(([id, e]) => [id, e.manual])),
    undoBatch: async () => [...receipts.values()],
  };
  const names = new Map([
    ['L1', 'Renamed'],
    ['L2', 'Project'],
  ]);
  const mail = { id: 'one', historyId: '1', labelIds: ['INBOX', 'UNREAD'] };
  const profile = jest.fn(() =>
    Response.json({ emailAddress: account, historyId: '41' }),
  );
  const reject = jest.fn();
  const afterModify = jest.fn();
  const client = new google.auth.OAuth2({
    transporterOptions: {
      fetchImplementation: async (url, options) => {
        const path = new URL(String(url)).pathname;
        const body = JSON.parse(String(options?.body ?? '{}'));
        if (path.endsWith('/profile')) return profile();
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
          afterModify();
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
      { config: connection.config ?? config, choices, automatic },
      store,
      owner,
    );
  const undo = () => updateLabels(client, connection, 'undo', store, owner);
  const recover = () =>
    updateLabels(
      client,
      connection,
      { entry: 'one', change: pending.get('one')! },
      store,
      owner,
    );
  const withLock = jest.fn((run: () => Promise<unknown>) => run());
  const queue = { addCron: jest.fn(), removeCron: jest.fn() };
  const service = Object.assign(Object.create(MailSortingService.prototype), {
    store,
    google: { client: () => client },
    queue,
    locks: { withLock },
  });
  const command = (data: object) =>
    service.command(owner, {
      account,
      connectionId: connection.connectionId,
      ...data,
    });
  const settings = async (data: object) => {
    const { MailSortingController } =
      await import('../controllers/mail-sorting.controller');
    const controller = Object.assign(
      Object.create(MailSortingController.prototype),
      {
        store,
        sorting: service,
      },
    );
    return controller.settings(
      { id: owner.workspaceId },
      owner.userWorkspaceId,
      'application/json',
      { account, connectionId: connection.connectionId, ...data },
      {},
    );
  };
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
    command,
    settings,
    withLock,
    queue,
    newMail: () => service.newMail(owner),
    undo,
    mail,
    store,
    names,
    connection,
    correct,
    profile,
    reject,
    pending,
    afterModify,
    recover,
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
  store.prepareChange.mockRejectedValueOnce(new Error());
  await expect(apply()).rejects.toThrow();
  expect(mail.labelIds).toEqual(['INBOX', 'UNREAD']);
});
it('keeps an archive with a lost reply out of bulk undo until the seller chooses', async () => {
  const { afterModify, apply, undo, mail, receipts, pending, recover } =
    fixture();
  afterModify.mockImplementationOnce(() => {
    throw new Error('lost reply');
  });
  await expect(apply()).rejects.toThrow();
  expect(pending.size).toBe(1);
  expect(receipts.size).toBe(0);
  await undo();
  expect(mail.labelIds).toEqual(['UNREAD', 'L1', 'L2']);
  await recover();
  expect(mail.labelIds).toEqual(['UNREAD', 'INBOX']);
});
it('does not claim a matching manual archive after a lost request', async () => {
  const { mail, reject, apply, undo, pending } = fixture();
  mail.labelIds.push('L1', 'L2');
  reject.mockImplementationOnce(() => {
    mail.historyId = '2';
    mail.labelIds = ['UNREAD', 'L1', 'L2'];
    return 503;
  });
  await expect(apply()).rejects.toThrow();
  await undo();
  expect(pending.size).toBe(1);
  expect(mail.labelIds).toEqual(['UNREAD', 'L1', 'L2']);
});
it('keeps an unconfirmed archive available to undo individually after a failed receipt write', async () => {
  const { store, apply, undo, mail, pending, recover } = fixture();
  store.confirmChange.mockRejectedValueOnce(new Error());
  await expect(apply()).rejects.toThrow();
  await undo();
  expect(mail.labelIds).toEqual(['UNREAD', 'L1', 'L2']);
  expect(pending.get('one')?.archived).toBe(true);
  await recover();
  expect(mail.labelIds).toEqual(['UNREAD', 'INBOX']);
  expect(store.resolveChange).toHaveBeenCalledWith(owner, 'one', true);
});
it('recognizes an already restored message on the second undo attempt', async () => {
  const { store, apply, undo, afterModify } = fixture();
  await apply();
  store.forget.mockRejectedValueOnce(new Error());
  await expect(undo()).rejects.toThrow();
  await undo();
  expect(store.forget).toHaveBeenLastCalledWith(
    owner,
    expect.objectContaining({ id: 'one' }),
    true,
  );
  expect(afterModify).toHaveBeenCalledTimes(2);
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
    if (status === 403) {
      await correct();
      expect(receipts.get('one')?.added).toEqual([]);
    }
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
  connection.rename = ['news'];
  await apply();
  expect(names.get('L1')).toBe('News');
});

it('retains the Gmail id on resume even when a different label has the old name', async () => {
  const { connection, command, apply, names, mail } = fixture();
  delete connection.historyId;
  names.set('other', 'News');
  await command({ action: 'incoming', config });
  await apply(true);
  expect(mail.labelIds).toEqual(['UNREAD', 'L1', 'L2']);
  expect(names.get('L1')).toBe('Renamed');
});

it('rejects stale settings and applies a paused rename to the original label on resume', async () => {
  const { store, connection, command, names, apply } = fixture();
  delete connection.historyId;
  store.save.mockImplementation((_, saved) => Object.assign(connection, saved));
  const renamed = {
    labels: [{ ...label, name: 'Bulletins', action: 'label' }, project],
  };
  const { revision } = await command({
    action: 'save',
    automatic: false,
    config: renamed,
  });
  await expect(command({ action: 'incoming', config })).rejects.toMatchObject({
    status: 409,
  });
  await expect(
    command({ action: 'save', config, automatic: false }),
  ).rejects.toMatchObject({ status: 409 });
  await command({ action: 'incoming', config: renamed, revision });
  expect(names.get('L1')).toBe('Renamed');
  await apply(true);
  expect(names.get('L1')).toBe('Bulletins');
  expect(names.size).toBe(2);
});

const decision = {
  id: 'one',
  labels: ['news', 'project'],
  inInbox: true,
  skipsInbox: false,
  why: {
    who: 'vendor',
    what: 'newsletter',
    by: { news: 'kind', project: 'ask' },
  },
  held: 'known',
  evidence: { facts: { sender: 'partner' }, mail: { snippet: 'private' } },
};

const arrival = {
  id: decision.id,
  labels: decision.labels,
  skipsInbox: decision.skipsInbox,
  why: decision.why,
  held: decision.held,
  facts: { sender: 'partner' },
};

it.each(['start', 'newMail', 'manual', 'correct'])(
  'records stable keys and only the applicable decision for %s',
  async (action) => {
    const { store, command, correct, newMail } = fixture();
    if (action === 'correct') await correct();
    else {
      jest.mocked(sortera).mockResolvedValueOnce(
        action === 'newMail'
          ? { historyId: '42', mails: [arrival] }
          : {
              labels: [],
              unasked: [],
              mails: [decision],
            },
      );
      if (action === 'newMail') await newMail();
      else
        await command({
          action: 'start',
          previewId,
          config,
          mails: [{ mail: { id: 'one' } }],
          future: true,
          include: true,
          manual: action === 'manual' ? { one: ['news'] } : {},
        });
    }
    const manual = action === 'manual' || action === 'correct';
    expect(store.prepareChange).toHaveBeenCalledWith(owner, expect.anything(), {
      sender: '',
      subject: '',
      archived: false,
      labels: manual ? ['Renamed'] : ['Renamed', 'Project'],
      labelKeys: manual ? ['news'] : ['news', 'project'],
      source:
        action === 'newMail'
          ? 'incoming'
          : action === 'correct'
            ? 'correction'
            : 'inbox',
      ...(!manual && {
        why: decision.why,
        held: 'known',
        senderFact: 'partner',
      }),
    });
  },
);

const undoEntry = { action: 'undoEntry', entry: '7' };
it('restores just one confirmed entry without interrupting automatic sorting', async () => {
  const { apply, receipts, mail, store, settings, queue, connection } =
    fixture();
  await apply(true);
  const change = receipts.get('one')!;
  receipts.set('two', { ...change, id: 'two' });
  await expect(settings(undoEntry)).resolves.toMatchObject({
    automatic: true,
    undoCount: 1,
  });
  expect(mail.labelIds).toEqual(['UNREAD', 'INBOX']);
  expect([...receipts.keys()]).toEqual(['two']);
  expect(store.forget).toHaveBeenCalledWith(owner, change, true, '7');
  expect(store.resolveChange).not.toHaveBeenCalled();
  expect(store.save).not.toHaveBeenCalled();
  expect(queue.removeCron).not.toHaveBeenCalled();
  expect(connection.historyId).toBe('41');
  expect(connection.interrupted).toBeUndefined();
  await expect(settings(undoEntry)).rejects.toMatchObject({ status: 409 });
});

it.each([
  ['L1'],
  ['L1', 'L2', 'INBOX'],
  ['L1', 'L2', 'TRASH'],
  ['L1', 'L2', 'SPAM'],
])(
  'retires the receipt without changing edited or protected mail %j',
  async (...labels) => {
    const { apply, mail, command, store, afterModify } = fixture();
    await apply(true);
    mail.labelIds = labels;
    await command(undoEntry);
    expect(afterModify).toHaveBeenCalledTimes(1);
    expect(store.forget).toHaveBeenCalledWith(
      owner,
      expect.anything(),
      false,
      '7',
    );
  },
);

it('keeps the receipt and cursor when undo fails and allows retry', async () => {
  const {
    apply,
    settings,
    receipts,
    profile,
    reject,
    store,
    queue,
    connection,
  } = fixture();
  await apply(true);
  profile.mockReturnValueOnce(
    Response.json({ emailAddress: 'other@example.test' }),
  );
  await expect(settings(undoEntry)).rejects.toMatchObject({ status: 403 });
  profile.mockReturnValueOnce(Response.json({}, { status: 403 }));
  await expect(settings(undoEntry)).rejects.toMatchObject({ status: 503 });
  reject.mockReturnValueOnce(503);
  await expect(settings(undoEntry)).rejects.toMatchObject({ status: 503 });
  expect(receipts.has('one')).toBe(true);
  expect(store.save).not.toHaveBeenCalled();
  expect(queue.removeCron).not.toHaveBeenCalled();
  expect(connection.historyId).toBe('41');
  await settings(undoEntry);
  expect(receipts.size).toBe(0);
});

const checkNow = { action: 'checkNow' };
it('checks under one controller lock, reloads the cursor and observes the 15 second cooldown', async () => {
  const { settings, withLock, store, connection } = fixture();
  store.load.mockImplementation(() => ({ ...connection }));
  store.save.mockImplementation((_, saved) => Object.assign(connection, saved));
  const engine = jest
    .mocked(sortera)
    .mockResolvedValueOnce({ historyId: '42', mails: [arrival] })
    .mockResolvedValueOnce({ historyId: '43', mails: [] });
  const result = await settings(checkNow);
  expect(result).toMatchObject({
    checkedAt: Date.now(),
    history: { entries: ['one'] },
  });
  expect(withLock).toHaveBeenCalledTimes(1);
  expect(connection.historyId).toBe('42');
  jest.advanceTimersByTime(14_999);
  await expect(settings(checkNow)).resolves.toEqual(result);
  expect(engine).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(1);
  await settings(checkNow);
  expect(engine).toHaveBeenLastCalledWith(
    expect.objectContaining({ since: '42' }),
  );
  expect(connection.historyId).toBe('43');
});

it.each([undoEntry, checkNow])(
  'checks mailbox ownership and modify scope before $action',
  async (action) => {
    const { connection, store, command } = fixture();
    connection.connectionId = previewId;
    for (const data of [
      { account: 'other@example.test' },
      { connectionId: undefined },
    ]) {
      await expect(command({ ...action, ...data })).rejects.toMatchObject({
        status: 409,
      });
    }
    connection.scope = 'readonly';
    await expect(command(action)).rejects.toMatchObject({ status: 409 });
    store.load.mockReturnValueOnce(undefined);
    await expect(
      command({ ...action, connectionId: undefined }),
    ).rejects.toMatchObject({ status: 409 });
    expect(store.undoableEntry).not.toHaveBeenCalled();
    expect(sortera).not.toHaveBeenCalled();
  },
);

it('refuses to check paused or unconfigured mail', async () => {
  const { command, connection, store } = fixture();
  for (const missing of ['historyId', 'config']) {
    store.load.mockReturnValueOnce({ ...connection, [missing]: undefined });
    await expect(command(checkNow)).rejects.toMatchObject({ status: 409 });
  }
  expect(sortera).not.toHaveBeenCalled();
});

it('throttles manual checks after failure without burning the scheduled pause budget', async () => {
  const { settings, store, connection, queue } = fixture();
  store.load.mockImplementation(() => ({ ...connection }));
  store.save.mockImplementation((_, saved) => Object.assign(connection, saved));
  const engine = jest.mocked(sortera);
  for (let i = 0; i < 15; i += 1) {
    engine.mockRejectedValueOnce(new Error('model.rate_limited'));
    const res = await settings(checkNow);
    expect(res).toMatchObject({ automatic: true, retrying: true });
    jest.advanceTimersByTime(14_999);
    await settings(checkNow);
    expect(engine).toHaveBeenCalledTimes(i + 1);
    jest.advanceTimersByTime(1);
  }
  expect(connection.failures).toBe(1);
  expect(connection.interrupted).toBeUndefined();
  expect(queue.removeCron).not.toHaveBeenCalled();
});

it('records held as starred when a star blocks archiving at write time', async () => {
  const { mail, store, newMail } = fixture();
  mail.labelIds = ['UNREAD', 'INBOX', 'STARRED'];
  jest.mocked(sortera).mockResolvedValueOnce({
    historyId: '42',
    mails: [{ ...arrival, skipsInbox: true, held: null }],
  });
  await newMail();
  expect(store.prepareChange).toHaveBeenCalledWith(
    owner,
    expect.objectContaining({ archived: false }),
    expect.objectContaining({ archived: false, held: 'starred' }),
  );
});
