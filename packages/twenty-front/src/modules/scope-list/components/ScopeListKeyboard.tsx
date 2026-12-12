import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Key } from 'ts-key-enum';
import { useDebounce } from 'use-debounce';
import { isDefined } from 'twenty-shared/utils';

import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useResetRecordSelection } from '@/object-record/record-selection/hooks/useResetRecordSelection';
import { useSelectAllRecords } from '@/object-record/record-selection/hooks/useSelectAllRecords';
import { useToggleRecordSelection } from '@/object-record/record-selection/hooks/useToggleRecordSelection';
import { useRecordTableMoveFocusedCell } from '@/object-record/record-table/hooks/useRecordTableMoveFocusedCell';
import { useRecordTableMoveFocusedRow } from '@/object-record/record-table/hooks/useRecordTableMoveFocusedRow';
import { ScopeListCellEditor } from '@/scope-list/components/ScopeListCellEditor';
import {
  ScopeListRecordReadEffect,
  type ScopeListRead,
} from '@/scope-list/components/ScopeListRecordReadEffect';
import {
  useScopeListFocus,
  type ScopeListWindow,
} from '@/scope-list/hooks/useScopeListFocus';
import { SCOPE_LIST_ROW_HEIGHT } from '@/scope-list/constants/ScopeListRowHeight';
import { isScopeListTargetVisible } from '@/scope-list/utils/isScopeListTargetVisible';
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
    focusRecordTableRow,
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
  const click = isDefined(editedCell?.key) ? undefined : editedCell;
  const row = click
    ? props.rows.find((item) => item.id === click.recordId)
    : props.rows[rowIndex];
  // Unchanged rows keep their identity through polls. A replacement needs a fresh read.
  const [restedRow] = useDebounce(row, 120);
  const [ready, setReady] = useState<ScopeListRead>();
  const waitingForClick = isDefined(click) && ready?.click !== click;

  // Tab can leave a button or link focused after its panel leaves Twenty's focus stack.
  const ownsTarget = (target: EventTarget | null) =>
    target === scroller ||
    target === document.body ||
    target === document.documentElement ||
    target === document;
  const options = {
    enableOnFormTags: false,
    enableOnContentEditable: false,
    ignoreEventWhen: (event: KeyboardEvent) =>
      isDefined(editedCell) ||
      !ownsTarget(event.target) ||
      !ownsTarget(document.activeElement),
  };

  const editorFocus = useRef<Element>(null);
  // The parent restores scroll in a layout effect after a poll. Only the final rectangle matters.
  useEffect(() => {
    if (!isDefined(recordId) && !editedCell) return;
    const target =
      editedCell?.element ??
      scroller.querySelector<HTMLElement>('[data-scope-focus]');
    const cancel = () => {
      if (editedCell) onEditDone(editedCell);
      leave();
    };
    // Click-outside commits on click, after the browser has already transferred focus on mousedown.
    let clicking = false;
    const pointerDown = (event: PointerEvent) => {
      if (event.target === scroller) return;
      if (editedCell && !waitingForClick) clicking = true;
      else cancel();
    };
    const pointerUp = () => {
      clicking = false;
    };
    const check = (event?: Event) => {
      if (clicking && event?.type === 'focusin') return;
      const outside = (element: EventTarget | null) =>
        !ownsTarget(element) && element !== editorFocus.current;
      if (
        !target ||
        !isScopeListTargetVisible(props, target) ||
        (event && (outside(event.target) || outside(document.activeElement)))
      ) {
        // A key can beat scroll/resize delivery. Unmount before the input's own hotkeys run.
        if (event?.type === 'keydown') flushSync(cancel);
        else cancel();
      }
    };
    check();
    scroller.addEventListener('scroll', check);
    document.addEventListener('focusin', check);
    document.addEventListener('keydown', check, true);
    document.addEventListener('pointerdown', pointerDown, true);
    document.addEventListener('pointerup', pointerUp, true);
    return () => {
      scroller.removeEventListener('scroll', check);
      document.removeEventListener('focusin', check);
      document.removeEventListener('keydown', check, true);
      document.removeEventListener('pointerdown', pointerDown, true);
      document.removeEventListener('pointerup', pointerUp, true);
    };
  });

  const handleKey = (event: KeyboardEvent) => {
    const { key, ctrlKey, metaKey, shiftKey } = event;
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
      else if (isDefined(recordId)) moveFocusedRow(direction);
      else if (props.rows.length)
        focusRecordTableRow(
          Math.floor(scroller.scrollTop / SCOPE_LIST_ROW_HEIGHT),
        );
      return;
    }
    if (key === Key.ArrowLeft || key === Key.ArrowRight) {
      moveFocus(key === Key.ArrowLeft ? 'left' : 'right');
      return;
    }
    if (!isDefined(recordId)) return;
    const element = scroller.querySelector<HTMLElement>('[data-scope-focus]');
    if (!isDefined(element)) return;

    if (ctrlKey || metaKey) {
      openRecordInSidePanel({
        objectNameSingular,
        recordId,
        isNewRecord: false,
      });
    } else if (!cell && key.toLowerCase() === 'x') {
      toggleRecordSelection({ recordId, shouldSelectRange: shiftKey });
    } else if (!cell) {
      focusRecordTableCell({ row: rowIndex, column: 0 });
    } else if (ready?.row === row) {
      // The next key belongs to the real input, including its caret, selection and mask.
      flushSync(() =>
        onCellClick({
          recordId,
          columnIndex,
          element,
          isOnChip: false,
          fieldMetadataItemId: columns[columnIndex].fieldMetadataItem.id,
          key,
        }),
      );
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
      ...(isDefined(recordId) ? [Key.Enter] : []),
      ...(isDefined(recordId) && !cell
        ? ['x', 'shift+x', 'ctrl+enter', 'meta+enter']
        : []),
    ],
    focusId,
    callback: handleKey,
    dependencies: [handleKey],
    options,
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
    options: { ...options, preventDefault: false },
  });

  return (
    <>
      {row &&
        (waitingForClick || (row === restedRow && ready?.row !== row)) && (
          <ScopeListRecordReadEffect
            row={row}
            click={click}
            onReady={(read) => {
              if (
                click &&
                (!ownsTarget(document.activeElement) ||
                  !isScopeListTargetVisible(props, click.element))
              )
                return onEditDone(click);
              setReady(read);
            }}
            onError={onEditDone}
          />
        )}
      {isDefined(editedCell) && !waitingForClick && (
        // React focus events follow the editor through both its floating portal and nested pickers.
        <div
          style={{ display: 'contents' }}
          onFocusCapture={(event) => {
            editorFocus.current = event.target;
          }}
          onBlurCapture={() => {
            editorFocus.current = null;
          }}
        >
          <ScopeListCellEditor
            key={`${editedCell.recordId}:${editedCell.fieldMetadataItemId}`}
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
        </div>
      )}
    </>
  );
};
