import { t } from '@lingui/core/macro';

import { type MailReview } from './MailSortingPreview';

export const getExampleReview = (): MailReview => {
  const examples: Array<
    [string, string, string | null, MailReview['mails'][number]['held']?]
  > = [
    ['elin@example.se', t`Can we go over the quote on Thursday?`, 'kunder'],
    [
      'utskick@example.se',
      t`Five articles for consultants this week`,
      'nyhetsbrev',
    ],
    ['projekt@example.se', t`Re: Proposed timeline`, 'aviseringar', 'reply'],
    ['inkop@example.se', t`Project manager needed in Gothenburg`, 'uppdrag'],
    ['konto@example.se', t`Confirm your new sign-in`, 'aviseringar', 'now'],
    ['kalender@example.se', t`Invitation to Friday’s check-in`, 'moten'],
    ['aktiviteter@example.se', t`Your weekly activity summary`, 'aviseringar'],
    ['malin@example.se', t`Do you have time next week?`, null],
    ['sara@example.se', t`My profile for the April assignment`, 'kandidater'],
    ['faktura@example.se', t`Receipt for your train journey`, 'ekonomi'],
    ['erbjudanden@example.se', t`Could I show you our new tool?`, 'saljmail'],
  ];

  return {
    labels: [
      {
        key: 'kunder',
        name: t`Customers`,
        description: t`Messages written to you by a customer or prospect, whatever the topic.`,
        canArchive: false,
      },
      {
        key: 'uppdrag',
        name: t`Assignments`,
        description: t`Requests for consultants and updates from brokers, job portals and procurement teams.`,
        canArchive: false,
      },
      {
        key: 'kandidater',
        name: t`Candidates`,
        description: t`Messages from or about job applicants and consultants being proposed for assignments.`,
        canArchive: false,
      },
      {
        key: 'moten',
        name: t`Meetings`,
        description: t`Calendar invitations, responses, changes and cancellations.`,
        canArchive: false,
      },
      {
        key: 'ekonomi',
        name: t`Finance`,
        description: t`Invoices, receipts, payment reminders, expenses, payroll, taxes and bank notices.`,
        canArchive: false,
      },
      {
        key: 'aviseringar',
        name: t`Notifications`,
        description: t`Automatic updates from services and tools.`,
        canArchive: true,
      },
      {
        key: 'nyhetsbrev',
        name: t`Newsletters`,
        description: t`Newsletters, ads, offers and event invitations sent to a large audience.`,
        canArchive: true,
      },
      {
        key: 'saljmail',
        name: t`Sales pitches`,
        description: t`Someone you don’t know wants to sell you something or book a meeting.`,
        canArchive: false,
      },
    ],
    mails: examples.map(([from, subject, label, held = null], index) => ({
      id: String(index),
      from,
      subject,
      date: '',
      inInbox: true,
      label,
      outcome: label === null ? 'undecided' : 'labelled',
      held,
      canArchive: !held && (label === 'nyhetsbrev' || label === 'aviseringar'),
    })),
  };
};
