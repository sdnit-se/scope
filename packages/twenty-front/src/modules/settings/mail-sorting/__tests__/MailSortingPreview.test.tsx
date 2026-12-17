import { TextDecoderStream } from 'node:stream/web';
import { SettingsMailSorting } from '~/pages/settings/accounts/SettingsMailSorting';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getExampleReview } from '@/settings/mail-sorting/getExampleReview';
import { MailSortingPreview } from '@/settings/mail-sorting/MailSortingPreview';
import { useMailSorting } from '@/settings/mail-sorting/useMailSorting';

// Base UI forwards checkbox clicks to the input with a PointerEvent.
Object.assign(globalThis, {
  PointerEvent: globalThis.PointerEvent ?? MouseEvent,
});

const preview = (automatic = false, sorted = false, queue = false) => {
  const review = { ...getExampleReview(), previewId: 'fixture' };
  if (queue)
    review.mails[0] = { ...review.mails[0], labels: [], outcome: 'undecided' };
  if (automatic) review.mails[1].fromAddress = 'test@HOTMAIL.se';
  review.mails[2].alreadySorted = sorted;
  review.labels[5].action = 'skipInbox';
  const status = { available: true, canLabel: true, automatic };
  const Inbox = () => (
    <MailSortingPreview review={review} controls={useMailSorting(status)} />
  );
  render(<Inbox />);
  return { review, user: userEvent.setup() };
};
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const shows = async (text: string | RegExp) =>
  expect(await screen.findByText(text)).toBeVisible();
const customer = () =>
  screen.findByRole('button', { name: /^Customers/, pressed: false });
const response = (data: object) => ({ ok: true, json: async () => data });
const reply = (review: object) => {
  const fetch = jest.fn().mockResolvedValue(response(review));
  Object.assign(globalThis, { fetch });
  const body = (index = 0) => JSON.parse(fetch.mock.calls[index][1].body);
  const rules = (index = 0) => body(index).config.labels[0].when;
  return { fetch, body, rules };
};

it('explains a label by what the mail is before saying who sent it, for a CRM contact too', async () => {
  const review = { ...getExampleReview(), previewId: 'fixture' };
  const first = review.mails[0];
  first.evidence.facts = { sender: 'contact' };
  first.why = { ...first.why, what: 'invoice' };
  const Inbox = () => (
    <MailSortingPreview
      review={review}
      controls={useMailSorting({ available: true })}
    />
  );
  render(<Inbox />);
  await userEvent.setup().click(button(/^(?!Change label).*Plan for March/));
  const article = screen.getByRole('article');
  expect(article).toHaveTextContent('this concerns a payment.');
  expect(article).not.toHaveTextContent('a contact in the CRM');
});

it.each(['prospect', 'contact', 'customer', 'correspondent'])(
  'explains a known %s without inventing a relationship',
  async (sender) => {
    const review = { ...getExampleReview(), previewId: 'fixture' };
    const first = review.mails[0];
    first.held = 'known';
    first.evidence.facts = { sender };
    review.labels[0].action = 'skipInbox';
    const Inbox = () => (
      <MailSortingPreview
        review={review}
        controls={useMailSorting({ available: true })}
      />
    );
    render(<Inbox />);
    await userEvent.setup().click(button(/^(?!Change label).*Plan for March/));
    const article = screen.getByRole('article');
    if (sender === 'prospect' || sender === 'contact') {
      expect(article).not.toHaveTextContent('a customer wrote to you.');
      expect(article).toHaveTextContent('a contact in the CRM');
    }
    if (sender === 'correspondent')
      expect(article).toHaveTextContent('You have written to this sender.');
    else expect(article).toHaveTextContent('The sender is in the CRM.');
  },
);
it('filters by label, explains a reply and offers to teach a correction once', async () => {
  const { user, review } = preview(false, true);
  await user.click(button(/^Notifications/));
  expect(screen.queryByText(/Plan for March/)).not.toBeInTheDocument();
  await user.click(button(/^Taskboard.*Order test devices/));
  expect(screen.getByText(/Someone may be asking/)).toBeVisible();
  await user.click(button(/^Change label for .*Order test devices/));
  await user.click(await customer());
  const labels = ['kunder'];
  const mails = review.mails.map((m, i) =>
    i < 4 ? { ...m, labels, skipsInbox: i > 0 } : m,
  );
  const { rules } = reply({ ...review, mails });
  await user.click(button('Always for mail from taskboard.example'));
  await shows(/1 labelled Customers · 1 leaving/);
  expect(button(/^Customers/)).toHaveTextContent('4');
  expect(rules()).toEqual([{ field: 'from', contains: '@taskboard.example' }]);
  expect(screen.queryByText(/Always for mail/)).not.toBeInTheDocument();
});

