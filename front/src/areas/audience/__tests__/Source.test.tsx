import { render, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { scope } from 'scope';

import { around } from '@/records/__tests__/cell';
import Source from '~/areas/audience/Source';

afterEach(() => jest.restoreAllMocks());

const show = (follows: string[], views: object[]) => {
  const rows: Record<string, object[]> = { list: [{ id: 'l', name: 'News', view: null }], view: views };
  jest.spyOn(scope, 'act').mockResolvedValue({ answer: { lists: follows, rests: [] } } as never);
  jest.spyOn(scope, 'find').mockImplementation((async (kind: string) => ({ rows: rows[kind], rests: [] })) as never);
  jest.spyOn(scope, 'watch').mockImplementation(((ask: () => Promise<unknown>, hear: (answer: unknown) => void) => {
    void ask().then(hear);
    return () => undefined;
  }) as never);
  const { World } = around([]);
  render(
    <Routes location="/lists/l">
      <Route path="/lists/:id" element={<Source />} />
    </Routes>,
    { wrapper: World },
  );
};

it('says which views nobody else sees, since colleagues send to the list too', async () => {
  show([], [
    { id: 'a', name: 'Everyone', owner: null },
    { id: 'b', name: 'My own', owner: { id: 'me', name: 'Me' } },
  ]);
  expect(await screen.findByRole('option', { name: 'My own · Bara jag' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Everyone' })).toBeInTheDocument();
});

it('says that a list follows a view that is closed to whoever looks, and not that it is picked by hand', async () => {
  show(['l'], [{ id: 'a', name: 'Everyone', owner: null }]);
  expect(await screen.findByRole('option', { name: 'En vy som du inte ser' })).toBeInTheDocument();
  expect(screen.getByRole('combobox')).toHaveValue('closed');
  expect(screen.getByText(/^Nu: En vy som du inte ser$/)).toBeInTheDocument();
});
