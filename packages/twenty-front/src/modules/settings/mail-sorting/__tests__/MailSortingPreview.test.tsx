import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getExampleReview } from '@/settings/mail-sorting/getExampleReview';
import { MailSortingPreview } from '@/settings/mail-sorting/MailSortingPreview';
import {
  useMailSorting,
  type Review,
} from '@/settings/mail-sorting/useMailSorting';

const preview = (automatic = false) => {
  const review: Review = { ...getExampleReview(), previewId: 'fixture' };

  review.labels[5].action = 'skipInbox';
  review.mails[0].evidence = { id: 'one' };
  const Inbox = () => {
    const controls = useMailSorting({
      available: true,
      canLabel: true,
      automatic,
    });
    return <MailSortingPreview review={review} controls={controls} />;
  };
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
  const { user, review } = preview();
  await user.click(button(/^Notifications/));
  expect(screen.queryByText(/Plan for March/)).not.toBeInTheDocument();
  await user.click(button(/Order test devices/));
  expect(screen.getByText(/Someone may be asking/)).toBeVisible();
  await user.click(button('Change label'));
  await user.click(await screen.findByRole('menuitem', { name: 'Customers' }));
  const fetch = reply({
    ...review,
    mails: review.mails.map((mail) => ({ ...mail, labels: ['kunder'] })),
  });
  await user.click(button('Always for mail from taskboard.example'));
  await waitFor(() => expect(button(/^Customers/)).toHaveTextContent('15'));
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
    action: 'decide',
    config: {
      labels: expect.arrayContaining([
        expect.objectContaining({
          key: 'kunder',
          when: [{ field: 'from', contains: '@taskboard.example' }],
        }),
      ]),
    },
  });
  expect(screen.queryByText(/Always for mail/)).not.toBeInTheDocument();
});

it('waits for permission to skip the inbox and shows the new matches while editing', async () => {
  const { user, review } = preview();
  await user.click(button('Edit Customers'));
  expect(
    screen.getByRole('radio', { name: 'Leave the inbox' }),
  ).toHaveAttribute('aria-disabled', 'true');
  const fetch = reply({
    ...review,
    labels: review.labels.map((label) => ({ ...label, canSkipInbox: true })),
    mails: review.mails.map((mail) => ({ ...mail, labels: ['kunder'] })),
  });
  await user.click(button('Add a rule'));
  await user.type(screen.getByLabelText('Contains'), 'example');
  expect(await screen.findByText(/Order test devices/)).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(
    screen.getByRole('radio', { name: 'Leave the inbox' }),
  ).not.toHaveAttribute('aria-disabled', 'true');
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
  const { user } = preview(true);
  const fetch = reply({ available: true, automatic: true });
  await user.click(button(/Order test devices/));
  await user.click(button('Change label'));
  await user.click(await screen.findByRole('menuitem', { name: 'Customers' }));
  expect(await screen.findByText(/Applied Customers in Gmail/)).toBeVisible();
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
    action: 'correct',
    labels: ['kunder', 'project'],
  });
});
