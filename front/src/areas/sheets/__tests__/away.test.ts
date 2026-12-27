import { Refused, scope } from 'scope';

const asked = async (answer: () => Promise<unknown>) => {
  globalThis.fetch = jest.fn(answer) as unknown as typeof fetch;

  return scope.change([{ kind: 'deal', id: 'd1' }]).then(
    () => undefined,
    (error: Refused) => error,
  );
};
const says = (status: number, body: string) => async () => ({
  ok: status === 200,
  status,
  json: async () => JSON.parse(body),
});

it('knows an answer that did not come from one that says no', async () => {
  jest
    .spyOn(globalThis, 'setTimeout')
    .mockImplementation(((next: () => void) => next()) as never);
  const busy = '{"code":"busy","sentence":"That took too long."}';
  expect(await asked(() => Promise.reject(new TypeError()))).toMatchObject({ isAway: true });
  // Whatever stands before the server answers so while the server is away.
  expect(await asked(says(502, '<html>'))).toMatchObject({ isAway: true });
  // It was done, and the answer broke off on its way.
  expect(await asked(says(200, '{"answers":[{"cha'))).toMatchObject({ isAway: true });
  expect(await asked(says(503, busy))).toMatchObject({ isAway: false });
  expect(await asked(says(413, 'Content Too Large'))).toMatchObject({ isAway: false });
  expect(await asked(says(200, '{"answers":[{}]}'))).toBeUndefined();
  jest.restoreAllMocks();
});
