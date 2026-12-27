import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';
import { type ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { scope } from 'scope';
import { ToastProvider } from 'twenty-ui/components/feedback';

import MailboxPage from '~/areas/mailbox/MailboxPage';

jest.mock('@/ui/utilities/page-title/components/PageTitle', () => ({
  PageTitle: () => null,
}));
jest.mock('@/ui/layout/page/components/PageCardHeader', () => ({
  PageCardHeader: () => null,
}));
jest.mock('@/ui/layout/page/components/PageCardLayout', () => ({
  PageCardLayout: ({ children }: { children: ReactNode }) => children,
}));

type Step = { do: string; with: Record<string, any> };
type Call = { id: string; preview?: boolean; expect?: string; steps: Step[] };
let calls: Call[];
let store: ReturnType<typeof createStore>;
let state: string;
let refuses: { code: string; sentence: string; field?: string } | undefined;
let answered: string | undefined;
let left: object[];

const thread = () => ({
  id: 't1',
  subject: 'The boat',
  state,
  who: 'Kim Lund',
  address: 'kim@kund.test',
  person: null,
  words: 'Is it ready?',
  latest: '2026-12-24T10:00:00Z',
});
const rows: Record<string, () => object[]> = {
  thread: () => [thread()],
  message: () => [
    {
      id: 'm1',
      message_id: 'a1@kund.test',
      direction: 'received',
      at: '2026-12-24T10:00:00Z',
      made_at: '2026-12-24T10:00:01Z',
      sender: 'info@boats.test',
      answer_to: 'kim@kund.test',
      answer_name: 'Kim Lund',
      others: [{ address: 'bo@kund.test', name: 'Bo' }],
      body: 'Is it ready? <script>alert(1)</script>',
      quoted: '> We will see',
    },
  ],
  reply: () =>
    left.length > 0 ? left : state === 'unsure'
      ? [
          {
            id: 'r1',
            body: 'On Friday',
            recipient: 'kim@kund.test',
            sender: 'hello@boats.test',
            state: 'unsure',
            handed_at: '2026-12-24T11:00:01Z',
            made_at: '2026-12-24T11:00:00Z',
          },
        ]
      : [],
};
/** Whoever answered last themselves is not stopped by that. */
const isMine = () => answered?.startsWith('You ') === true;
const person = (address: string, name = '') => ({ address, name });

const answerTo = ({ do: name, with: given }: Step) => {
  if (name === 'find') {
    const found = (rows[given.kind]?.() ?? []) as { on?: { id: string } }[];
    // A file that lies on something is given to whoever asks for what lies there.
    return {
      rows: found.filter(
        ({ on }) => !on || JSON.stringify(given.where).includes(`"${on.id}"`),
      ),
      rests: [],
    };
  }
  if (name === 'total') return { groups: [{ key: null, count: 1 }], rests: [] };
  if (name === 'reply.senders')
    return {
      senders: [
        { address: 'sven@boats.test', name: 'Sven', own: true },
        { address: 'hello@boats.test', name: 'Boats', own: false },
      ],
    };
  return {
    reply: 'r1',
    from: person(given.from, 'Sven'),
    to: person('kim@kund.test', 'Kim Lund'),
    also: (given.also ?? []).map((one: string) => person(one)),
    answers_go_to: 'info@boats.test',
    subject: 'Re: The boat',
    html: '<p>On Friday</p>',
    text: 'On Friday',
    files: (given.files ?? []).map(() => 'Offer.pdf'),
    answered: given.once_more || isMine() ? answered : undefined,
  };
};

beforeEach(() => {
  sessionStorage.clear();
  store = createStore();
  calls = [];
  state = 'needs_reply';
  refuses = undefined;
  answered = undefined;
  left = [];
  globalThis.fetch = jest.fn(async (address: string, how?: RequestInit) => {
    if (address.endsWith('/live')) return new Promise(() => {});
    const call: Call = JSON.parse(`${how?.body}`);
    calls.push(call);
    if (answered && !isMine() && call.steps[0].do === 'reply.write' && !call.steps[0].with.once_more)
      return {
        ok: false,
        status: 409,
        json: async () => ({ code: 'taken', field: 'once_more', sentence: answered }),
      };
    if (refuses && call.expect)
      return { ok: false, status: 409, json: async () => refuses };
    return {
      ok: true,
      status: 200,
      json: async () => ({ answers: call.steps.map(answerTo), seen: 'seen-1' }),
    };
  }) as unknown as typeof fetch;
});

const opened = (path = '/mailbox/t1') => {
  const { unmount } = render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        {['/mailbox', '/mailbox/:threadId'].map((address) => (
          <Route key={address} path={address} element={<MailboxPage />} />
        ))}
      </Routes>
    </MemoryRouter>,
    {
      wrapper: ({ children }) => (
        <Provider store={store}>
          <I18nProvider i18n={i18n}>
            <ToastProvider>{children}</ToastProvider>
          </I18nProvider>
        </Provider>
      ),
    },
  );
  return { user: userEvent.setup(), unmount };
};
const show = (path?: string) => opened(path).user;
const press = async (user: ReturnType<typeof show>, name: string) =>
  user.click(await screen.findByRole('button', { name }));