it('waits for permission to skip the inbox and shows the new matches while editing', async () => {
  const { user, review } = preview();
  await user.click(button('Edit Customers'));
  const leave = () => screen.getByRole('radio', { name: 'Leave the inbox' });
  expect(leave()).toHaveAttribute('aria-disabled', 'true');
  const { fetch } = reply({
    ...review,
    labels: review.labels.map((label) => ({ ...label, canSkipInbox: true })),
    mails: review.mails.map((mail) => ({ ...mail, labels: ['kunder'] })),
  });
  await user.click(button('Add a rule'));
  await user.type(screen.getByLabelText('Contains'), 'example');
  await shows(/Order test devices/);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(leave()).not.toHaveAttribute('aria-disabled', 'true');
});

it('keeps existing mail untouched unless the seller selects it and shows the leaving count', async () => {
  const { user } = preview();
  await user.click(button('Turn on sorting'));
  await shows(/Label inbox messages now \(13\)/);
  expect(screen.getByText('Existing mail stays as it is.')).toBeVisible();
  const inbox = screen.getByRole('checkbox', {
    name: /Label inbox messages now/,
  });
  expect(inbox).not.toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Sort new mail' })).toBeChecked();
  await user.click(inbox);
  expect(screen.getByText(/2 will leave the inbox/)).toBeVisible();
  expect(button('Turn on')).toBeEnabled();
});

it('applies a live correction in Gmail and keeps the project label second', async () => {
  const { user, review } = preview(true);
  const { fetch, body, rules } = reply({ available: true, automatic: true });
  await user.click(button(/^Taskboard.*Order test devices/));
  await user.click(button(/^Change label for .*Order test devices/));
  await user.click(await customer());
  await shows(/Applied Customers in Gmail/);
  expect(body()).toMatchObject({
    action: 'correct',
    labels: ['kunder', 'project'],
  });
  fetch.mockResolvedValueOnce(response(review));
  await user.click(button('Always for mail from test@HOTMAIL.se'));
  await shows(/New mail from test@HOTMAIL.se gets Customers/);
  expect(rules(1)).toEqual([{ field: 'from', contains: 'test@HOTMAIL.se' }]);
});

it('moves without opening, filters labels and advances to the next decision', async () => {
  const { user } = preview(false, false, true);
  await user.click(button(/^Needs a label/));
  await user.keyboard('jj');
  const next = button(/spring event/);
  expect(next).toHaveFocus();
  expect(screen.queryByRole('article')).toBeNull();
  await user.keyboard('k{Enter}');
  expect(screen.getByRole('article')).toBeVisible();
  await user.keyboard('{Escape}l');
  await user.type(await screen.findByRole('searchbox'), 'finan{Enter}');
  await waitFor(() => expect(next).toHaveFocus());
  expect(screen.getByText('Labelled Finance')).toBeVisible();
  await user.keyboard('l');
  await user.type(await screen.findByRole('searchbox'), '1');
  expect(await screen.findByText(/All caught up/)).toBeVisible();
  const sender = 'elin.sjo@fastmail.example';
  expect(button('Always for mail from ' + sender)).toBeVisible();
  await user.click(button('Undo'));
  expect(button(/spring event/)).toBeVisible();
  expect(button(/^Needs a label 1$/)).toBeVisible();
});

jest.mock('@/settings/components/layout/SettingsPageLayout', () => ({
  SettingsPageLayout: ({
    children,
    actionButton,
  }: React.PropsWithChildren<{ actionButton: React.ReactNode }>) => (
    <>
      {actionButton}
      {children}
    </>
  ),
}));
jest.mock('@/ui/utilities/state/jotai/hooks/useAtomStateValue', () => ({
  useAtomStateValue: () => ({
    userWorkspaceId: 'seller',
    data: { clientConfig: { isMailSortingConfigured: true } },
  }),
}));

