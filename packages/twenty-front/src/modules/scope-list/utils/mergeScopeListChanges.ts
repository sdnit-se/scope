import { isDefined } from 'twenty-shared/utils';

import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { type FoundRecords } from '~/generated/scope';

type FoundRecord = FoundRecords['rows'][number];

// Applies one poll to the rows on screen. Unchanged rows keep their objects, so they are not drawn again.
// A record new to the list asks for a reload, so it lands where the server orders it.
export const mergeScopeListChanges = ({
  rows,
  changedIds,
  deletedIds,
  changedRecords,
  toRow,
}: {
  rows: ScopeListRow[];
  changedIds: Set<string>;
  deletedIds: Set<string>;
  changedRecords: FoundRecord[];
  toRow: (record: FoundRecord) => ScopeListRow;
}): ScopeListRow[] | 'reload' => {
  const heldIds = new Set(rows.map((row) => row.id));

  if (changedRecords.some((record) => !heldIds.has(record.id))) {
    return 'reload';
  }

  const changedRecordById = new Map(
    changedRecords.map((record) => [record.id, record]),
  );

  return rows.flatMap((row) => {
    if (deletedIds.has(row.id)) {
      return [];
    }

    if (!changedIds.has(row.id)) {
      return [row];
    }

    const record = changedRecordById.get(row.id);

    // Changed, but no longer matching the view's filters
    return isDefined(record) ? [toRow(record)] : [];
  });
};
