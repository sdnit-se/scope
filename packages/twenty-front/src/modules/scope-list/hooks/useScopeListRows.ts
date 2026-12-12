import { isString } from '@sniptt/guards';
import { useContext, useEffect, useState } from 'react';
import { FieldMetadataType, RelationType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { OBJECT_RECORD_OPERATION_BROWSER_EVENT_NAME } from '@/browser-event/constants/ObjectRecordOperationBrowserEventName';
import { type ObjectRecordOperationBrowserEventDetail } from '@/browser-event/types/ObjectRecordOperationBrowserEventDetail';
import { dateLocaleState } from '@/localization/states/dateLocaleState';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { formatDateString } from '@/object-record/record-field/ui/utils/formatDateString';
import { formatDateTimeString } from '@/object-record/record-field/ui/utils/formatDateTimeString';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { buildScopeListCell } from '@/scope-list/utils/buildScopeListCell';
import { callScope } from '@/scope-list/utils/callScope';
import { findAllScopeRecords } from '@/scope-list/utils/findAllScopeRecords';
import { mergeScopeListChanges } from '@/scope-list/utils/mergeScopeListChanges';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { UserContext } from '@/users/contexts/UserContext';
import { type Filter, type FoundRecords } from '~/generated/scope';

const POLL_INTERVAL_IN_MS = 5_000;
// Each poll looks this far back past the newest change it has seen, for a write whose transaction committed late
const POLL_OVERLAP_IN_MS = 10_000;
const ROWS_PER_POLL = 2000;

const isServedByScope = (fieldMetadataItem: FieldMetadataItem) =>
  fieldMetadataItem.type !== FieldMetadataType.MORPH_RELATION &&
  (fieldMetadataItem.type !== FieldMetadataType.RELATION ||
    fieldMetadataItem.relation?.type === RelationType.MANY_TO_ONE);

const newestUpdatedAt = (records: FoundRecords['rows'], since: string) =>
  records.reduce(
    (newest, record) =>
      isString(record.updatedAt) && record.updatedAt > newest
        ? record.updatedAt
        : newest,
    since,
  );

export type ScopeListRowsState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'loaded'; rows: ScopeListRow[] };

