import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getExampleReview } from '@/settings/mail-sorting/getExampleReview';
import { MailSortingPreview } from '@/settings/mail-sorting/MailSortingPreview';
import { useMailSorting } from '@/settings/mail-sorting/useMailSorting';

const preview = (automatic = false, sorted = false) => {
  const review = { ...getExampleReview(), previewId: 'fixture' };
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
const reply = (review: object) => {
  const fetch = jest
    .fn()
    .mockResolvedValue({ ok: true, json: async () => review });
  Object.assign(globalThis, { fetch });
  return fetch;
};

it('filters by label, explains a reply and offers to teach a correction once', async () => {
  const { user, review } = preview(false, true);
  await user.click(button(/^Notifications/));
  expect(screen.queryByText(/Plan for March/)).not.toBeInTheDocument();
  await user.click(button(/Order test devices/));
  expect(screen.getByText(/Someone may be asking/)).toBeVisible();
  await user.click(button('Change label'));
  await user.click(await screen.findByRole('menuitem', { name: 'Customers' }));
  const labels = ['kunder'];
  const mails = review.mails.map((m, i) =>
    i < 4 ? { ...m, labels, skipsInbox: i > 0 } : m,
  );
  const fetch = reply({ ...review, mails });
  await user.click(button('Always for mail from taskboard.example'));
  expect(
    await screen.findByText(/1 labelled Customers · 1 leaving/),
  ).toBeVisible();
  expect(button(/^Customers/)).toHaveTextContent('4');
  expect(JSON.parse(fetch.mock.calls[0][1].body).config.labels[0].when).toEqual(
    [{ field: 'from', contains: '@taskboard.example' }],
  );
  expect(screen.queryByText(/Always for mail/)).not.toBeInTheDocument();
});

it('waits for permission to skip the inbox and shows the new matches while editing', async () => {
  const { user, review } = preview();
  await user.click(button('Edit Customers'));
  const leave = () => screen.getByRole('radio', { name: 'Leave the inbox' });
  expect(leave()).toHaveAttribute('aria-disabled', 'true');
  const fetch = reply({
    ...review,
    labels: review.labels.map((label) => ({ ...label, canSkipInbox: true })),
    mails: review.mails.map((mail) => ({ ...mail, labels: ['kunder'] })),
  });
  await user.click(button('Add a rule'));
  await user.type(screen.getByLabelText('Contains'), 'example');
  expect(await screen.findByText(/Order test devices/)).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(leave()).not.toHaveAttribute('aria-disabled', 'true');
});

it('confirms the inbox and leaving counts before applying', async () => {
  const { user } = preview();
  await user.click(button('Turn on sorting'));
  expect(
    await screen.findByText(/Label inbox messages now \(13\)/),
  ).toBeVisible();
  expect(screen.getByText(/2 will leave the inbox/)).toBeVisible();
  expect(button('Turn on')).toBeEnabled();
});

it('applies a live correction in Gmail and keeps the project label second', async () => {
  const { user, review } = preview(true);
  const fetch = reply({ available: true, automatic: true });
  await user.click(button(/Order test devices/));
  await user.click(button('Change label'));
  await user.click(await screen.findByRole('menuitem', { name: 'Customers' }));
  expect(await screen.findByText(/Applied Customers in Gmail/)).toBeVisible();
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
    action: 'correct',
    labels: ['kunder', 'project'],
  });
  fetch.mockResolvedValueOnce({ ok: true, json: async () => review });
  await user.click(button('Always for mail from taskboard.example'));
  expect(
    await screen.findByText(/New mail from taskboard.example gets Customers/),
  ).toBeVisible();
});
