import { useLayoutEffect, useState } from 'react';
import { Key } from 'ts-key-enum';
import { isDefined } from 'twenty-shared/utils';

import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useResetRecordSelection } from '@/object-record/record-selection/hooks/useResetRecordSelection';
import { useSelectAllRecords } from '@/object-record/record-selection/hooks/useSelectAllRecords';
import { useToggleRecordSelection } from '@/object-record/record-selection/hooks/useToggleRecordSelection';
import { RECORD_TABLE_COLUMN_CHECKBOX_WIDTH } from '@/object-record/record-table/constants/RecordTableColumnCheckboxWidth';
import { useRecordTableMoveFocusedCell } from '@/object-record/record-table/hooks/useRecordTableMoveFocusedCell';
import { useRecordTableMoveFocusedRow } from '@/object-record/record-table/hooks/useRecordTableMoveFocusedRow';
import {
  ScopeListCellEditor,
  hasScopeListCellEditorOpened,
} from '@/scope-list/components/ScopeListCellEditor';
import { SCOPE_LIST_ROW_HEIGHT } from '@/scope-list/constants/ScopeListRowHeight';
import {
  useScopeListFocus,
  type ScopeListWindow,
} from '@/scope-list/hooks/useScopeListFocus';
import { type ScopeListCellClick } from '@/scope-list/types/ScopeListCellClick';
import { useOpenRecordInSidePanel } from '@/side-panel/hooks/useOpenRecordInSidePanel';
import { useHotkeysOnFocusedElement } from '@/ui/utilities/hotkey/hooks/useHotkeysOnFocusedElement';
import { isNonTextWritingKey } from '@/ui/utilities/hotkey/utils/isNonTextWritingKey';

type ScopeListKeyboardProps = ScopeListWindow & {
  editedCell?: ScopeListCellClick;
  onCellClick: (cell: ScopeListCellClick) => void;
  onEditDone: (cell: ScopeListCellClick) => void;
};