export const useScopeListRows = ({
  objectMetadataItem,
  fieldMetadataItems,
  filters,
}: {
  objectMetadataItem: EnrichedObjectMetadataItem;
  fieldMetadataItems: FieldMetadataItem[];
  filters: Filter[];
}): ScopeListRowsState => {
  const { dateFormat, timeFormat, timeZone } = useContext(UserContext);
  const { localeCatalog } = useAtomStateValue(dateLocaleState);
  const [state, setState] = useState<ScopeListRowsState>({
    status: 'loading',
  });

  // Keyed by name, so resizing or reordering a column does not reload the list
  const servedFieldNames = fieldMetadataItems
    .filter(isServedByScope)
    .map((field) => field.name)
    .join(',');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const object = objectMetadataItem.nameSingular;

    const servedFields = objectMetadataItem.fields.filter((field) =>
      servedFieldNames.split(',').includes(field.name),
    );
    const fields = [
      ...new Set([...servedFields.map((field) => field.name), 'updatedAt']),
    ];

    const formatDate = (
      isoDate: string,
      fieldMetadataItem: FieldMetadataItem,
    ) => {
      const format =
        fieldMetadataItem.type === FieldMetadataType.DATE
          ? formatDateString
          : formatDateTimeString;

      return format({
        value: isoDate,
        timeZone,
        dateFormat,
        timeFormat,
        dateFieldSettings: fieldMetadataItem.settings ?? undefined,
        localeCatalog,
      });
    };

    const toRow = (record: FoundRecords['rows'][number]): ScopeListRow => {
      const cells = servedFields.map(
        (fieldMetadataItem) =>
          [
            fieldMetadataItem.name,
            buildScopeListCell({
              value: record[fieldMetadataItem.name],
              fieldMetadataItem,
              formatDate,
            }),
          ] as const,
      );

      return {
        id: record.id,
        updatedAt: isString(record.updatedAt) ? record.updatedAt : '',
        cellByFieldName: Object.fromEntries(cells),
        searchText: cells
          .map(([, cell]) => cell.text)
          .join(' ')
          .toLocaleLowerCase(),
      };
    };

    let rows: ScopeListRow[] = [];
    // Every record's updatedAt as last read, on screen or not, so a change is fetched once
    const knownUpdatedAtById = new Map<string, string>();
    // The newest updatedAt the server has shown for this object, never the browser's clock
    let since = new Date(0).toISOString();
    let timer: number | undefined;
    // Busy until the first load has finished, so nothing polls beside it
    let isPolling = true;

    const show = (nextRows: ScopeListRow[]) => {
      rows = nextRows;
      nextRows.forEach((row) => knownUpdatedAtById.set(row.id, row.updatedAt));
      setState({ status: 'loaded', rows });
    };

    const load = async () => {
      const [records, newest] = await Promise.all([
        findAllScopeRecords({ object, fields, filters }, signal),
        callScope(
          'records.find',
          {
            object,
            fields: ['updatedAt'],
            sort: { field: 'updatedAt', direction: 'desc' },
            limit: 1,
          },
          signal,
        ),
      ]);

      since = newestUpdatedAt(newest.rows, since);

      const heldRowById = new Map(rows.map((row) => [row.id, row]));

      show(
        records.map((record) => {
          const heldRow = heldRowById.get(record.id);

          return isDefined(heldRow) && heldRow.updatedAt === record.updatedAt
            ? heldRow
            : toRow(record);
        }),
      );
    };

    const poll = async () => {
      // IS_AFTER includes its own millisecond, so a change stamped like the newest one seen still comes back
      const from = new Date(
        Date.parse(since) - POLL_OVERLAP_IN_MS,
      ).toISOString();
      const changedSince = {
        field: 'updatedAt',
        operand: 'IS_AFTER',
        value: from,
      };

      // Every change to the object, filters aside, so a record that left the view's filters is seen too
      const changes = await callScope(
        'records.find',
        {
          object,
          fields: ['updatedAt'],
          filters: [changedSince],
          deletedSince: from,
          limit: ROWS_PER_POLL,
        },
        signal,
      );

      if (isDefined(changes.next)) {
        return load();
      }

      const changed = changes.rows.filter(
        (change) => knownUpdatedAtById.get(change.id) !== change.updatedAt,
      );
      const changedIds = new Set(changed.map((change) => change.id));
      const heldIds = new Set(rows.map((row) => row.id));
      const deletedIds = new Set(
        (changes.deleted ?? []).filter((id) => heldIds.has(id)),
      );

      const found =
        changedIds.size === 0
          ? undefined
          : await callScope(
              'records.find',
              {
                object,
                fields,
                filters: [...filters, changedSince],
                limit: ROWS_PER_POLL,
              },
              signal,
            );

      // An answer cut short cannot tell a record that left the filters from one on a later page
      if (isDefined(found?.next)) {
        return load();
      }

      const merged = mergeScopeListChanges({
        rows,
        changedIds,
        deletedIds,
        changedRecords: (found?.rows ?? []).filter((record) =>
          changedIds.has(record.id),
        ),
        toRow,
      });

      if (merged === 'reload') {
        return load();
      }

      // Seen only now: a request that failed above leaves these changes for the next poll
      since = newestUpdatedAt(changes.rows, since);
      changed.forEach(
        (change) =>
          isString(change.updatedAt) &&
          knownUpdatedAtById.set(change.id, change.updatedAt),
      );

      // Only records outside the view changed: nothing on screen to redraw
      if (
        merged.length !== rows.length ||
        merged.some((row, index) => row !== rows[index])
      ) {
        show(merged);
      }
    };

    // Polls only while the tab is visible; showing it again, or focusing the window, polls at once
    const pollNow = () => {
      if (
        isPolling ||
        signal.aborted ||
        document.visibilityState !== 'visible'
      ) {
        return;
      }

      isPolling = true;
      window.clearTimeout(timer);

      poll()
        .catch(() => undefined)
        .finally(() => {
          isPolling = false;

          if (!signal.aborted) {
            timer = window.setTimeout(pollNow, POLL_INTERVAL_IN_MS);
          }
        });
    };

    // An edit made in this browser is read back at once instead of at the next poll
    const pollOnOwnEdit = (event: Event) => {
      const { detail } =
        event as CustomEvent<ObjectRecordOperationBrowserEventDetail>;

      if (detail.objectMetadataItem.id === objectMetadataItem.id) {
        pollNow();
      }
    };

    document.addEventListener('visibilitychange', pollNow);
    window.addEventListener('focus', pollNow);
    window.addEventListener(
      OBJECT_RECORD_OPERATION_BROWSER_EVENT_NAME,
      pollOnOwnEdit,
    );

    load()
      .then(() => {
        isPolling = false;
        timer = window.setTimeout(pollNow, POLL_INTERVAL_IN_MS);
      })
      .catch(() => !signal.aborted && setState({ status: 'failed' }));

    // A view's columns can settle after the first render; drop the answer for the old ones unread
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', pollNow);
      window.removeEventListener('focus', pollNow);
      window.removeEventListener(
        OBJECT_RECORD_OPERATION_BROWSER_EVENT_NAME,
        pollOnOwnEdit,
      );
    };
  }, [
    objectMetadataItem,
    servedFieldNames,
    filters,
    dateFormat,
    timeFormat,
    timeZone,
    localeCatalog,
  ]);

  return state;
};