const stream = () => {
  Object.assign(globalThis, { TextDecoderStream });
  let input: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      input = controller;
    },
  });
  const { labels, mails } = getExampleReview();
  const write = (...values: object[]) => {
    const bytes = new TextEncoder().encode(
      values.map((value) => JSON.stringify(value) + '\n').join(''),
    );
    input.enqueue(bytes.slice(0, 7));
    input.enqueue(bytes.slice(7));
  };
  return {
    response: { ok: true, body },
    start: () => write({ labels }, { total: mails.length }),
    rows: (from: number, to: number) =>
      write(...mails.slice(from, to).map((mail) => ({ mail }))),
    summary: () => write({ previewId: 'full', unasked: [], unread: 0 }),
    finish: (unread = 0) => {
      write({ previewId: 'full', unasked: [], unread });
      input.close();
    },
    fail: (broken: boolean) => {
      if (broken) input.error(new Error('interrupted'));
      else {
        write({ failed: true });
        input.close();
      }
    },
  };
};
const statusResponse = (account = 'seller', automatic = false) =>
  response({ account, available: true, automatic, canLabel: true });
const visit = async (account = 'seller', automatic = false) => {
  const read = stream();
  const fetch = jest
    .fn()
    .mockResolvedValueOnce(statusResponse(account, automatic))
    .mockResolvedValueOnce(read.response);
  Object.assign(globalThis, { fetch });
  const page = render(<SettingsMailSorting />, { reactStrictMode: true });
  expect(fetch).not.toHaveBeenCalled();
  await userEvent
    .setup()
    .click(await screen.findByRole('button', { name: 'Preview inbox' }));
  return { page, fetch, read };
};

it('reads mail once on request, keeps focus and the open mail until the last line, and aborts on unmount', async () => {
  const user = userEvent.setup();
  const { page, fetch, read } = await visit();
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  expect(
    page.container.querySelectorAll('[aria-busy=true] [aria-hidden=true]')
      .length,
  ).toBeGreaterThan(1);
  expect(screen.queryByText(/minute/)).toBeNull();
  page.rerender(<SettingsMailSorting />);
  read.start();
  read.rows(0, 2);
  await shows('Reading your mail · 2 of 15');
  expect(screen.queryByText('Turn on sorting')).toBeNull();
  const message = button(/^Taskboard.*Order test devices/);
  await user.keyboard('jj{Enter}');
  expect(message).toHaveFocus();
  const article = screen.getByRole('article');
  read.rows(2, 15);
  await shows('Reading your mail · 15 of 15');
  expect(article).toBeVisible();
  expect(message).toHaveFocus();
  expect(screen.queryByText('Turn on sorting')).toBeNull();
  read.finish();
  await shows('Turn on sorting');
  expect(article).toBeVisible();
  expect(message).toHaveFocus();
  expect(fetch.mock.calls.map(([, init]) => JSON.parse(init.body))).toEqual([
    { action: 'status' },
    { account: 'seller', automatic: false },
  ]);
  page.unmount();
  expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
});

it.each([true, false])(
  'keeps mail after an interrupted stream (broken %s) and retries once',
  async (broken) => {
    const user = userEvent.setup();
    const { fetch, read } = await visit();
    read.start();
    read.rows(0, 6);
    await shows('Reading your mail · 6 of 15');
    await user.click(button(/^Taskboard.*Order test devices/));
    const article = screen.getByRole('article');
    read.fail(broken);
    await shows(
      'Could not read the rest of your mail. Nothing changed in Gmail.',
    );
    expect(button(/^Inbox 6$/)).toBeVisible();
    const next = stream();
    fetch
      .mockResolvedValueOnce(statusResponse())
      .mockResolvedValueOnce(next.response);
    await user.click(button('Refresh'));
    expect(article).toBeVisible();
    next.start();
    next.rows(0, 1);
    await act(async () => new Promise(requestAnimationFrame));
    expect(article).toBeVisible();
    next.rows(1, 14);
    next.finish(1);
    await shows('1 mail could not be read and is not shown.');
    expect(button(/^Inbox 14$/)).toBeVisible();
    expect(article).toBeVisible();
    expect(calls(fetch)).toEqual(['status', 'preview', 'status', 'preview']);
  },
);

