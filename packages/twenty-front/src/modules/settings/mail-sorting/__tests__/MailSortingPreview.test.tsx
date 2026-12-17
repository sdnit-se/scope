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

it('starts one status and one two-stage preview per mount despite rerenders', async () => {
  let reply: (data: object) => void;
  const fetch = jest.fn(async (_url: string, _init: RequestInit) => {
    const data = await new Promise<object>((resolve) => {
      reply = resolve;
    });
    return response(data);
  });
  Object.assign(globalThis, { fetch });
  for (let i = 0; i < 2; i++) {
    const page = render(<SettingsMailSorting />, { reactStrictMode: true });
    const review = getExampleReview();
    const full = { ...review, previewId: 'full' };
    const responses = [{ account: 'seller' }, review, full];
    for (const [index, data] of responses.entries()) {
      await waitFor(() => expect(fetch).toHaveBeenCalledTimes(index + 1));
      page.rerender(<SettingsMailSorting />);
      if (i === 0 || data !== full) await act(async () => reply(data));
    }
    const bodies = fetch.mock.calls.map(([, init]) =>
      JSON.parse(String(init.body)),
    );
    expect(bodies).toEqual([{ action: 'status' }, { limit: 8 }, {}]);
    page.unmount();
    expect(fetch.mock.calls[2][1].signal?.aborted).toBe(true);
    fetch.mockClear();
  }
});

const readMail = (
  sampleOk: boolean,
  fullOk: boolean,
  unread = 0,
  read = 15,
) => {
  const review = getExampleReview();
  const mails = review.mails.slice(0, read);
  const full = { ...review, mails, previewId: 'full', unread };
  const sample = { ...review, mails: review.mails.slice(0, 8) };
  const { fetch, body } = reply(full);
  const failed = { ok: false };
  fetch
    .mockResolvedValueOnce(response({ account: 'seller', available: true }))
    .mockResolvedValueOnce(sampleOk ? response(sample) : failed)
    .mockResolvedValueOnce(fullOk ? response(full) : failed);
  render(<SettingsMailSorting />);
  return { fetch, body, full };
};

it('keeps eight messages and the open message while retrying just the full read', async () => {
  const user = userEvent.setup();
  const { fetch, body, full } = readMail(true, false);
  await shows(
    'Could not read the rest of your mail. Nothing changed in Gmail.',
  );
  expect(button(/^Inbox 8$/)).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(3);
  expect([body(0), body(1), body(2)]).toEqual([
    { action: 'status' },
    { limit: 8 },
    {},
  ]);
  await user.click(button(/^Taskboard.*Order test devices/));
  const article = screen.getByRole('article');
  let finish: (data: object) => void;
  fetch.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  await user.click(button('Try again'));
  await shows(/Reading more mail/);
  expect(button(/^Inbox 8$/)).toBeVisible();
  expect(article).toBeVisible();
  await act(async () => finish(response(full)));
  expect(button(/^Inbox 15$/)).toBeVisible();
  expect(article).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(4);
  expect(body(3)).toEqual({});
});

it.each([
  [false, 'Could not read the rest of your mail. Nothing changed in Gmail.'],
  [true, '3 mails could not be read and are not shown.'],
])(
  'does not say the person is done while mail is missing from the list',
  async (fullOk, told) => {
    const user = userEvent.setup();
    readMail(true, fullOk, 3, 8);
    await shows(told);
    await user.click(button(/^Needs a label/));
    await shows('No matching messages.');
    expect(screen.queryByText(/All caught up/)).toBeNull();
  },
);

it.each([1, 3])(
  'shows %i omitted after the sample fails and the full read succeeds',
  async (unread) => {
    const { fetch } = readMail(false, true, unread);
    await shows(
      unread === 1
        ? '1 mail could not be read and is not shown.'
        : '3 mails could not be read and are not shown.',
    );
    expect(button(/^Inbox 15$/)).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(3);
  },
);

it('offers a fresh preview when neither read succeeded', async () => {
  const { fetch, body } = readMail(false, false);
  await shows('Could not read your mail. Nothing changed in Gmail.');
  expect(fetch).toHaveBeenCalledTimes(3);
  await userEvent.setup().click(button('Try again'));
  expect(
    await screen.findByRole('button', { name: /^Inbox 15$/ }),
  ).toBeVisible();
  expect(body(3)).toEqual({ limit: 8 });
});
