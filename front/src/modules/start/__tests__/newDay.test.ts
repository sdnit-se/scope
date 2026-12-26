import { waitFor } from '@testing-library/react';
import { scope } from 'scope';

import { linesHere } from '@/start/__tests__/line';

it('shows everything anew on the first morning after a computer has slept, also what is the same', async () => {
  jest.useFakeTimers({ now: new Date('2026-12-30T16:30'), advanceTimers: true });
  const lines = linesHere();
  const ask = jest.fn(async () => ({ rests: ['task'], due: 'today' }));
  const show = jest.fn();
  const stop = scope.watch(ask, show);
  await waitFor(() => expect(lines).toHaveLength(1));

  // A line that breaks on the same day has missed nothing that the server does not tell.
  lines[0].close();
  await waitFor(() => expect(lines).toHaveLength(2));
  lines[1].say('');
  expect(ask).toHaveBeenCalledTimes(1);

  jest.setSystemTime(new Date('2027-01-04T08:00'));
  lines[1].close();
  await waitFor(() => expect(lines).toHaveLength(3));
  lines[2].say('');
  await waitFor(() => expect(show).toHaveBeenCalledTimes(2));
  expect(ask).toHaveBeenCalledTimes(2);
  stop();
  jest.useRealTimers();
});