const did = (name: string) => calls.filter(({ steps }) => steps[0].do === name);

it('sends what was looked at: the same words, the same call, and what the look has seen', async () => {
  const user = show();
  await press(user, 'Reply');
  await user.type(screen.getByLabelText('Message'), 'On Friday');
  await user.click(screen.getByLabelText('Bo <bo@kund.test>'));
  await press(user, 'Review reply');
  const review = await screen.findByRole('region', { name: 'Review reply' });
  expect(review).toHaveTextContent('Kim Lund <kim@kund.test>, bo@kund.test');
  expect(within(review).getByTitle('The reply as it is sent')).toHaveAttribute(
    'sandbox',
    '',
  );
  await press(user, 'Send reply');
  await waitFor(() => expect(did('reply.write')).toHaveLength(2));
  const [look, sent] = did('reply.write');
  expect(look.preview).toBe(true);
  expect(sent.preview).toBeUndefined();
  expect(sent).toMatchObject({ id: look.id, expect: 'seen-1' });
  expect(sent.steps).toEqual(look.steps);
  expect(sent.steps[0].with).toEqual({
    thread: 't1',
    from: 'sven@boats.test',
    text: 'On Friday',
    also: ['bo@kund.test'],
    files: [],
  });
});

it('sends the files along that somebody has put there for the reply', async () => {
  rows.file = () => [{ id: 'f1', name: 'Offer.pdf', type: 'application/pdf' }];
  const user = show();
  await press(user, 'Reply');
  expect(
    await screen.findByRole('button', { name: 'Take Offer.pdf away' }),
  ).toBeVisible();
  await user.type(screen.getByLabelText('Message'), 'Here it is');
  await press(user, 'Review reply');
  expect(
    await screen.findByRole('region', { name: 'Review reply' }),
  ).toHaveTextContent('Offer.pdf');
  expect(did('reply.write')[0].steps[0].with.files).toEqual(['f1']);
  delete rows.file;
});

it('goes back to the words, which are still there, when something has changed since the look', async () => {
  const user = show();
  await press(user, 'Reply');
  await user.type(screen.getByLabelText('Message'), 'On Friday');
  await press(user, 'Review reply');
  refuses = { code: 'moved', sentence: 'Something changed since you looked.' };
  await press(user, 'Send reply');
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Something changed since you looked.',
  );
  expect(screen.getByLabelText('Message')).toHaveValue('On Friday');
});

it('sends the same reply again, and not a second one, when nobody knows whether it went', async () => {
  const user = show();
  await press(user, 'Reply');
  await user.type(screen.getByLabelText('Message'), 'On Friday');
  await press(user, 'Review reply');
  refuses = { code: 'busy', sentence: 'Scope cannot be reached. Try again.' };
  await press(user, 'Send reply');
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Scope cannot be reached. Try again.',
  );
  refuses = undefined;
  await press(user, 'Send reply');
  await waitFor(() => expect(did('reply.write')).toHaveLength(3));
  const [look, lost, again] = did('reply.write');
  expect(lost.id).toBe(look.id);
  expect(again).toEqual(lost);
});

it.each([
  // Whom it goes to counts as much as what it says.
  ['one more who gets it', () => userEvent.click(screen.getByLabelText('Bo <bo@kund.test>'))],
  ['a file that had been forgotten', async () => void (rows.file = () => [{ id: 'f2', name: 'Offer.pdf' }])],
])('leaves a reply with %s when the one before it turns out to be sent', async (_, change) => {
  const { user, unmount } = opened();
  await press(user, 'Reply');
  await user.type(screen.getByLabelText('Message'), 'On Friday');
  await press(user, 'Review reply');
  refuses = { code: 'busy', sentence: 'Scope cannot be reached. Try again.' };
  await press(user, 'Send reply');
  await screen.findByRole('alert');
  await press(user, 'Edit');
  await change();
  const before = rows.reply;
  rows.reply = () => [{ id: 'r1' }];
  refuses = undefined;
  // Nothing here listens for news, so they look at another page and come back.
  await scope.call([{ do: 'thread.read', with: {} }]);
  unmount();
  const back = opened();
  expect(await screen.findByText(/What you write here is another one/)).toBeVisible();
  expect(screen.getByLabelText('Message')).toHaveValue('On Friday');
  await press(back.user, 'Review reply');
  await screen.findByRole('region', { name: 'Review reply' });
  expect(screen.getByText(/What you write here is another one/)).toBeVisible();
  rows.reply = before;
  delete rows.file;
});

