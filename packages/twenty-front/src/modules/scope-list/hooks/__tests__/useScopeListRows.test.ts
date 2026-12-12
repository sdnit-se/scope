import { renderHook, waitFor } from '@testing-library/react';

import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { useScopeListRows } from '@/scope-list/hooks/useScopeListRows';
import { callScope } from '@/scope-list/utils/callScope';
import { MOST_ANSWERS_PER_LIST } from '@/scope-list/utils/findAllScopeRecords';
import { type FindRecords } from '~/generated/scope';

jest.mock('@/scope-list/utils/callScope', () => ({ callScope: jest.fn() }));
jest.mock('@/ui/utilities/state/jotai/hooks/useAtomStateValue', () => ({
  useAtomStateValue: () => ({ localeCatalog: undefined }),
}));
jest.mock('@/object-metadata/hooks/useObjectMetadataItems', () => {
  const objectMetadataItems: unknown[] = [];

  return { useObjectMetadataItems: () => ({ objectMetadataItems }) };
});

const titleField = { name: 'title' } as FieldMetadataItem;
const note = {
  id: 'note',
  nameSingular: 'note',
  fields: [titleField],
} as unknown as EnrichedObjectMetadataItem;
const input = {
  objectMetadataItem: note,
  fieldMetadataItems: [titleField],
  filters: [],
};

describe('useScopeListRows', () => {
  it('asks for the short form and gives up on a list that needs more than ten answers, so the view shows the table', async () => {
    const page = {
      rows: [{ id: 'one', title: 'One' }],
      next: { id: 'one' },
      withheld: [],
      asOf: '2026-12-12T00:00:00Z',
    };
    jest.mocked(callScope).mockResolvedValue(page);

    const { result } = renderHook(() => useScopeListRows(input));

    await waitFor(() => expect(result.current.status).toBe('failed'));
    expect(callScope).toHaveBeenCalledTimes(MOST_ANSWERS_PER_LIST);
    expect(jest.mocked(callScope).mock.calls[0][1]).toMatchObject({
      short: true,
    });
  });

  it('loads a list that fits in ten answers', async () => {
    let answered = 0;
    jest.mocked(callScope).mockReset();
    jest.mocked(callScope).mockImplementation(async () => {
      answered += 1;

      return {
        rows: [{ id: `row ${answered}`, title: 'Row' }],
        next: answered < MOST_ANSWERS_PER_LIST ? { id: 'next' } : null,
        withheld: [],
        asOf: '2026-12-12T00:00:00Z',
      };
    });

    const { result } = renderHook(() => useScopeListRows(input));

    await waitFor(() => expect(result.current.status).toBe('loaded'));
    expect(result.current).toMatchObject({
      rows: { length: MOST_ANSWERS_PER_LIST },
    });
  });

  it('shows the table when a list on screen grows past ten answers on a reload, and stops polling', async () => {
    let hasGrown = false;
    jest.mocked(callScope).mockReset();
    jest.mocked(callScope).mockImplementation(async (_method, input) => {
      const asOf = '2026-12-12T00:00:00Z';

      // The poll's read of what changed
      if ((input as FindRecords).fields?.join() === 'updatedAt') {
        return {
          rows: [{ id: 'one', updatedAt: 'later' }],
          next: null,
          deleted: [],
          withheld: [],
          asOf,
        };
      }

      // The changed records, cut short, which only a reload can place; and every page of that reload
      return {
        rows: [{ id: 'one', title: 'One' }],
        next: hasGrown ? { id: 'next' } : null,
        withheld: [],
        asOf,
      };
    });

    const { result } = renderHook(() => useScopeListRows(input));

    await waitFor(() => expect(result.current.status).toBe('loaded'));

    hasGrown = true;
    window.dispatchEvent(new Event('focus'));

    await waitFor(() => expect(result.current.status).toBe('failed'));
    const calls = jest.mocked(callScope).mock.calls.length;

    window.dispatchEvent(new Event('focus'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(callScope).toHaveBeenCalledTimes(calls);
  });
});