it.each([true, false])(
  'does not claim completion with an empty queue and missing mail (failed %s)',
  async (failed) => {
    const { read, fetch } = await visit();
    read.start();
    read.rows(0, 2);
    if (failed) read.fail(false);
    else read.finish(13);
    await shows(
      failed ? /Could not read the rest/ : /13 mails could not be read/,
    );
    await userEvent.setup().click(button(/^Needs a label/));
    await shows('No matching messages.');
    expect(screen.queryByText(/All caught up/)).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryAllByText('Turn on sorting')).toHaveLength(
      failed ? 0 : 1,
    );
    expect(screen.queryByText('Turn on')).toBeNull();
    const next = stream();
    fetch
      .mockResolvedValueOnce(statusResponse())
      .mockResolvedValueOnce(next.response);
    await userEvent.setup().click(button('Refresh'));
    expect(calls(fetch)).toEqual(['status', 'preview', 'status', 'preview']);
    expect(screen.queryByText('Turn on sorting')).toBeNull();
  },
);

it('offers one new preview if no messages arrived', async () => {
  const { fetch, read } = await visit();
  read.start();
  read.fail(false);
  await shows('Could not read your mail. Nothing changed in Gmail.');
  const next = stream();
  fetch
    .mockResolvedValueOnce(statusResponse())
    .mockResolvedValueOnce(next.response);
  await userEvent.setup().click(button('Refresh'));
  next.start();
  next.rows(0, 12);
  next.finish(3);
  await shows('3 mails could not be read and are not shown.');
  expect(calls(fetch)).toEqual(['status', 'preview', 'status', 'preview']);
});

it('cancels the current stream when leaving mid-read', async () => {
  const { page, fetch, read } = await visit();
  read.start();
  read.rows(0, 1);
  await shows('Reading your mail · 1 of 15');
  page.unmount();
  expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
  read.fail(true);
});

afterEach(() => {
  jest.restoreAllMocks();
  sessionStorage.clear();
});
const cached = 'mail-sorting.preview';
const complete = async (automatic = false) => {
  const view = await visit('seller', automatic);
  view.read.start();
  view.read.rows(0, 15);
  view.read.finish();
  await shows('Refresh');
  return view;
};
const calls = (fetch: jest.Mock) =>
  fetch.mock.calls.map(([, init]) => JSON.parse(init.body).action ?? 'preview');

