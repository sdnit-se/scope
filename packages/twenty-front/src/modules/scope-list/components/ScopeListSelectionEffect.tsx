import { useAtomValue, useStore } from 'jotai';
import { useLayoutEffect } from 'react';

import { getObjectTypename } from '@/object-record/cache/utils/getObjectTypename';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useChangeRecordSelection } from '@/object-record/record-selection/hooks/useChangeRecordSelection';
import { useResetRecordSelection } from '@/object-record/record-selection/hooks/useResetRecordSelection';
import { useSelectAllRecords } from '@/object-record/record-selection/hooks/useSelectAllRecords';
import { recordSelectionRangeComponentState } from '@/object-record/record-selection/states/recordSelectionRangeComponentState';
import { selectedRecordIdsComponentSelector } from '@/object-record/record-selection/states/selectors/selectedRecordIdsComponentSelector';
import { useUpsertRecordsInStore } from '@/object-record/record-store/hooks/useUpsertRecordsInStore';
import { scopeListRecordIdsComponentState } from '@/scope-list/states/scopeListRecordIdsComponentState';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { SIDE_PANEL_FOCUS_ID } from '@/side-panel/constants/SidePanelFocusId';
import { PageFocusId } from '@/types/PageFocusId';
import { useWorkspaceSurface } from '@/ui/layout/hooks/useWorkspaceSurface';
import { useHotkeysOnFocusedElement } from '@/ui/utilities/hotkey/hooks/useHotkeysOnFocusedElement';

type ScopeListSelectionEffectProps = {
  rows: ScopeListRow[];
};

export const ScopeListSelectionEffect = ({
  rows,
}: ScopeListSelectionEffectProps) => {
  const { recordIndexId, objectNameSingular } = useRecordIndexContextOrThrow();
  const store = useStore();
  const surface = useWorkspaceSurface();
  const listIds = scopeListRecordIdsComponentState.atomFamily({
    instanceId: recordIndexId,
  });
  const selection = selectedRecordIdsComponentSelector.selectorFamily({
    instanceId: recordIndexId,
  });
  const selectedIds = useAtomValue(selection);
  const { resetRecordSelection } = useResetRecordSelection();
  const changeRecordSelection = useChangeRecordSelection();
  const { selectAllRecords } = useSelectAllRecords();
  const { upsertRecordsInStore } = useUpsertRecordsInStore();

  // The table's "all" includes server matches the list's text search may never show.
  useLayoutEffect(() => {
    resetRecordSelection();

    return () => {
      resetRecordSelection();
      store.set(listIds, undefined);
    };
  }, [store, listIds, resetRecordSelection]);

  useLayoutEffect(() => {
    const ids = rows.map((row) => row.id);
    const shown = new Set(ids);
    const previous = new Set(store.get(listIds));
    const selected = store.get(selection);

    const range = recordSelectionRangeComponentState.atomFamily({
      instanceId: recordIndexId,
    });
    const anchor = store.get(range)?.anchorRecordId;

    if (anchor && !shown.has(anchor)) {
      store.set(range, null);
    }

    // A row that leaves and later returns must not bring its old tick back.
    changeRecordSelection({
      unselect: [
        ...selected.filter((id) => !shown.has(id)),
        ...ids.filter((id) => !previous.has(id)),
      ],
    });
    store.set(listIds, ids);
  }, [store, listIds, selection, recordIndexId, rows, changeRecordSelection]);

  // Favourites and merge read identities from the record store. Shortened cell values must not overwrite edits there.
  useLayoutEffect(() => {
    if (selectedIds.length > 0) {
      upsertRecordsInStore({
        partialRecords: selectedIds.map((id) => ({
          id,
          __typename: getObjectTypename(objectNameSingular),
        })),
        recordGqlFields: { id: true },
      });
    }
  }, [selectedIds, objectNameSingular, upsertRecordsInStore]);

  useHotkeysOnFocusedElement({
    keys: ['ctrl+a', 'meta+a'],
    callback: selectAllRecords,
    focusId:
      surface.type === 'side-panel'
        ? SIDE_PANEL_FOCUS_ID
        : PageFocusId.RecordIndex,
    dependencies: [selectAllRecords],
    options: { enableOnFormTags: false },
  });

  return null;
};
