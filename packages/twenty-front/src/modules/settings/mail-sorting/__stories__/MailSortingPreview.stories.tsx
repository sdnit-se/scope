import { type Meta, type StoryObj } from '@storybook/react-vite';
import { graphql, http, HttpResponse } from 'msw';
import { expect } from 'storybook/test';
import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { clientConfigApiStatusState } from '@/client-config/states/clientConfigApiStatusState';
import { jotaiStore } from '@/ui/utilities/state/jotai/jotaiStore';
import { GET_CURRENT_USER } from '@/users/graphql/queries/getCurrentUser';
import { dynamicActivate } from '~/utils/i18n/dynamicActivate';
import { REACT_APP_SERVER_BASE_URL } from '~/config';
import { SettingsMailSorting } from '~/pages/settings/accounts/SettingsMailSorting';
import {
  PageDecorator,
  type PageDecoratorArgs,
} from '~/testing/decorators/PageDecorator';
import { graphqlMocks } from '~/testing/graphqlMocks';
import { mockedClientConfig } from '~/testing/mock-data/config';
import {
  mockedUserData,
  mockedWorkspaceMemberData,
} from '~/testing/mock-data/users';
import { getOperationName } from '~/utils/getOperationName';
import { defaultLabels, getExampleReview } from '../getExampleReview';
import type { Entry, Status } from '../useMailSorting';

const MAIL = `${REACT_APP_SERVER_BASE_URL}/rest/metadata/mail-sorting`;
const account = 'seller@yourcompany.example';
const halden = {
  key: 'project',
  name: 'Halden rollout',
  on: true,
  action: 'label' as const,
  ask: 'Anything about the Halden Energi rollout: planning, devices, workshops and its invoices.',
  when: [
    { field: 'from' as const, contains: '@haldenenergi.example' },
    { field: 'subject' as const, contains: 'Halden' },
  ],
};
const config = () => ({
  labels: [
    ...defaultLabels().map((label) =>
      label.key === 'nyhetsbrev'
        ? { ...label, action: 'skipInbox' as const }
        : label,
    ),
    halden,
  ],
});
const minutes = (count: number) =>
  new Date(Date.now() - count * 60_000).toISOString();
