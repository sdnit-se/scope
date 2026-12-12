import { act, renderHook } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { type ReactNode } from 'react';

import {
  booleanFieldDefinition,
  textfieldDefinition,
  morphRelationFieldDefinition,
} from '@/object-record/record-field/ui/__mocks__/fieldDefinitions';
import { FieldContext } from '@/object-record/record-field/ui/contexts/FieldContext';
import {
  FieldWriteGateContext,
  type FieldWriteGate,
} from '@/object-record/record-field/ui/contexts/FieldWriteGateContext';
import { usePersistField } from '@/object-record/record-field/ui/hooks/usePersistField';
import { useClearField } from '@/object-record/record-field/ui/hooks/useClearField';
import { useToggleEditOnlyInput } from '@/object-record/record-field/ui/hooks/useToggleEditOnlyInput';
import { useMorphPersistManyToOne } from '@/object-record/record-field/ui/meta-types/input/hooks/useMorphPersistManyToOne';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { createScopeListWriteGate } from '@/scope-list/utils/createScopeListWriteGate';

const mockUpdate = jest.fn();
jest.mock('@/object-record/hooks/useUpdateOneRecord', () => ({
  useUpdateOneRecord: () => ({ updateOneRecord: mockUpdate }),
}));
jest.mock('@/object-metadata/hooks/useObjectMetadataItemById', () => ({
  useObjectMetadataItemById: () => ({
    objectMetadataItem: { nameSingular: 'person' },
  }),
}));
jest.mock('@/object-metadata/hooks/useObjectMetadataItems', () => ({
  useObjectMetadataItems: () => ({ objectMetadataItems: [] }),
}));

const recordId = 'record';
const field = 'jobTitle';
const atom = recordStoreFamilyState.atomFamily(recordId);
const original = {
  id: recordId,
  __typename: 'Person',
  updatedAt: '2026-01-01T00:00:00Z',
  jobTitle: 'Clerk',
  idealCustomerProfile: false,
};
const row: ScopeListRow = {
  id: recordId,
  updatedAt: original.updatedAt,
  searchText: '',
  cellByFieldName: {
    jobTitle: { value: 'Clerk', text: 'Clerk', sortKey: 'Clerk' },
  },
};

const setup = (mode: 'table' | 'list' | 'refuse') => {
  const store = createStore();
  store.set(atom, original);
  const order: string[] = [];
  store.sub(atom, () => order.push('store'));
  mockUpdate.mockReset().mockImplementation(async () => {
    order.push('mutation');
  });
  const close = jest.fn();
  let latest = row;
  const gate: FieldWriteGate =
    mode === 'refuse'
      ? { canWrite: jest.fn(() => false) }
      : createScopeListWriteGate({
          row: {
            ...row,
            source: { latest: () => latest, requestPoll: jest.fn() },
          },
          field,
          getRecord: () => store.get(atom),
          close,
        });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <FieldContext.Provider
        value={{
          fieldDefinition: booleanFieldDefinition,
          recordId,
          isLabelIdentifier: false,
          isRecordFieldReadOnly: false,
          useUpdateRecord: () => [mockUpdate, {}],
        }}
      >
        {mode === 'table' ? (
          children
        ) : (
          <FieldWriteGateContext.Provider value={gate}>
            {children}
          </FieldWriteGateContext.Provider>
        )}
      </FieldContext.Provider>
    </Provider>
  );
  const { result } = renderHook(
    () => ({
      persist: usePersistField({ objectMetadataItemId: 'person' }),
      toggle: useToggleEditOnlyInput(),
      clear: useClearField(),
      ...useMorphPersistManyToOne({ objectMetadataNameSingular: 'person' }),
    }),
    { wrapper },
  );
  const save = (valueToPersist: string) =>
    result.current.persist({
      recordId,
      fieldDefinition: {
        ...textfieldDefinition,
        metadata: { ...textfieldDefinition.metadata, fieldName: field },
      },
      valueToPersist,
    });
  return {
    store,
    order,
    close,
    gate,
    save,
    ...result.current,
    publish: (next: ScopeListRow) => {
      latest = next;
    },
  };
};