export const ScopeListKeyboard = (props: ScopeListKeyboardProps) => {
  const { columns, scroller, editedCell, onCellClick, onEditDone } = props;
  const { recordIndexId, objectNameSingular } = useRecordIndexContextOrThrow();
  const {
    focusId,
    cell,
    rowIndex,
    columnIndex,
    recordId,
    leave,
    focusRecordTableCell,
    restoreRecordTableRowFocusFromCellPosition,
  } = useScopeListFocus(props);
  const { moveFocusedRow } = useRecordTableMoveFocusedRow(recordIndexId);
  const { moveFocus } = useRecordTableMoveFocusedCell(
    recordIndexId,
    columns.length,
  );
  const { resetRecordSelection } = useResetRecordSelection();
  const { toggleRecordSelection } = useToggleRecordSelection();
  const { selectAllRecords } = useSelectAllRecords();
  const { openRecordInSidePanel } = useOpenRecordInSidePanel();
  const [draft, setDraft] = useState<string>();

  useLayoutEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (event.target === scroller) return;
      if (isDefined(editedCell) && hasScopeListCellEditorOpened(editedCell))
        return;
      if (isDefined(editedCell)) onEditDone(editedCell);
      leave();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () =>
      document.removeEventListener('pointerdown', onPointerDown, true);
  }, [scroller, editedCell, onEditDone, leave]);

  const handleKey = (event: KeyboardEvent) => {
    const { key, ctrlKey, metaKey, shiftKey } = event;
    if (isDefined(editedCell) && !hasScopeListCellEditorOpened(editedCell)) {
      // The record may still be on the wire when the next character arrives.
      if (editedCell.focusId === focusId && isDefined(draft)) {
        if (key === Key.Backspace) return setDraft(draft.slice(0, -1));
        if (!ctrlKey && !metaKey && !isNonTextWritingKey(key))
          return setDraft(draft + key);
        if (key === Key.Delete || key === Key.Enter) return;
      }
      onEditDone(editedCell);
      if (key === Key.Escape) return;
    }
    if ((ctrlKey || metaKey) && key !== Key.Enter) return selectAllRecords();
    if (key === Key.Escape) {
      if (cell) restoreRecordTableRowFocusFromCellPosition();
      else {
        leave();
        resetRecordSelection();
      }
      return;
    }
    if (
      key === Key.ArrowDown ||
      key === Key.ArrowUp ||
      (key === Key.Enter && shiftKey)
    ) {
      const direction = key === Key.ArrowDown ? 'down' : 'up';
      if (cell) moveFocus(direction);
      else moveFocusedRow(direction);
      return;
    }
    if (key === Key.ArrowLeft || key === Key.ArrowRight) {
      moveFocus(key === Key.ArrowLeft ? 'left' : 'right');
      return;
    }
    if (!isDefined(recordId)) return;
    const element = scroller.querySelector<HTMLElement>('[data-scope-focus]');
    if (
      element?.closest<HTMLElement>('[data-scope-list-row]')?.dataset
        .scopeListRow !== recordId
    )
      return;
    const rect = element.getBoundingClientRect();
    const viewport = scroller.getBoundingClientRect();
    if (
      rect.bottom <= viewport.top + SCOPE_LIST_ROW_HEIGHT ||
      rect.top >= viewport.bottom
    )
      return;

    if (ctrlKey || metaKey) {
      openRecordInSidePanel({
        objectNameSingular,
        recordId,
        isNewRecord: false,
      });
    } else if (
      key.toLowerCase() === 'x' &&
      !event.altKey &&
      (!cell || !shiftKey)
    ) {
      toggleRecordSelection({ recordId, shouldSelectRange: shiftKey });
    } else if (!cell) {
      focusRecordTableCell({ row: rowIndex, column: 0 });
    } else {
      const frozen =
        columns[0].width +
        (props.isSelecting ? RECORD_TABLE_COLUMN_CHECKBOX_WIDTH : 0);
      if (
        columnIndex > 0 &&
        (rect.right <= viewport.left + frozen || rect.left >= viewport.right)
      )
        return;
      setDraft(isNonTextWritingKey(key) ? undefined : key);
      onCellClick({
        recordId,
        columnIndex,
        element,
        isOnChip: false,
        fieldMetadataItemId: columns[columnIndex].fieldMetadataItem.id,
        key,
        focusId,
      });
    }
  };

  useHotkeysOnFocusedElement({
    keys: [
      Key.ArrowUp,
      Key.ArrowDown,
      Key.Escape,
      'ctrl+a',
      'meta+a',
      ...(!cell
        ? ['shift+enter']
        : [Key.ArrowLeft, Key.ArrowRight, Key.Delete, Key.Backspace]),
      ...(isDefined(recordId) ? ['x', Key.Enter] : []),
      ...(isDefined(recordId) && !cell
        ? ['shift+x', 'ctrl+enter', 'meta+enter']
        : []),
    ],
    focusId,
    callback: handleKey,
    dependencies: [handleKey],
    options: { enableOnFormTags: false, enableOnContentEditable: false },
  });

  useHotkeysOnFocusedElement({
    keys: ['*'],
    focusId,
    callback: (event) => {
      if (
        !cell ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        isNonTextWritingKey(event.key)
      )
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      handleKey(event);
    },
    dependencies: [cell, handleKey],
    options: {
      preventDefault: false,
      enableOnFormTags: false,
      enableOnContentEditable: false,
    },
  });

  return isDefined(editedCell) ? (
    <ScopeListCellEditor
      key={`${editedCell.recordId}:${editedCell.fieldMetadataItemId}`}
      initialValue={isDefined(editedCell.focusId) ? draft : undefined}
      cell={editedCell}
      onDone={onEditDone}
      onMoveFocus={(direction) => {
        // The editor moves synchronously on close, before the uncovered cell can follow a reordered row.
        if (rowIndex < 0 || columnIndex < 0) return;
        if (cell?.row !== rowIndex || cell.column !== columnIndex) {
          focusRecordTableCell({ row: rowIndex, column: columnIndex });
        }
        moveFocus(direction);
      }}
    />
  ) : null;
};
