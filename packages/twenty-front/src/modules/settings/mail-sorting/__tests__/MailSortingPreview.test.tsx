import { i18n } from '@lingui/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SOURCE_LOCALE } from 'twenty-shared/translations';

import { getExampleReview } from '@/settings/mail-sorting/getExampleReview';
import { MailSortingPreview } from '@/settings/mail-sorting/MailSortingPreview';
import { messages } from '~/locales/generated/en';

it('only previews archiving eligible messages and honours a correction', async () => {
  i18n.load(SOURCE_LOCALE, messages);
  i18n.activate(SOURCE_LOCALE);
  const user = userEvent.setup();
  render(<MailSortingPreview review={getExampleReview()} source="Example" />);

  const archive = screen.getByRole('button', { name: /would be archived/ });
  expect(archive).toHaveTextContent('0 would be archived');

  await user.click(screen.getByRole('button', { name: 'Customise labels' }));
  await user.selectOptions(screen.getByLabelText('Notifications'), 'archive');
  await user.click(archive);

  expect(screen.queryByText('projekt@example.se')).not.toBeInTheDocument();
  expect(screen.queryByText('konto@example.se')).not.toBeInTheDocument();
  await user.click(
    screen.getByText('aktiviteter@example.se', { selector: 'strong' }),
  );
  await user.selectOptions(
    screen.getByLabelText('Try a different label'),
    'kunder',
  );
  expect(archive).toHaveTextContent('0 would be archived');
});

it('starts with the reviewed inbox labels and keeps new mail opt-in', async () => {
  i18n.load(SOURCE_LOCALE, messages);
  i18n.activate(SOURCE_LOCALE);
  const review = getExampleReview();
  review.mails[0].inInbox = false;
  const onStart = jest.fn();
  const user = userEvent.setup();

  render(
    <MailSortingPreview
      review={review}
      source="seller@example.test"
      sorting={{ canLabel: false, onStart }}
    />,
  );
  await user.click(screen.getByRole('button', { name: 'Customise labels' }));
  await user.selectOptions(screen.getByLabelText('Notifications'), 'off');
  expect(screen.queryByText(/Label and archive/)).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Start sorting' }));
  expect(
    screen.getByLabelText('Automatically label new inbox mail'),
  ).not.toBeChecked();
  expect(onStart).not.toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: 'Continue to Google' }));

  expect(onStart).toHaveBeenCalledWith({
    names: Object.fromEntries(
      review.labels
        .filter((label) => label.key !== 'aviseringar')
        .map((label) => [label.key, label.name]),
    ),
    choices: review.mails
      .filter(
        (mail) =>
          mail.inInbox && mail.label !== null && mail.label !== 'aviseringar',
      )
      .map(({ id, label }) => ({ id, label })),
    future: false,
  });
});