it('preserves both write orders and payloads without a gate provider', async () => {
  const { store, order, save, toggle } = setup('table');
  await save('Manager');
  expect(order).toEqual(['mutation', 'store']);
  expect(store.get(atom)?.jobTitle).toBe('Manager');
  expect(mockUpdate).toHaveBeenNthCalledWith(1, {
    objectNameSingular: 'person',
    idToUpdate: recordId,
    updateOneRecordInput: { jobTitle: 'Manager' },
  });
  toggle();
  expect(order).toEqual(['mutation', 'store', 'store', 'mutation']);
  expect(store.get(atom)?.idealCustomerProfile).toBe(true);
  expect(mockUpdate).toHaveBeenNthCalledWith(2, {
    variables: {
      where: { id: recordId },
      updateOneRecordInput: { idealCustomerProfile: true },
    },
  });
});

it.each(['ordinary', 'checkbox', 'clear', 'morph'] as const)(
  'refuses %s before either side effect',
  async (path) => {
    const { order, store, save, toggle, clear, persistMorphManyToOne, gate } =
      setup('refuse');
    if (path === 'ordinary') await save('Manager');
    if (path === 'checkbox') toggle();
    if (path === 'clear') clear();
    if (path === 'morph')
      await persistMorphManyToOne({
        recordId,
        fieldDefinition: morphRelationFieldDefinition,
        valueToPersist: null,
      });
    expect(gate.canWrite).toHaveBeenCalled();
    expect(order).toEqual([]);
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(store.get(atom)).toBe(original);
  },
);

it('refuses Enter between a store change and React committing it', async () => {
  const { store, save, order, close } = setup('list');
  await act(async () => {
    store.set(atom, { ...original, jobTitle: 'Manager' });
    await save('Clerk II');
  });
  expect(order).toEqual(['store']);
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(store.get(atom)?.jobTitle).toBe('Manager');
  expect(close).toHaveBeenCalledTimes(1);
});

it('refuses Enter after a changed row is published before its full read', async () => {
  const { publish, save, order, close } = setup('list');
  publish({
    ...row,
    updatedAt: '2026-01-02T00:00:00Z',
    cellByFieldName: {
      jobTitle: { value: 'Manager', text: 'Manager', sortKey: 'Manager' },
    },
  });
  await save('Clerk II');
  expect(order).toEqual([]);
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(close).toHaveBeenCalledTimes(1);
});

it('allows consecutive own writes and refuses a subsequent external change', async () => {
  const { store, save, close } = setup('list');
  await save('Clerk II');
  await save('Clerk III');
  expect(store.get(atom)?.jobTitle).toBe('Clerk III');
  expect(close).not.toHaveBeenCalled();
  store.set(atom, { ...original, jobTitle: 'Manager' });
  await save('Clerk IV');
  expect(
    mockUpdate.mock.calls.map(([args]) => args.updateOneRecordInput),
  ).toEqual([{ jobTitle: 'Clerk II' }, { jobTitle: 'Clerk III' }]);
  expect(close).toHaveBeenCalledTimes(1);
});

it('accepts a picker’s synchronous relation update without adopting later changes', async () => {
  const close = jest.fn();
  const links = [{ id: 'one' }];
  let record = { ...original, links };
  const gate = createScopeListWriteGate({
    row,
    field: 'links',
    getRecord: () => record,
    close,
  });
  expect(gate.canWrite()).toBe(true);
  record = { ...record, links: [...links, { id: 'two' }] };
  const result = Promise.resolve();
  gate.onOptimisticWrite(result);
  expect(gate.canWrite()).toBe(true);
  await result;
  expect(gate.canWrite()).toBe(true);
  record = { ...record, links };
  expect(gate.canWrite()).toBe(false);
  expect(close).toHaveBeenCalledTimes(1);
});

it('checks a poll against the last own write even if it restores the opening value', async () => {
  const { publish, save, order, close } = setup('list');
  await save('Clerk II');
  publish({ ...row, updatedAt: '2026-01-03T00:00:00Z' });
  await save('Clerk III');
  expect(order).toEqual(['mutation', 'store']);
  expect(mockUpdate).toHaveBeenCalledTimes(1);
  expect(close).toHaveBeenCalledTimes(1);
});