it('uses one status and no preview on reload, ignores focus and makes one new read on Refresh', async () => {
  (await complete()).page.unmount();
  const now = Date.now();
  jest.spyOn(Date, 'now').mockReturnValue(now + 180_000);
  const { fetch, read } = await visit();
  await shows('Read 3 min ago');
  expect(button(/^Inbox 15$/)).toBeVisible();
  expect(button(/^Taskboard.*Order test devices/)).toBeVisible();
  window.dispatchEvent(new Event('focus'));
  document.dispatchEvent(new Event('visibilitychange'));
  expect(calls(fetch)).toEqual(['status']);
  fetch
    .mockReset()
    .mockResolvedValueOnce(statusResponse())
    .mockResolvedValueOnce(read.response);
  await userEvent.setup().click(button('Refresh'));
  read.start();
  read.rows(0, 2);
  await shows('Reading your mail · 2 of 15');
  expect(calls(fetch)).toEqual(['status', 'preview']);
  expect(sessionStorage.getItem(cached)).toBeNull();
});
it('discards a saved preview when the member loses access to sender facts', async () => {
  (await complete()).page.unmount();
  const saved = JSON.parse(sessionStorage.getItem(cached) ?? 'null');
  sessionStorage.setItem(
    cached,
    JSON.stringify({ ...saved, factsScope: 'previous' }),
  );
  const { fetch } = await visit();
  await waitFor(() => expect(calls(fetch)).toEqual(['status', 'preview']));
  expect(sessionStorage.getItem(cached)).toBeNull();
});
it.each(['expired', 'another account', 'malformed', 'sorting changed'])(
  'reads once when saved mail is %s',
  async (reason) => {
    (await complete()).page.unmount();
    if (reason === 'expired')
      jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 600_000);
    if (reason === 'malformed') sessionStorage.setItem(cached, '{');
    const { fetch } = await visit(
      reason === 'another account' ? 'other' : 'seller',
      reason === 'sorting changed',
    );
    await waitFor(() => expect(calls(fetch)).toEqual(['status', 'preview']));
    expect(sessionStorage.getItem(cached)).toBeNull();
  },
);
it.each([
  { mails: [null] },
  { mails: [{ ...getExampleReview().mails[0], evidence: { mail: null } }] },
  {
    mails: [
      { ...getExampleReview().mails[0], evidence: { mail: { id: 'another' } } },
    ],
  },
  { mails: [{ ...getExampleReview().mails[0], why: { by: null } }] },
  { mails: [{ ...getExampleReview().mails[0], evidence: null }] },
  { labels: [null] },
  { config: { labels: [{ ...getExampleReview().labels[0], when: [null] }] } },
  { unasked: [null] },
])('drops damaged session data before rendering %#', async (damage) => {
  (await complete()).page.unmount();
  const saved = JSON.parse(sessionStorage.getItem(cached) ?? 'null');
  if ('mails' in damage && damage.mails) saved.total = damage.mails.length;
  sessionStorage.setItem(cached, JSON.stringify({ ...saved, ...damage }));
  const { fetch } = await visit();
  await waitFor(() => expect(calls(fetch)).toEqual(['status', 'preview']));
  expect(sessionStorage.getItem(cached)).toBeNull();
});
it('keeps corrections through reload without another read', async () => {
  const user = userEvent.setup();
  const { page, fetch } = await complete();
  await user.click(button(/^Change label for .*Order test devices/));
  await user.click(await customer());
  await shows('Labelled Customers');
  const before = button(/^Customers/).textContent;
  page.unmount();
  expect(calls(fetch)).toEqual(['status', 'preview']);
  const next = await visit();
  await shows('Refresh');
  expect(button(/^Customers/)).toHaveTextContent(before ?? '');
  await user.click(button(/^Customers/));
  expect(button(/^Taskboard.*Order test devices/)).toBeVisible();
  expect(calls(next.fetch)).toEqual(['status']);
});
it.each([false, true])(
  'does not keep a read with omitted mail or an interrupted stream (failed %s)',
  async (failed) => {
    const { read, page } = await visit();
    read.start();
    read.rows(0, 12);
    if (failed) read.fail(false);
    else read.finish(3);
    await shows(
      failed ? /Could not read the rest/ : /3 mails could not be read/,
    );
    page.unmount();
    expect(sessionStorage.getItem(cached)).toBeNull();
    const { fetch } = await visit();
    await waitFor(() => expect(calls(fetch)).toEqual(['status', 'preview']));
  },
);
it.each(['getItem', 'setItem', 'removeItem'] as const)(
  'still shows a complete preview if storage throws on %s',
  async (method) => {
    jest.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error('unavailable');
    });
    const { fetch } = await complete();
    expect(button(/^Inbox 15$/)).toBeVisible();
    expect(calls(fetch)).toEqual(['status', 'preview']);
  },
);
it('forgets a rejected preview without an automatic retry', async () => {
  const { fetch } = await complete(true);
  fetch
    .mockResolvedValueOnce({ ok: false, status: 409 })
    .mockResolvedValueOnce(
      response({ account: 'seller', available: true, automatic: true }),
    );
  const user = userEvent.setup();
  await user.click(button(/^Change label for .*Order test devices/));
  await user.click(await customer());
  await shows(/Could not complete the request/);
  expect(sessionStorage.getItem(cached)).toBeNull();
  expect(calls(fetch)).toEqual(['status', 'preview', 'correct', 'status']);
});
it.each([
  [400, 'seller'],
  [409, 'seller'],
  [409, 'other'],
  [503, 'other'],
] as const)(
  'discards the open list after start fails with %s and status names %s',
  async (status, account) => {
    const { fetch, page } = await complete();
    fetch
      .mockResolvedValueOnce({ ok: false, status })
      .mockResolvedValueOnce(
        response({ account, available: true, automatic: false }),
      );
    const user = userEvent.setup();
    await user.click(button('Turn on sorting'));
    await user.click(
      screen.getByRole('checkbox', { name: /Label inbox messages now/ }),
    );
    await user.click(button('Turn on'));
    await shows(/Could not complete the request/);
    expect(screen.queryByText(/Order test devices/)).toBeNull();
    expect(screen.queryByRole('button', { name: /Change label/ })).toBeNull();
    expect(
      button(account === 'other' ? 'Refresh history' : 'Refresh'),
    ).toBeVisible();
    expect(sessionStorage.getItem(cached)).toBeNull();
    expect(calls(fetch)).toEqual(['status', 'preview', 'start', 'status']);
    page.unmount();
    const next = await visit();
    await waitFor(() =>
      expect(calls(next.fetch)).toEqual(['status', 'preview']),
    );
  },
);
it('discards the open list when a decision is refused', async () => {
  const { fetch } = await complete();
  fetch.mockResolvedValueOnce({ ok: false, status: 409 });
  const user = userEvent.setup();
  await user.click(button('Edit Customers'));
  await user.type(screen.getByLabelText('Label name'), '2');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(screen.queryByText(/Order test devices/)).toBeNull();
  expect(button('Refresh')).toBeVisible();
  expect(sessionStorage.getItem(cached)).toBeNull();
  expect(calls(fetch)).toEqual(['status', 'preview', 'decide']);
});
it.each([false, true])(
  'reloads the account and sorting state before Refresh after a rejected edit (automatic %s)',
  async (automatic) => {
    const { fetch } = await complete();
    const next = stream();
    fetch
      .mockResolvedValueOnce({ ok: false, status: 409 })
      .mockResolvedValueOnce(statusResponse('other', automatic))
      .mockResolvedValueOnce(next.response);
    const user = userEvent.setup();
    await user.click(button('Edit Customers'));
    await user.type(screen.getByLabelText('Label name'), '2');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(JSON.parse(fetch.mock.calls[2][1].body).account).toBe('seller');
    await user.click(button('Refresh'));
    await shows('Preview inbox');
    expect(calls(fetch)).toEqual(['status', 'preview', 'decide', 'status']);
    await user.click(button('Preview inbox'));
    next.start();
    next.rows(0, 15);
    next.finish();
    await shows('Read just now');
    expect(calls(fetch)).toEqual([
      'status',
      'preview',
      'decide',
      'status',
      'preview',
    ]);
    expect(JSON.parse(fetch.mock.calls[4][1].body)).toEqual({
      account: 'other',
      automatic,
    });
    expect(button('other')).toBeVisible();
    expect(screen.queryByText('seller')).toBeNull();
    if (automatic) expect(screen.queryByText('Turn on sorting')).toBeNull();
    else {
      await user.click(button('Turn on sorting'));
      expect(screen.getByRole('dialog')).toHaveTextContent('other');
    }
  },
);
it('clears partial rows when Refresh finds another account', async () => {
  const { read, fetch } = await visit();
  read.start();
  read.rows(0, 2);
  read.fail(false);
  await shows(/Could not read the rest/);
  fetch.mockResolvedValueOnce(statusResponse('other'));
  await userEvent.setup().click(button('Refresh'));
  expect(button('other')).toBeVisible();
  expect(screen.queryByText(/Order test devices/)).toBeNull();
  expect(calls(fetch)).toEqual(['status', 'preview', 'status']);
});
it('turns on new mail by default without sending the old messages', async () => {
  const { fetch } = await complete();
  fetch.mockResolvedValueOnce(
    response({ account: 'seller', available: true, automatic: true }),
  );
  const user = userEvent.setup();
  await user.click(button('Turn on sorting'));
  await user.click(button('Turn on'));
  await shows(/Sorting new mail every five minutes/);
  expect(sessionStorage.getItem(cached)).toBeNull();
  expect(calls(fetch)).toEqual(['status', 'preview', 'incoming']);
  const body = JSON.parse(fetch.mock.calls[2][1].body);
  expect(body.config.labels.length).toBeGreaterThan(0);
  expect(body).not.toHaveProperty('mails');
  expect(button('Refresh history')).toBeVisible();
});

