import { useStore } from 'jotai';
import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Key } from 'ts-key-enum';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';

import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useResetRecordSelection } from '@/object-record/record-selection/hooks/useResetRecordSelection';
import { useSelectAllRecords } from '@/object-record/record-selection/hooks/useSelectAllRecords';
import { useToggleRecordSelection } from '@/object-record/record-selection/hooks/useToggleRecordSelection';
import { useRecordTableMoveFocusedCell } from '@/object-record/record-table/hooks/useRecordTableMoveFocusedCell';
import { useRecordTableMoveFocusedRow } from '@/object-record/record-table/hooks/useRecordTableMoveFocusedRow';
import {
  ScopeListCellEditor,
  hasScopeListCellEditorOpened,
} from '@/scope-list/components/ScopeListCellEditor';
import {
  useScopeListFocus,
  type ScopeListWindow,
} from '@/scope-list/hooks/useScopeListFocus';
import { SCOPE_LIST_ROW_HEIGHT } from '@/scope-list/constants/ScopeListRowHeight';
import { isScopeListTargetVisible } from '@/scope-list/utils/isScopeListTargetVisible';
import { type ScopeListCellClick } from '@/scope-list/types/ScopeListCellClick';
import { useOpenRecordInSidePanel } from '@/side-panel/hooks/useOpenRecordInSidePanel';
import { currentFocusIdSelector } from '@/ui/utilities/focus/states/currentFocusIdSelector';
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
  const [draft, setDraft] = useState<string>();
  const store = useStore();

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
      !ownsTarget(event.target) || !ownsTarget(document.activeElement),
  };

  const editorFocus = useRef<Element>(null);
  const isCurrentTarget = (target: ScopeListCellClick) =>
    ownsTarget(document.activeElement) &&
    isScopeListTargetVisible(props, target.element) &&
    (!isDefined(target.key) ||
      (target.recordId === recordId &&
        target.fieldMetadataItemId ===
          columns[columnIndex]?.fieldMetadataItem.id &&
        store.get(currentFocusIdSelector.atom) === focusId &&
        target.element.hasAttribute('data-scope-focus')));

  useLayoutEffect(() => {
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
      if (editedCell && hasScopeListCellEditorOpened(editedCell))
        clicking = true;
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
    const observer = new ResizeObserver(() => check());
    observer.observe(scroller);
    scroller.addEventListener('scroll', check);
    document.addEventListener('focusin', check);
    document.addEventListener('keydown', check, true);
    document.addEventListener('pointerdown', pointerDown, true);
    document.addEventListener('pointerup', pointerUp, true);
    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', check);
      document.removeEventListener('focusin', check);
      document.removeEventListener('keydown', check, true);
      document.removeEventListener('pointerdown', pointerDown, true);
      document.removeEventListener('pointerup', pointerUp, true);
    };
  });

  const handleKey = (event: KeyboardEvent) => {
    const { key, ctrlKey, metaKey, shiftKey } = event;
    if (isDefined(editedCell) && !hasScopeListCellEditorOpened(editedCell)) {
      // The record may still be on the wire when the next character arrives.
      if (isDefined(editedCell.key) && isDefined(draft)) {
        if (key === Key.Backspace) return setDraft(draft.slice(0, -1));
        if (!ctrlKey && !metaKey && !isNonTextWritingKey(key))
          return setDraft(draft + key);
        if (key === Key.Delete || key === Key.Enter) return;
      }
      onEditDone(editedCell);
      // A cancelled draft may yield to navigation, but Backspace must never become a clear.
      if (!key.startsWith(doNotTranslate('Arrow'))) return;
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
    } else {
      setDraft(isNonTextWritingKey(key) ? undefined : key);
      onCellClick({
        recordId,
        columnIndex,
        element,
        isOnChip: false,
        fieldMetadataItemId: columns[columnIndex].fieldMetadataItem.id,
        key,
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

  return isDefined(editedCell) ? (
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
        initialValue={isDefined(editedCell.key) ? draft : undefined}
        isCurrentTarget={isCurrentTarget}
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
  ) : null;
};
