import { isDefined } from 'twenty-shared/utils';

import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';

const SWEDISH_COLLATOR = new Intl.Collator('sv');

export const arrangeScopeListRows = ({
  rows,
  search,
  sort,
}: {
  rows: ScopeListRow[];
  search: string;
  sort?: { fieldName: string; isDescending: boolean };
}): ScopeListRow[] => {
  const needle = search.trim().toLocaleLowerCase();

  const foundRows =
    needle === ''
      ? rows
      : rows.filter((row) => row.searchText.includes(needle));

  if (!isDefined(sort)) {
    return foundRows;
  }

  const direction = sort.isDescending ? -1 : 1;

  return [...foundRows].sort((rowA, rowB) => {
    const keyA = rowA.cellByFieldName[sort.fieldName]?.sortKey ?? null;
    const keyB = rowB.cellByFieldName[sort.fieldName]?.sortKey ?? null;

    if (keyA === null || keyB === null) {
      return keyA === keyB ? 0 : keyA === null ? 1 : -1;
    }

    const order =
      typeof keyA === 'number' && typeof keyB === 'number'
        ? keyA - keyB
        : SWEDISH_COLLATOR.compare(String(keyA), String(keyB));

    return order * direction;
  });
};
