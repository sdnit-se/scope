import { TextDecoderStream } from 'node:stream/web';
import { SettingsMailSorting } from '~/pages/settings/accounts/SettingsMailSorting';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getExampleReview } from '@/settings/mail-sorting/getExampleReview';
import { MailSortingPreview } from '@/settings/mail-sorting/MailSortingPreview';
import { useMailSorting } from '@/settings/mail-sorting/useMailSorting';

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

it('confirms the inbox and leaving counts before applying', async () => {
  const { user } = preview();
  await user.click(button('Turn on sorting'));
  await shows(/Label inbox messages now \(13\)/);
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
  SettingsPageLayout: ({ children }: React.PropsWithChildren) => children,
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
const visit = () => {
  const read = stream();
  const fetch = jest
    .fn()
    .mockResolvedValueOnce(response({ account: 'seller', available: true }))
    .mockResolvedValueOnce(read.response);
  Object.assign(globalThis, { fetch });
  const page = render(<SettingsMailSorting />, { reactStrictMode: true });
  expect(fetch).not.toHaveBeenCalled();
  return { page, fetch, read };
};

it('reads status and mail once per visit, keeps focus and the open mail until the last line, and aborts on unmount', async () => {
  const user = userEvent.setup();
  const { page, fetch, read } = visit();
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
    {},
  ]);
  page.unmount();
  expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
});

it.each([true, false])(
  'keeps mail after an interrupted stream (broken %s) and retries once',
  async (broken) => {
    const user = userEvent.setup();
    const { fetch, read } = visit();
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
    fetch.mockResolvedValueOnce(next.response);
    await user.click(button('Try again'));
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
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({});
  },
);

it.each([true, false])(
  'does not claim completion with an empty queue and missing mail (failed %s)',
  async (failed) => {
    const { read } = visit();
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
  },
);

it('offers one new preview if no messages arrived', async () => {
  const { fetch, read } = visit();
  read.start();
  read.fail(false);
  await shows('Could not read your mail. Nothing changed in Gmail.');
  const next = stream();
  fetch.mockResolvedValueOnce(next.response);
  await userEvent.setup().click(button('Try again'));
  next.start();
  next.rows(0, 12);
  next.finish(3);
  await shows('3 mails could not be read and are not shown.');
  expect(fetch).toHaveBeenCalledTimes(3);
});

it('cancels the current stream when leaving mid-read', async () => {
  const { page, fetch, read } = visit();
  read.start();
  read.rows(0, 1);
  await shows('Reading your mail · 1 of 15');
  page.unmount();
  expect(fetch.mock.calls[1][1].signal.aborted).toBe(true);
  read.fail(true);
});