it('keeps what is written, from whom and to whom while another page is looked at, and lets go of it when it is sent', async () => {
  const { user, unmount } = opened();
  await press(user, 'Reply to all');
  await user.type(screen.getByLabelText('Message'), 'On Friday');
  await user.selectOptions(screen.getByLabelText('From'), 'hello@boats.test');
  unmount();
  const back = opened();
  expect(await screen.findByLabelText('Message')).toHaveValue('On Friday');
  expect(screen.getByLabelText('Bo <bo@kund.test>')).toBeChecked();
  await waitFor(() =>
    expect(screen.getByLabelText('From')).toHaveValue('hello@boats.test'),
  );
  await press(back.user, 'Review reply');
  await press(back.user, 'Send reply');
  await screen.findByRole('button', { name: 'Reply' });
  back.unmount();
  opened();
  await screen.findByRole('button', { name: 'Reply' });
  expect(screen.queryByLabelText('Message')).not.toBeInTheDocument();
});

it('answers one alone when somebody has thought better of answering all', async () => {
  const user = show();
  await press(user, 'Reply to all');
  expect(screen.getByLabelText('Bo <bo@kund.test>')).toBeChecked();
  await press(user, 'Cancel');
  await press(user, 'Reply');
  expect(screen.getByLabelText('Bo <bo@kund.test>')).not.toBeChecked();
});

it('answers nobody who was in an earlier mail and is not in the latest', async () => {
  const { user, unmount } = opened();
  await press(user, 'Reply to all');
  await user.type(screen.getByLabelText('Message'), 'On Friday');
  unmount();
  const before = rows.message;
  rows.message = () => [{ ...before()[0], others: [] }];
  // Nothing here listens for news, so what is known is forgotten the other way: something is done.
  await scope.call([{ do: 'thread.read', with: {} }]);
  const back = opened();
  await press(back.user, 'Review reply');
  await screen.findByRole('region', { name: 'Review reply' });
  expect(did('reply.write')[0].steps[0].with.also).toEqual([]);
  rows.message = before;
});

it('asks how a reply ended that nobody knows the end of, and lets nobody answer meanwhile', async () => {
  state = 'unsure';
  const user = show();
  expect(await screen.findByRole('button', { name: 'Reply' })).toBeDisabled();
  await press(user, 'It was sent');
  expect(did('reply.settle')[0].steps[0].with).toEqual({
    reply: 'r1',
    arrived: true,
    handed_at: '2026-12-24T11:00:01Z',
  });
});

it('says who has answered already, and replies all the same for whoever says so and looks at it', async () => {
  answered = 'Kerstin answered this at 10:32.';
  const user = show();
  await press(user, 'Reply');
  await user.type(screen.getByLabelText('Message'), 'On Friday');
  await press(user, 'Review reply');
  expect(await screen.findByRole('alert')).toHaveTextContent(answered);
  expect(screen.getByLabelText('Message')).toHaveValue('On Friday');
  await press(user, 'Reply all the same');
  expect(
    await screen.findByRole('region', { name: 'Review reply' }),
  ).toHaveTextContent(answered);
  await press(user, 'Send reply');
  await waitFor(() => expect(did('reply.write')).toHaveLength(3));
  const [, look, sent] = did('reply.write');
  expect(sent).toMatchObject({ id: look.id, expect: 'seen-1' });
  expect(sent.steps).toEqual(look.steps);
});

it('sends what stands there now, so the server can say that it is more than what was looked at', async () => {
  left = [
    {
      id: 'r1',
      body: 'On Friday',
      recipient: 'kim@kund.test',
      sender: 'hello@boats.test',
      state: 'held',
      held: 'It could not leave within an hour.',
      made_at: '2026-12-24T11:00:00Z',
    },
  ];
  const user = show();
  await press(user, 'Reply');
  await user.type(screen.getByLabelText('Message'), 'Bring boots');
  await press(user, 'Review reply');
  await screen.findByRole('region', { name: 'Review reply' });
  await press(user, 'Send it now');
  refuses = { code: 'moved', sentence: 'Something changed since you looked.' };
  await press(user, 'Send reply');
  expect(await screen.findByLabelText('Message')).toHaveValue(
    'Bring boots\n\nOn Friday',
  );
  expect(did('reply.write')[1].steps[0].with.text).toBe(
    'Bring boots\n\nOn Friday',
  );
});

