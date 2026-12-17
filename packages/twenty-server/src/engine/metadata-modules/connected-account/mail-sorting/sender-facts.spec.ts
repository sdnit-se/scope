import { Logger } from '@nestjs/common';

import { senderFacts } from './sender-facts';

const workspace = (n: number) => `20202020-1c25-4d02-bf25-6aeccf7ea4${n}`;
const rows = [
  { address: 'anna@customer.test', sender: 'prospect' },
  { address: 'anna@customer.test', sender: 'customer' },
  { address: 'erik@company.test', sender: 'candidate' },
  { address: 'erik@company.test', sender: 'colleague' },
  { address: 'broker@brokers.test', sender: 'partner' },
  { address: 'odd@example.test', sender: 'something else' },
];

afterEach(() => jest.restoreAllMocks());

it('keeps the strongest thing known about an address and reads only the workspace own tables', async () => {
  const query = jest.fn().mockResolvedValue(rows);
  await expect(senderFacts(query, workspace(10), 0)).resolves.toEqual({
    'anna@customer.test': { sender: 'customer' },
    'erik@company.test': { sender: 'colleague' },
    'broker@brokers.test': { sender: 'partner' },
  });
  const [sql] = query.mock.calls[0];
  const tables = [...sql.matchAll(/(?:FROM|JOIN) ("?[\w.$"]+)/g)].map(
    ([, table]) => table,
  );
  expect(
    tables.filter((table) => !/^(kind|jsonb|LATERAL)/.test(table)),
  ).toEqual(
    expect.arrayContaining([expect.stringMatching(/^"workspace_[a-z0-9]+"\./)]),
  );
  expect(
    tables.filter(
      (table) => !/^(kind|jsonb|LATERAL|"workspace_[a-z0-9]+"\.)/.test(table),
    ),
  ).toEqual([]);
});

it('asks once in five minutes for a workspace and again after that', async () => {
  const query = jest.fn().mockResolvedValue([]);
  await senderFacts(query, workspace(11), 0);
  await senderFacts(query, workspace(11), 4 * 60_000);
  expect(query).toHaveBeenCalledTimes(1);
  await senderFacts(query, workspace(11), 6 * 60_000);
  await senderFacts(query, workspace(12), 6 * 60_000);
  expect(query).toHaveBeenCalledTimes(3);
});

it('sorts without sender facts when the workspace has no such fields, and logs nothing from the failure', async () => {
  const warn = jest
    .spyOn(Logger.prototype, 'warn')
    .mockImplementation(() => undefined);
  const query = jest
    .fn()
    .mockRejectedValue(new Error('column p.contactTypes does not exist'));
  await expect(senderFacts(query, workspace(13), 0)).resolves.toEqual({});
  expect(warn.mock.calls).toEqual([
    ['Mail sorting has no sender facts for this workspace'],
  ]);
});
