import { isString } from '@sniptt/guards';
import { useContext, useEffect, useState } from 'react';
import { FieldMetadataType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { OBJECT_RECORD_OPERATION_BROWSER_EVENT_NAME } from '@/browser-event/constants/ObjectRecordOperationBrowserEventName';
import { type ObjectRecordOperationBrowserEventDetail } from '@/browser-event/types/ObjectRecordOperationBrowserEventDetail';
import { dateLocaleState } from '@/localization/states/dateLocaleState';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { formatDateString } from '@/object-record/record-field/ui/utils/formatDateString';
import { formatDateTimeString } from '@/object-record/record-field/ui/utils/formatDateTimeString';
import { getTargetObjectMetadataIdsFromField } from '@/object-record/record-field/ui/utils/junction/getTargetObjectMetadataIdsFromField';
import { resolveJunctionConfig } from '@/object-record/record-field/ui/utils/junction/resolveJunctionConfig';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { buildScopeListCell } from '@/scope-list/utils/buildScopeListCell';
import { callScope, ScopeForbiddenError } from '@/scope-list/utils/callScope';
import {
  findAllScopeRecords,
  MOST_ANSWERS_PER_LIST,
  ScopeListTooLargeError,
} from '@/scope-list/utils/findAllScopeRecords';
import { mergeScopeListChanges } from '@/scope-list/utils/mergeScopeListChanges';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { UserContext } from '@/users/contexts/UserContext';
import { type Filter, type FoundRecords } from '~/generated/scope';

const POLL_INTERVAL_IN_MS = 5_000;
const RELATION_POLL_INTERVAL_IN_MS = 60_000;
// Each poll looks this far back past the last read, for a write whose transaction committed after that read began
const POLL_OVERLAP_IN_MS = 10_000;
const ROWS_PER_POLL = 2000;
// About four screens: small enough to answer at once on the largest lists
const ROWS_IN_FIRST_ANSWER = 100;

export type ScopeListRowsState =
  | { status: 'loading' }
  | { status: 'failed'; request: string }
  | {
      status: 'loaded';
      rows: ScopeListRow[];
      revision: number;
      isComplete: boolean;
      filterKey: string;
    };

const LOADING: ScopeListRowsState = { status: 'loading' };

export const useScopeListRows = ({
  objectMetadataItem,
  fieldMetadataItems,
  extraFields = [],
  filters,
  isSorted = false,
}: {
  objectMetadataItem: EnrichedObjectMetadataItem;
  fieldMetadataItems: FieldMetadataItem[];
  extraFields?: FieldMetadataItem[];
  filters: Filter[];
  isSorted?: boolean;
}): ScopeListRowsState => {
  const { dateFormat, timeFormat, timeZone } = useContext(UserContext);
  const { objectMetadataItems } = useObjectMetadataItems();
  const { localeCatalog } = useAtomStateValue(dateLocaleState);
  const [state, setState] = useState<ScopeListRowsState>(LOADING);

  // Keyed by name, so resizing or reordering a column does not reload the list
  const drawn = new Set(fieldMetadataItems.map((field) => field.name));
  const fieldNames = [...drawn].join(',');
  const hidden = extraFields
    .map((field) => field.name)
    .filter((name) => !drawn.has(name))
    .join(',');
  const filterKey = `${objectMetadataItem.nameSingular}:${JSON.stringify(filters)}`;
  const request = `${filterKey}:${fieldNames}:${hidden}`;
  // A column change keeps the same records. A filter change must withdraw the old rows before another tick.
  const current =
    state.status === 'loaded' && state.filterKey !== filterKey
      ? LOADING
      : state;
  const hasRows = current.status === 'loaded' && current.rows.length > 0;
  // A failed request leaves the view on the table until the view asks for other fields or filters
  const hasFailed = state.status === 'failed' && state.request === request;

  useEffect(() => {
    if (hasFailed) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const object = objectMetadataItem.nameSingular;

    const viewFields = objectMetadataItem.fields.filter(
      (field) =>
        drawn.has(field.name) || hidden.split(',').includes(field.name),
    );
    const fields = [
      ...new Set([...viewFields.map((field) => field.name), 'updatedAt']),
    ];
    // An edit to a related record changes this list's cells but not its records' updatedAt
    // Through a join object (a note's targets) the cells also show the records it points at, as the table finds them
    const relatedObjectIds = new Set(
      viewFields.flatMap((field) => {
        if (!isDefined(field.relation)) {
          return [];
        }

        const junctionConfig = resolveJunctionConfig({
          settings: field.settings,
          relationObjectMetadataId: field.relation.targetObjectMetadata.id,
          relationTargetFieldMetadataId: field.relation.targetFieldMetadata.id,
          sourceObjectMetadataId: objectMetadataItem.id,
          objectMetadataItems,
        });

        return [
          field.relation.targetObjectMetadata.id,
          ...(junctionConfig?.targetFields ?? []).flatMap(
            getTargetObjectMetadataIdsFromField,
          ),
        ];
      }),
    );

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
      readById.set(record.id, JSON.stringify(record));

      const cells = viewFields.map(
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
          .filter(([name]) => drawn.has(name))
          .map(([, cell]) => cell.text)
          .join(' ')
          .toLocaleLowerCase(),
      };
    };

    let rows: ScopeListRow[] = [];
    let loaded = false;
    // Each row's record as read, so a reload redraws a row whose related records changed
    const readById = new Map<string, string>();
    // Every record's updatedAt as last read, on screen or not, so a change is fetched once
    const knownUpdatedAtById = new Map<string, string>();
    // The database's time of the last read it was caught up to, never the browser's clock; it stamps updatedAt too
    let since = new Date(0).toISOString();
    let relatedSince = since;
    let timer: number | undefined;
    // Busy until the first load has finished, so nothing polls beside it
    let isPolling = true;
    let isReloadDue = false;
    let isPollDue = false;

    const show = (nextRows: ScopeListRow[], isComplete = true) => {
      // Reloads reuse unchanged rows too. An idle poll must not restart a search.
      if (
        loaded &&
        nextRows.length === rows.length &&
        nextRows.every((row, index) => row === rows[index])
      ) {
        return;
      }

      rows = nextRows;
      loaded = isComplete;
      nextRows.forEach((row) => knownUpdatedAtById.set(row.id, row.updatedAt));
      // The pages of the first load share one search.
      setState((previous) => ({
        status: 'loaded',
        rows: nextRows,
        isComplete,
        filterKey,
        revision:
          previous.status === 'loaded'
            ? previous.revision + Number(previous.isComplete)
            : 0,
      }));
    };

    const load = async (relatedFrom?: string) => {
      // Short: a long value comes back as the list draws it, a rich text only up to its first line
      const { rows: records, asOf } = await findAllScopeRecords(
        { object, fields, filters, short: true, relatedSince: relatedFrom },
        signal,
        MOST_ANSWERS_PER_LIST,
      );
      relatedSince = asOf;
      if (isDefined(relatedFrom) && records.length === 0) return;

      const heldRowById = new Map(rows.map((row) => [row.id, row]));
      const refreshed = records.map((record) => {
        const heldRow = heldRowById.get(record.id);

        return isDefined(heldRow) &&
          readById.get(record.id) === JSON.stringify(record)
          ? heldRow
          : toRow(record);
      });
      if (isDefined(relatedFrom)) {
        const byId = new Map(refreshed.map((row) => [row.id, row]));
        show(rows.map((row) => byId.get(row.id) ?? row));
      } else {
        show(refreshed);
        since = asOf;
      }
    };

    const poll = async () => {
      if (isReloadDue) {
        isReloadDue = false;

        return load().catch((error) => {
          isReloadDue = true;
          throw error;
        });
      }

      const from = new Date(
        Date.parse(since) - POLL_OVERLAP_IN_MS,
      ).toISOString();
      const changedSince = {
        field: 'updatedAt',
        operand: 'IS_AFTER',
        value: from,
      };

      // Every change to the object, filters aside, so a record that left the view's filters is seen too.
      // Read in full: after a burst, the changes still inside the overlap are known and cost no reload.
      const changes = await findAllScopeRecords(
        {
          object,
          fields: ['updatedAt'],
          filters: [changedSince],
          deletedSince: from,
        },
        signal,
      );

      // records.find caps deleted ids separately, without a cursor. Advancing since could strand deleted rows.
      if (changes.deleted?.length === ROWS_PER_POLL) {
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
                short: true,
              },
              signal,
            );

      // An answer cut short cannot tell a record that left the filters from one on a later page
      const merged = isDefined(found?.next)
        ? 'reload'
        : mergeScopeListChanges({
            rows,
            changedIds,
            deletedIds,
            changedRecords: (found?.rows ?? []).filter((record) =>
              changedIds.has(record.id),
            ),
            toRow,
          });

      if (merged === 'reload') {
        await load();
      } else {
        since = changes.asOf;
        show(merged);
      }

      // Seen only now: a request that failed above leaves these changes for the next poll
      changed.forEach(
        (change) =>
          isString(change.updatedAt) &&
          knownUpdatedAtById.set(change.id, change.updatedAt),
      );

      // A rename changes the target's updatedAt. Use the same database clock and overlap.
      if (
        relatedObjectIds.size > 0 &&
        Date.parse(since) - Date.parse(relatedSince) >=
          RELATION_POLL_INTERVAL_IN_MS
      ) {
        await load(
          new Date(Date.parse(relatedSince) - POLL_OVERLAP_IN_MS).toISOString(),
        );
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
      isPollDue = false;
      window.clearTimeout(timer);

      // A related edit that arrived during this poll is read at once; a failure waits for the next poll, except when
      // the list has outgrown the browser or a role change requires Twenty to enforce row permissions
      poll()
        .then(
          () => (isReloadDue || isPollDue ? 0 : POLL_INTERVAL_IN_MS),
          (error) => {
            if (
              !(error instanceof ScopeListTooLargeError) &&
              !(error instanceof ScopeForbiddenError)
            ) {
              return POLL_INTERVAL_IN_MS;
            }

            if (!signal.aborted) {
              setState({ status: 'failed', request });
            }
          },
        )
        .then((delay) => {
          isPolling = false;

          if (isDefined(delay) && !signal.aborted) {
            timer = window.setTimeout(pollNow, delay);
          }
        });
    };

    // An edit made in this browser is read back at once instead of at the next poll
    const pollOnOwnEdit = (event: Event) => {
      const { detail } =
        event as CustomEvent<ObjectRecordOperationBrowserEventDetail>;

      if (relatedObjectIds.has(detail.objectMetadataItem.id)) {
        isReloadDue = true;
      }

      if (
        isReloadDue ||
        detail.objectMetadataItem.id === objectMetadataItem.id
      ) {
        isPollDue = true;
        pollNow();
      }
    };

    document.addEventListener('visibilitychange', pollNow);
    window.addEventListener('focus', pollNow);
    window.addEventListener(
      OBJECT_RECORD_OPERATION_BROWSER_EVENT_NAME,
      pollOnOwnEdit,
    );

    // Only an empty, unsorted list can grow page by page without moving rows or dropping ticks.
    const loadFirst = async () => {
      const { asOf } = await findAllScopeRecords(
        { object, fields, filters, short: true },
        signal,
        MOST_ANSWERS_PER_LIST,
        {
          firstLimit: ROWS_IN_FIRST_ANSWER,
          onAnswer: (records, isLast) =>
            show([...rows, ...records.map(toRow)], isLast),
        },
      );
      since = asOf;
      relatedSince = asOf;
    };

    (isSorted || hasRows ? load() : loadFirst())
      .then(() => {
        isPolling = false;
        timer = window.setTimeout(pollNow, isPollDue ? 0 : POLL_INTERVAL_IN_MS);
      })
      .catch(() => !signal.aborted && setState({ status: 'failed', request }));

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
    // Neither sorting nor receiving rows should restart the request.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [
    objectMetadataItem,
    objectMetadataItems,
    fieldNames,
    filters,
    filterKey,
    request,
    hasFailed,
    dateFormat,
    timeFormat,
    timeZone,
    localeCatalog,
  ]);

  return current.status === 'failed' && !hasFailed ? LOADING : current;
};
