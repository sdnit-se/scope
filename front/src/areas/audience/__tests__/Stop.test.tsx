import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { scope } from 'scope';

import { around, field, kind } from '@/records/__tests__/cell';
import Stop from '~/areas/audience/Stop';

afterEach(() => jest.restoreAllMocks());

const show = (
  company: boolean,
  stopped: boolean,
  access: 'company' | 'shared' | 'closed' = 'company',
) => {
  const row = {
    id: 'one',
    name: 'Bay',
    blocked_at: stopped ? '2026-03-01T10:00:00Z' : null,
    blocked_why: null,
    blocked_at_company: company
      ? 'North'
      : access === 'company'
        ? { id: 'two', name: 'North' }
        : null,
    blocked_for_address:
      access === 'shared' ? { id: 'two', name: 'North' } : null,
  };
  jest
    .spyOn(scope, 'find')
    .mockResolvedValue({ rows: [row], rests: [] } as never);
  jest.spyOn(scope, 'watch').mockImplementation(((
    ask: () => Promise<unknown>,
    hear: (answer: unknown) => void,
  ) => {
    void ask().then(hear);
    return () => undefined;
  }) as never);
  const change = jest
    .spyOn(scope, 'change')
    .mockResolvedValue({ answer: { touched: 1 } } as never);
  const { World } = around([
    kind(company ? 'company' : 'person', [
      field('address'),
      ...(access === 'closed'
        ? []
        : [field('blocked_at_company'), field('blocked_for_address')]),
    ]),
    kind('address', []),
  ]);
  render(
    <Routes
      location={company ? '/audience/company-stop/one' : '/audience/stop/one'}
    >
      <Route path="/audience/company-stop/:company" element={<Stop />} />
      <Route path="/audience/stop/:id" element={<Stop />} />
    </Routes>,
    { wrapper: World },
  );
  return change;
};

it('lifts a company block together with the reason', async () => {
  const change = show(true, true);
  const allow = await screen.findByRole('button', { name: 'Tillåt igen' });
  expect(allow).toBeDisabled();
  await userEvent.type(screen.getByRole('textbox'), 'New request');
  await userEvent.click(allow);
  expect(change).toHaveBeenCalledWith([
    {
      kind: 'company',
      id: 'one',
      from: { blocked_at: '2026-03-01T10:00:00Z', blocked_why: null },
      set: {
        blocked_at: null,
        blocked_why: expect.stringContaining('New request'),
      },
    },
  ]);
});

it('names the company even when there is no personal block', async () => {
  show(false, false);
  expect(
    await screen.findByText('Utskick blockerade hos North'),
  ).toBeInTheDocument();
  expect(scope.find).toHaveBeenCalledWith(
    'person',
    expect.objectContaining({
      fields: expect.arrayContaining(['blocked_at_company']),
    }),
  );
  expect(
    screen.queryByText(/automatiska utskick är tillåtna/),
  ).not.toBeInTheDocument();
});

it('lifting the personal block leaves the company block in view', async () => {
  show(false, true);
  const allow = await screen.findByRole('button', { name: 'Tillåt igen' });
  await userEvent.type(screen.getByRole('textbox'), 'New request');
  await userEvent.click(allow);
  expect(await screen.findByRole('status')).toHaveTextContent(
    'Blockeringen har hävts.',
  );
  expect(screen.getByText('Utskick blockerade hos North')).toBeInTheDocument();
});

it('keeps the personal stop open to a colleague who cannot see companies', async () => {
  const change = show(false, false, 'closed');
  const stop = await screen.findByRole('button', {
    name: 'Blockera automatiska utskick',
  });
  expect(scope.find).toHaveBeenCalledWith(
    'person',
    expect.objectContaining({
      fields: ['name', 'blocked_at', 'blocked_why', 'address'],
    }),
  );
  await userEvent.click(stop);
  expect(change).toHaveBeenCalledWith([
    expect.objectContaining({ from: { blocked_at: null, blocked_why: null } }),
  ]);
});

it('tells where the same address is stopped on a different record', async () => {
  show(false, false, 'shared');
  expect(await screen.findByText(/En annan post .* North/)).toBeInTheDocument();
});

it('names the parent on the subsidiary', async () => {
  show(true, false);
  expect(
    await screen.findByText('Utskick blockerade hos North'),
  ).toBeInTheDocument();
});
