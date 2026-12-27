import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode } from 'react';
import { ToastProvider } from 'twenty-ui/components/feedback';

import Operations from '~/areas/production/Operations';

jest.mock('@/settings/components/SettingsPageContainer', () => ({
  SettingsPageContainer: ({ children }: { children: ReactNode }) => children,
}));
jest.mock('@/settings/components/layout/SettingsPageLayout', () => ({
  SettingsPageLayout: ({ children }: { children: ReactNode }) => children,
}));
jest.mock('~/areas/production/PlannedPause', () => ({
  PlannedPause: () => null,
}));
jest.mock('~/areas/production/Told', () => ({ Told: () => null }));

const why =
  'It goes to 3 people once more, and some of them may have it already.';
const batch = {
  id: 'j1',
  does: 'mailing.send',
  state: 'unsure',
  why: 'It broke off.',
  tries: 1,
  at: '2026-12-27T10:00:00Z',
};

it('says to how many a mailing goes once more before it does, and sends it all the same at the next press', async () => {
  const pressed: object[] = [];
  globalThis.fetch = jest.fn(async (address: string, how?: RequestInit) => {
    if (address.endsWith('/live')) return new Promise(() => {});
    if (address === '/version')
      return { ok: true, json: async () => ({ revision: 'abc' }) };
    const [step] = JSON.parse(`${how?.body}`).steps;
    if (step.do === 'job.again') {
      pressed.push(step.with);
      if (!step.with.once_more)
        return {
          ok: false,
          status: 409,
          json: async () => ({
            code: 'taken',
            field: 'once_more',
            sentence: why,
          }),
        };
    }
    const answers = [step.do === 'jobs' ? { jobs: [batch], rests: [] } : null];

    return { ok: true, status: 200, json: async () => ({ answers }) };
  }) as unknown as typeof fetch;
  const user = userEvent.setup();
  await act(async () => {
    render(<Operations />, { wrapper: ToastProvider });
  });
  await user.click(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(why);
  await user.click(screen.getByRole('button', { name: 'Send it all the same' }));
  expect(pressed).toEqual([{ job: 'j1' }, { job: 'j1', once_more: true }]);
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeVisible();
});
