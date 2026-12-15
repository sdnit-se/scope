import { i18n } from '@lingui/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SOURCE_LOCALE } from 'twenty-shared/translations';

import { exampleReview } from '@/settings/mail-sorting/exampleReview';
import { MailSortingPreview } from '@/settings/mail-sorting/MailSortingPreview';
import { messages } from '~/locales/generated/en';

it('only previews archiving eligible messages and honours a correction', async () => {
  i18n.load(SOURCE_LOCALE, messages);
  i18n.activate(SOURCE_LOCALE);
  const user = userEvent.setup();
  render(<MailSortingPreview review={exampleReview} source="Example" />);

  const archive = screen.getByRole('button', { name: /would be archived/ });
  expect(archive).toHaveTextContent('0 would be archived');

  await user.click(screen.getByRole('button', { name: 'Customise labels' }));
  await user.selectOptions(screen.getByLabelText('Aviseringar'), 'archive');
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