it('can start with labels only after an unreadable inbox, without another read', async () => {
  const { fetch, read } = await visit();
  read.fail(false);
  await shows('Could not read your mail. Nothing changed in Gmail.');
  fetch.mockResolvedValueOnce(statusResponse('seller', true));
  const user = userEvent.setup();
  await user.click(button('Sort new mail'));
  expect(screen.getByRole('dialog')).toHaveTextContent(
    'Existing mail stays as it is.',
  );
  expect(screen.queryByText(/Label inbox messages now/)).toBeNull();
  await user.click(button('Turn on'));
  await shows(/You can close Scope/);
  expect(calls(fetch)).toEqual(['status', 'preview', 'incoming']);
  const body = JSON.parse(fetch.mock.calls[2][1].body);
  expect(body.account).toBe('seller');
  expect(body.config.labels).toHaveLength(8);
  expect(
    body.config.labels.every((l: { action: string }) => l.action === 'label'),
  ).toBe(true);
});

it('re-decides saved settings from evidence and keeps the new list without another read', async () => {
  const user = userEvent.setup();
  const { page, fetch } = await complete(true);
  const review = getExampleReview();
  const changed = {
    ...review,
    mails: review.mails.map((m) => ({ ...m, labels: ['kunder'] })),
  };
  fetch
    .mockResolvedValueOnce(response(changed))
    .mockResolvedValueOnce(response(changed))
    .mockResolvedValueOnce(
      response({ account: 'seller', available: true, automatic: true }),
    );
  await user.click(button('Edit Customers'));
  await user.type(screen.getByLabelText('Label name'), ' 2');
  await waitFor(() => expect(button('Done')).toBeEnabled());
  await user.click(button('Done'));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(calls(fetch)).toEqual([
    'status',
    'preview',
    'decide',
    'decide',
    'save',
  ]);
  expect(JSON.parse(fetch.mock.calls[2][1].body).mails).toEqual(
    review.mails.map((m) => m.evidence),
  );
  page.unmount();
  const next = await visit('seller', true);
  await shows('Refresh');
  expect(button(/^Customers 2 15$/)).toBeVisible();
  expect(calls(next.fetch)).toEqual(['status']);
});
it.each(['Pause sorting', 'Disconnect Gmail'])(
  'forgets saved mail on %s and does not re-read',
  async (action) => {
    const user = userEvent.setup();
    const { fetch } = await complete(true);
    const disconnect = action === 'Disconnect Gmail';
    fetch.mockResolvedValueOnce(
      response({ available: true, account: disconnect ? undefined : 'seller' }),
    );
    await user.click(button('seller'));
    await user.click(await screen.findByText(action));
    await user.click(button(action));
    await shows(disconnect ? 'Connect Gmail' : 'Sorting history');
    await waitFor(() => expect(sessionStorage.getItem(cached)).toBeNull());
    expect(calls(fetch)).toEqual([
      'status',
      'preview',
      disconnect ? 'disconnect' : 'stop',
    ]);
  },
);

