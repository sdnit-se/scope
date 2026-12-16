import { t } from '@lingui/core/macro';
import { doNotTranslate } from 'twenty-shared/i18n';
import { type Review } from './useMailSorting';
export const defaults = () => [
  {
    key: 'kunder',
    name: t`Customers`,
    description: t`Messages written to you by a customer or prospect, whatever the topic.`,
  },
  {
    key: 'uppdrag',
    name: t`Assignments`,
    description: t`Requests for consultants and updates from brokers, job portals and procurement teams.`,
  },
  {
    key: 'kandidater',
    name: t`Candidates`,
    description: t`Messages from or about job applicants and consultants being proposed for assignments.`,
  },
  {
    key: 'moten',
    name: t`Meetings`,
    description: t`Calendar invitations, responses, changes and cancellations.`,
  },
  {
    key: 'ekonomi',
    name: t`Finance`,
    description: t`Invoices, receipts, payment reminders, expenses, payroll, taxes and bank notices.`,
  },
  {
    key: 'aviseringar',
    name: t`Notifications`,
    description: t`Automatic updates from services and tools.`,
  },
  {
    key: 'nyhetsbrev',
    name: t`Newsletters`,
    description: t`Newsletters, ads, offers and event invitations sent to a large audience.`,
  },
  {
    key: 'saljmail',
    name: t`Sales pitches`,
    description: t`Someone you don’t know wants to sell you something or book a meeting.`,
  },
];

export const getExampleReview = (): Review => {
  const taskboard = 'notifications@taskboard';
  const invoices = 'invoices@haldenenergi';
  const karin = 'karin.ek@haldenenergi';
  type Envelope = [string, string, string, string, string?];
  const envelopes = doNotTranslate<Envelope[]>([
    ['Karin Ek', karin, 'kunder project', 'customer', 'reply'],
    ['Taskboard', taskboard, 'aviseringar project', 'notification', 'asked'],
    ['Mira Lund', 'mira.lund@yourcompany', 'moten', 'meeting'],
    ['PayFlow', 'receipts@payflow', 'ekonomi', 'invoice', 'money'],
    ['Brokerly', 'requests@brokerly', 'uppdrag', 'assignment'],
    ['Devweekly', 'hello@devweekly', 'nyhetsbrev', 'newsletter'],
    ['CloudHost', 'info@cloudhost', 'aviseringar', 'notification', 'now'],
    ['Oskar Brandt', 'oskar@nordkvistbygg', 'kunder', 'inquiry'],
    ['Taskboard', taskboard, 'aviseringar', 'notification'],
    ['Elin Sjö', 'elin.sjo@fastmail', '', ''],
    ['Sami Korpela', 'sami.korpela@mail', 'kandidater', 'profile'],
    ['GrowthLoop', 'max@growthloop', 'saljmail', 'pitch'],
    ['CloudHost', 'news@cloudhost', 'nyhetsbrev', 'newsletter'],
    ['Mira Lund', 'mira.lund@yourcompany', '', 'colleague'],
    ['Halden Energi', invoices, 'ekonomi project', 'invoice', 'money'],
  ]);
  const subjects = [
    t`Re: Plan for March`,
    t`(Halden rollout) Jonas assigned you: Order test devices`,
    t`Invitation: Pricing review, Thursday 13:00`,
    t`Receipt for invoice 20418`,
    t`New assignment: Cloud architect, 6 months, Gothenburg`,
    t`The week in infrastructure`,
    t`Your sign-in code is 481 220`,
    t`Quote for managed hosting`,
    t`Your weekly summary`,
    t`Hi`,
    t`Application: senior developer`,
    t`Quick question about your outbound`,
    t`Updates to our terms`,
    t`Lunch on Friday?`,
    t`Invoice 7731 for February`,
  ];
  const snippets = [
    t`Thanks, the plan looks good. Can we move the workshop to the week after Easter?`,
    t`Jonas Wide assigned this to you. Due Friday.`,
    t`Mira Lund invited you to Pricing review.`,
    t`Your payment of 12 400 SEK has been received.`,
    t`Start 1 February. Reply with profiles by Friday.`,
    t`Five things worth reading this week.`,
    t`Use this code within 10 minutes.`,
    t`Hi! We talked at the fair. Could you send a quote for 40 users?`,
    t`12 tasks completed, 3 overdue.`,
    t`Hi! Are you the right person to talk to about the spring event?`,
    t`I saw your opening and attach my CV.`,
    t`Do you have 15 minutes next week?`,
    t`We are updating our terms of service on 1 January.`,
    t`The new place on the corner?`,
    t`Invoice for the rollout workshops, due in 30 days.`,
  ];

  const project = { key: 'project', name: t`Halden rollout` };
  return {
    labels: [...defaults(), project].map(({ name, key }) => ({
      name,
      key,
      canSkipInbox: false,
      action: key === 'nyhetsbrev' ? 'skipInbox' : 'label',
      on: true,
    })),
    unasked: [],
    mails: envelopes.map(
      ([fromName, fromAddress, tags, fact, held = null], index) => {
        const labels = tags.split(' ').filter(Boolean);
        return {
          id: String(index),
          threadId: '',
          fromName,
          fromAddress: fromAddress + '.example',
          subject: subjects[index],
          snippet: snippets[index],
          date: new Date(Date.now() - index * 3_600_000).toISOString(),
          inInbox: true,
          labels,
          skipsInbox: labels.includes('nyhetsbrev'),
          held,
          outcome: tags ? 'labelled' : fact ? 'alone' : 'undecided',
          evidence: {},
          why: {
            who: fact === 'customer' ? fact : null,
            what: fact === 'customer' ? null : fact,
            by: { [labels[0]]: 'kind', project: index === 1 ? 'rule' : 'ask' },
          },
        };
      },
    ),
  };
};