it('writes one more thing with no press more, and says in the look that they have answered', async () => {
  answered = 'You answered this at 10:32.';
  const user = show();
  await press(user, 'Reply');
  await user.type(screen.getByLabelText('Message'), 'Bring boots');
  await press(user, 'Review reply');
  const review = await screen.findByRole('region', { name: 'Review reply' });
  expect(within(review).getByRole('status')).toHaveTextContent(answered);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  await press(user, 'Send reply');
  await waitFor(() => expect(did('reply.write')).toHaveLength(2));
  const [look, sent] = did('reply.write');
  // What was looked at is what is sent, so a colleague who answers in between is still heard of.
  expect(sent.steps).toEqual(look.steps);
  expect(sent.steps[0].with).not.toHaveProperty('once_more');
});

it('says why a reply did not leave, and writes it once more with its files, also those of a colleague', async () => {
  // Somebody has the customer's letter answered already, and this was one more thing.
  state = 'replied';
  rows.file = () => [
    { id: 'f1', name: 'Old.pdf', type: 'application/pdf', on: { id: 'r1' } },
    { id: 'f2', name: 'Offer.pdf', type: 'application/pdf', on: { id: 'r1' } },
  ];
  left = [
    {
      id: 'r1',
      body: 'On Friday',
      recipient: 'kim@kund.test',
      copies: ['bo@kund.test'],
      sender: 'hello@boats.test',
      state: 'held',
      held: 'It could not leave within an hour.',
      made_at: '2026-12-24T11:00:00Z',
    },
  ];
  const user = show();
  expect(await screen.findByText(/could not leave within an hour/)).toBeVisible();
  await press(user, 'Send it now');
  expect(await screen.findByLabelText('Message')).toHaveValue('On Friday');
  await waitFor(() =>
    expect(screen.getByLabelText('From')).toHaveValue('hello@boats.test'),
  );
  expect(screen.getByLabelText('Bo <bo@kund.test>')).toBeChecked();
  expect(
    did('find').some(({ steps }) =>
      JSON.stringify(steps[0].with.where).includes(
        '{"field":"on","is":"r1"}]',
      ),
    ),
  ).toBe(true);
  // It lies on the reply that did not leave, where nobody throws it away. It is left out of this one.
  await press(user, 'Take Old.pdf away');
  expect(did('change')).toEqual([]);
  await press(user, 'Review reply');
  await screen.findByRole('region', { name: 'Review reply' });
  expect(did('reply.write')[0].steps[0].with.files).toEqual(['f2']);
  await press(user, 'Edit');
  await user.clear(screen.getByLabelText('Message'));
  await press(user, 'Cancel');
  await press(user, 'Reply');
  await waitFor(() =>
    expect(
      screen.queryByRole('button', { name: 'Take Offer.pdf away' }),
    ).not.toBeInTheDocument(),
  );
  delete rows.file;
});

it('folds an automatic answer, and still answers whoever wrote', async () => {
  const before = rows.message;
  rows.message = () => [
    ...before(),
    {
      ...before()[0],
      id: 'm2',
      automatic: true,
      answer_to: 'mailer-daemon@kund.test',
      answer_name: 'Mail Delivery System',
      made_at: '2026-12-24T12:00:00Z',
      body: 'I am away until Monday.',
    },
  ];
  const user = show();
  const text = await screen.findByText('I am away until Monday.');
  expect(text).not.toBeVisible();
  await user.click(screen.getByText(/Automatic answer/));
  expect(text).toBeVisible();
  await press(user, 'Reply');
  expect(screen.getByText(/^To/)).toHaveTextContent('Kim Lund <kim@kund.test>');
  rows.message = before;
});

it('marks what stands on the screen as done, and no mail that comes at the same time', async () => {
  const user = show();
  await press(user, 'Mark done');
  expect(did('change')[0].steps[0].with.changes[0].set).toEqual({
    done_at: thread().latest,
  });
});

it('shows a mail as words, and what it quotes when asked', async () => {
  const user = show();
  expect(
    await screen.findByText('Is it ready? <script>alert(1)</script>'),
  ).toBeVisible();
  expect(screen.queryByText('> We will see')).not.toBeInTheDocument();
  await press(user, 'What it quotes');
  expect(screen.getByText('> We will see')).toBeVisible();
});

it('looks for every word in the whole of each conversation', async () => {
  const user = show('/mailbox');
  await user.type(await screen.findByRole('searchbox'), 'boat kim');
  await waitFor(() =>
    expect(did('find').at(-1)?.steps[0].with.where).toEqual({
      all: [
        { field: 'talk', has: 'boat' },
        { field: 'talk', has: 'kim' },
      ],
    }),
  );
});

it('can be left in a browser that answers a scroll with a promise', async () => {
  Element.prototype.scrollIntoView = jest.fn(async () => {});
  const { unmount } = opened();
  await screen.findByRole('button', { name: 'Reply' });
  expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  expect(unmount).not.toThrow();
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});