it('never enables sorting if the stream fails after a tentative preview id', async () => {
  const { read } = await visit();
  read.start();
  read.rows(0, 15);
  read.summary();
  await shows('Reading your mail · 15 of 15');
  expect(screen.queryByText('Turn on sorting')).toBeNull();
  read.fail(false);
  await shows(/Could not read the rest/);
  expect(screen.queryByText('Turn on sorting')).toBeNull();
  expect(button('Refresh')).toBeVisible();
  expect(sessionStorage.getItem(cached)).toBeNull();
});

it('opens and searches the private sorting history without reading Gmail', async () => {
  const account = 'seller@example.test';
  const user = userEvent.setup();
  const entry = {
    sender: 'Eden <eden@example.test>',
    subject: 'New brief',
    threadId: 'aa',
    labels: ['Customers', 'Juniper'],
    at: new Date().toISOString(),
    id: '84',
    archived: false,
    undone: null,
    source: 'incoming',
  };
  const earlier = {
    ...entry,
    id: '83',
    subject: 'Friday update',
    archived: true,
    undone: true,
  };
  const { fetch, body } = reply({
    available: true,
    account,
    automatic: true,
    history: { entries: [entry], more: true },
  });
  const page = render(<SettingsMailSorting />, { reactStrictMode: true });
  await shows('New brief');
  expect(screen.getByText('Customers · Juniper')).toBeVisible();
  expect(screen.getByText('Inbox')).toBeVisible();
  await user.click(button(/New brief/));
  expect(screen.getByRole('link', { name: 'Open in Gmail' })).toHaveAttribute(
    'href',
    'https://mail.google.com/mail/u/?authuser=seller%40example.test#all/aa',
  );
  await user.type(screen.getByRole('searchbox'), 'friday');
  expect(screen.queryByText('New brief')).toBeNull();
  expect(calls(fetch)).toEqual(['status']);
  fetch.mockResolvedValueOnce(response({ entries: [earlier], more: false }));
  await user.click(button('Show earlier activity'));
  await shows('Friday update');
  expect(screen.getByText('Undone')).toBeVisible();
  expect(body(1)).toEqual({ action: 'history', account, before: '84' });
  expect(sessionStorage.getItem(cached)).toBeNull();
  page.unmount();
  fetch.mockResolvedValueOnce(statusResponse());
  render(<SettingsMailSorting />);
  await shows('No mail sorted yet');
  expect(calls(fetch)).toEqual(['status', 'history', 'status']);
});