const entry = (
  id: string,
  sender: string,
  subject: string,
  labels: [string, string][],
  fields: Partial<Entry> = {},
): Entry => ({
  id,
  at: minutes(Number(id) * 37),
  sender,
  subject,
  threadId: 'thread' + id,
  labels: labels.map(([name]) => name),
  labelKeys: labels.map(([, key]) => key),
  archived: false,
  source: 'incoming',
  undone: null,
  undoable: true,
  why: {
    who: null,
    what: null,
    by: Object.fromEntries(labels.map(([, key]) => [key, 'kind' as const])),
  },
  ...fields,
});
const history = () => [
  entry(
    '1',
    'Karin Ek <karin.ek@haldenenergi.example>',
    'Re: Plan for March',
    [
      ['Halden rollout', 'project'],
      ['Customers', 'kunder'],
    ],
    {
      held: 'reply',
      senderFact: 'contact',
      why: {
        who: 'customer',
        what: null,
        by: { project: 'rule', kunder: 'kind' },
      },
    },
  ),
  entry(
    '2',
    'Devweekly <hello@devweekly.example>',
    'The week in infra',
    [['Newsletters', 'nyhetsbrev']],
    {
      archived: true,
      why: { who: null, what: 'newsletter', by: { nyhetsbrev: 'kind' } },
    },
  ),
  entry(
    '3',
    'PayFlow <receipts@payflow.example>',
    'Receipt for invoice 20418',
    [['Finance', 'ekonomi']],
    {
      held: 'money',
      why: { who: null, what: 'invoice', by: { ekonomi: 'kind' } },
    },
  ),
  entry(
    '4',
    'Brokerly <requests@brokerly.example>',
    'New assignment: Cloud architect, 6 months',
    [['Assignments', 'uppdrag']],
    {
      pending: true,
      undoable: false,
      why: { who: 'broker', what: 'assignment', by: { uppdrag: 'kind' } },
    },
  ),
  entry(
    '5',
    '"news@cloudhost.example" <>',
    'Updates to our terms',
    [
      ['Notifications', 'aviseringar'],
      ['Newsletters', 'nyhetsbrev'],
      ['Halden rollout', 'project'],
    ],
    { archived: true, undone: true, undoable: false },
  ),
  entry(
    '6',
    'Mira Lund <mira.lund@yourcompany.example>',
    'Invitation: Pricing review, Thursday 13:00',
    [['Meetings', 'moten']],
    {
      held: 'internal',
      why: { who: 'colleague', what: 'meeting', by: { moten: 'kind' } },
    },
  ),
  entry(
    '40',
    'GrowthLoop <max@growthloop.example>',
    'Quick question about your outbound',
    [['Sales pitches', 'saljmail']],
    {
      why: { who: 'stranger', what: 'pitch', by: { saljmail: 'kind' } },
    },
  ),
  entry(
    '41',
    'Sami Korpela <sami.korpela@gmail.com>',
    'Application: senior developer',
    [['Candidates', 'kandidater']],
    {
      undone: false,
      undoable: false,
    },
  ),
];
const live = (): Status => ({
  available: true,
  account,
  connectionId: 'story',
  revision: 'r1',
  canLabel: true,
  automatic: true,
  checkedAt: Date.now() - 4 * 60_000,
  config: config(),
  undoCount: 7,
  history: { entries: history(), more: true },
});
const stream = (open: boolean) => {
  const { labels, mails } = getExampleReview();
  const lines = [
    { labels },
    { total: open ? 200 : mails.length },
    ...mails.slice(0, open ? 11 : undefined).map((mail) => ({ mail })),
    ...(open ? [] : [{ previewId: 'story', unasked: [], unread: 0 }]),
  ];
  const text = lines.map((line) => JSON.stringify(line) + '\n').join('');
  return new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(text));
      if (!open) controller.close();
    },
  });
};
const handlers = (
  status: () => Status,
  { locale = 'en', open = false } = {},
) => [
  http.get(`${REACT_APP_SERVER_BASE_URL}/client-config`, () =>
    HttpResponse.json({ ...mockedClientConfig, isMailSortingConfigured: true }),
  ),
  graphql.query(getOperationName(GET_CURRENT_USER) ?? '', () =>
    HttpResponse.json({
      data: {
        currentUser: {
          ...mockedUserData,
          workspaceMember: {
            ...mockedUserData.workspaceMember,
            userWorkspaceId: 'seller',
            locale,
          },
        },
      },
    }),
  ),
  http.post(`${MAIL}/personal`, () => new HttpResponse(stream(open))),
  http.post(MAIL, () => HttpResponse.json(status())),
  ...graphqlMocks.handlers,
];

const seed = (locale: 'en' | 'sv-SE') => async () => {
  jotaiStore.set(currentWorkspaceMemberState.atom, {
    ...mockedWorkspaceMemberData,
    userWorkspaceId: 'seller',
    locale,
  });
  jotaiStore.set(clientConfigApiStatusState.atom, {
    isLoadedOnce: true,
    isLoading: false,
    isErrored: false,
    isSaved: false,
    data: {
      clientConfig: { ...mockedClientConfig, isMailSortingConfigured: true },
    },
  });
  await dynamicActivate(locale);
};

const meta: Meta<PageDecoratorArgs> = {
  title: 'Modules/Settings/MailSorting',
  component: SettingsMailSorting,
  decorators: [PageDecorator],
  args: { routePath: '/settings/mail-sorting' },
  beforeEach: seed('en'),
  parameters: { layout: 'fullscreen', msw: { handlers: handlers(live) } },
};
export default meta;

export const Activity: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await canvas.findByText('Re: Plan for March', undefined, {
      timeout: 10_000,
    });
    await expect(canvas.getByRole('tab', { name: /Activity/ })).toBeVisible();
  },
};

export const ReadOnly: StoryObj<typeof meta> = {
  parameters: {
    msw: {
      handlers: handlers(() => ({
        available: true,
        account,
        connectionId: 'story',
        canLabel: false,
        automatic: false,
        config: config(),
      })),
    },
  },
};

export const Reading: StoryObj<typeof meta> = {
  parameters: {
    msw: {
      handlers: handlers(
        () => ({ ...live(), automatic: false, history: undefined }),
        { open: true },
      ),
    },
  },
};

export const Swedish: StoryObj<typeof meta> = {
  beforeEach: seed('sv-SE'),
  parameters: { msw: { handlers: handlers(live, { locale: 'sv-SE' }) } },
};

export const Disconnected: StoryObj<typeof meta> = {
  beforeEach: seed('sv-SE'),
  parameters: {
    msw: {
      handlers: handlers(() => ({ available: true }), { locale: 'sv-SE' }),
    },
  },
};
