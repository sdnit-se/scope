import { waitFor } from '@testing-library/react';
import { scope } from 'scope';

import { linesHere } from '@/start/__tests__/line';

const LEFT = 'scope-first';

it('asks before the program has come what the page asked the last time, and no more what it asked before that', async () => {
  const asked: string[] = [];
  linesHere();
  globalThis.fetch = jest.fn(async (_, how) => {
    const { steps } = JSON.parse(how?.body as string);
    asked.push(steps[0].with.words ?? steps[0].do);

    return { ok: true, status: 200, json: async () => ({ answers: [{ rows: [], kinds: [], groups: [], rests: ['deal'] }] }) };
  }) as unknown as typeof fetch;
  const find = (words: string) => ['find', { kind: 'deal', fields: [], words }] as const;
  const kept = () => JSON.parse(localStorage.getItem(LEFT) ?? '{}')['/'].flatMap(([, { words }]: [string, { words?: string }]) => words ?? []);
  localStorage.setItem(LEFT, JSON.stringify({ '/': [find('every day'), find('once last week')] }));

  const { askFirst, haveAsked, rememberFirst } = await import('@/start/questions');
  askFirst();
  await waitFor(() => expect(asked).toEqual(expect.arrayContaining(['every day', 'once last week'])));
  // The page asks two questions, and finds the answer to the first there already.
  for (const words of ['every day', 'today']) await scope.act(...(find(words) as unknown as Parameters<typeof scope.act>));
  haveAsked();
  rememberFirst();

  expect(asked.filter((words) => words === 'every day')).toHaveLength(1);
  expect(kept()).toEqual(['every day', 'today']);
});