it('sets a rule, starts incoming mail and checks history without opening the inbox', async () => {
  const account = 'seller@example.test';
  const user = userEvent.setup();
  const status = {
    available: true,
    account,
    automatic: false,
    canLabel: true,
    connectionId: 'fixture',
  };
  const { fetch, body } = reply(status);
  render(<SettingsMailSorting />);
  await user.click(
    await screen.findByRole('button', { name: 'Labels and rules' }),
  );
  await user.click(button(/^Customers/));
  await user.click(button('Add a rule'));
  await user.type(screen.getByLabelText('Contains'), '@juniper.test');
  expect(calls(fetch)).toEqual(['status']);
  fetch.mockImplementationOnce(async (_, init) =>
    response({ ...status, config: JSON.parse(init.body).config }),
  );
  await user.click(button('Done'));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await user.click(button('Sorting history'));
  await user.click(button('Sort new mail'));
  expect(screen.queryByText(/Label inbox messages now/)).toBeNull();
  fetch.mockResolvedValueOnce(
    response({ ...status, automatic: true, config: body(1).config }),
  );
  await user.click(button('Turn on'));
  await shows(/You can close Scope/);
  expect(body(2)).toMatchObject({
    account,
    connectionId: 'fixture',
    config: body(1).config,
  });
  expect(body(2).config.labels[0].when).toEqual([
    { field: 'from', contains: '@juniper.test' },
  ]);
  fetch.mockResolvedValueOnce(
    response({ ...status, automatic: true, checkedAt: Date.now() }),
  );
  await user.click(button('Refresh history'));
  await shows(/Last checked/);
  expect(calls(fetch)).toEqual(['status', 'save', 'incoming', 'status']);
});

it('keeps edits made in a paused preview when starting from history', async () => {
  const { fetch } = await complete();
  const user = userEvent.setup();
  const review = getExampleReview();
  const state = {
    account: 'seller',
    available: true,
    canLabel: true,
    automatic: false,
    revision: 'updated',
  };
  const saved = {
    ...state,
    config: {
      labels: review.labels.map((label) =>
        label.key === 'kunder' ? { ...label, name: 'Clients' } : label,
      ),
    },
  };
  fetch
    .mockResolvedValueOnce(response(review))
    .mockResolvedValueOnce(response(review))
    .mockResolvedValueOnce(response(saved))
    .mockResolvedValueOnce(response(saved))
    .mockResolvedValueOnce(response({ ...saved, automatic: true }));
  await user.click(button('Edit Customers'));
  const name = screen.getByLabelText('Label name');
  await user.clear(name);
  await user.type(name, 'Clients');
  await waitFor(() => expect(button('Done')).toBeEnabled());
  await user.click(button('Done'));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await user.click(button('Back to sorting history'));
  await user.click(button('Sort new mail'));
  await user.click(button('Turn on'));
  await shows(/You can close Scope/);
  expect(calls(fetch)).toEqual([
    'status',
    'preview',
    'decide',
    'decide',
    'save',
    'status',
    'incoming',
  ]);
  const sent = JSON.parse(fetch.mock.calls[6][1].body);
  expect(sent.revision).toBe('updated');
  expect(sent.config.labels[0].name).toBe('Clients');
  expect(JSON.parse(fetch.mock.calls[4][1].body).config.labels[0].name).toBe(
    'Clients',
  );
});

it('stays on history when setup is refused after switching accounts', async () => {
  const user = userEvent.setup();
  const { fetch } = reply({
    account: 'first',
    available: true,
    automatic: false,
    canLabel: true,
  });
  render(<SettingsMailSorting />);
  await user.click(
    await screen.findByRole('button', { name: 'Sort new mail' }),
  );
  let finish!: () => void;
  const delayed = new Promise((resolve) => {
    finish = () => resolve(statusResponse('second'));
  });
  fetch
    .mockResolvedValueOnce({ ok: false, status: 409 })
    .mockReturnValueOnce(delayed)
    .mockResolvedValueOnce(statusResponse('second'));
  await user.click(button('Turn on'));
  await waitFor(() =>
    expect(calls(fetch)).toEqual(['status', 'incoming', 'status']),
  );
  expect(screen.queryByRole('button', { name: 'Refresh' })).toBeNull();
  await user.click(button('Refresh history'));
  expect(calls(fetch)).toEqual(['status', 'incoming', 'status']);
  finish();
  await shows(/Could not complete the request/);
  await user.click(button('Refresh history'));
  expect(button('second')).toBeVisible();
  expect(calls(fetch)).toEqual(['status', 'incoming', 'status', 'status']);
});
