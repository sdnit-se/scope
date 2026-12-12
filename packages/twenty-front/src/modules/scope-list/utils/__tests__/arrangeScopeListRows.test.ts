import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { arrangeScopeListRows } from '@/scope-list/utils/arrangeScopeListRows';

const row = (name: string | null): ScopeListRow => ({
  id: name ?? 'empty',
  updatedAt: '',
  cellByFieldName: {
    name: { value: name, text: name ?? '', sortKey: name },
  },
  searchText: (name ?? '').toLocaleLowerCase(),
});

const names = (rows: ScopeListRow[]) => rows.map((found) => found.id);

describe('arrangeScopeListRows', () => {
  const rows = [
    row('Örebro AB'),
    row(null),
    row('Zeta'),
    row('Åre'),
    row('Alfa'),
  ];

  it('sorts the Swedish way, with empty values last in either direction', () => {
    expect(
      names(
        arrangeScopeListRows({
          rows,
          search: '',
          sort: { fieldName: 'name', isDescending: false },
        }),
      ),
    ).toEqual(['Alfa', 'Zeta', 'Åre', 'Örebro AB', 'empty']);
    expect(
      names(
        arrangeScopeListRows({
          rows,
          search: '',
          sort: { fieldName: 'name', isDescending: true },
        }),
      ),
    ).toEqual(['Örebro AB', 'Åre', 'Zeta', 'Alfa', 'empty']);
  });

  it('keeps the rows whose text contains the search, ignoring case', () => {
    expect(names(arrangeScopeListRows({ rows, search: ' ÖREBRO ' }))).toEqual([
      'Örebro AB',
    ]);
  });
});
