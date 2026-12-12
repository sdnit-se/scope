import { useAtomValue, useStore } from 'jotai';
import { useContext, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Key } from 'ts-key-enum';
import { isDefined } from 'twenty-shared/utils';

import { getBasePathToShowPage } from '@/object-metadata/utils/getBasePathToShowPage';
import { useIsRecordReadOnly } from '@/object-record/read-only/hooks/useIsRecordReadOnly';
import { FieldContext } from '@/object-record/record-field/ui/contexts/FieldContext';
import { useClearField } from '@/object-record/record-field/ui/hooks/useClearField';
import { useIsFieldClearable } from '@/object-record/record-field/ui/hooks/useIsFieldClearable';
import { useToggleEditOnlyInput } from '@/object-record/record-field/ui/hooks/useToggleEditOnlyInput';
import { RecordFieldComponentInstanceContext } from '@/object-record/record-field/ui/states/contexts/RecordFieldComponentInstanceContext';
import { isFieldBoolean } from '@/object-record/record-field/ui/types/guards/isFieldBoolean';
import { isFieldInputOnly } from '@/object-record/record-field/ui/types/guards/isFieldInputOnly';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useRecordRestrictedFieldNames } from '@/object-record/record-store/hooks/useRecordRestrictedFieldNames';
import { RecordTableComponentInstance } from '@/object-record/record-table/components/RecordTableComponentInstance';
import { RecordTableContextProvider } from '@/object-record/record-table/components/RecordTableContextProvider';
import { TABLE_Z_INDEX } from '@/object-record/record-table/constants/TableZIndex';
import { RecordTableBodyContextValueProvider } from '@/object-record/record-table/contexts/RecordTableBodyContext';
import { RecordTableCellContext } from '@/object-record/record-table/contexts/RecordTableCellContext';
import { useRecordTableContextOrThrow } from '@/object-record/record-table/contexts/RecordTableContext';
import { RecordTableRowContextProvider } from '@/object-record/record-table/contexts/RecordTableRowContext';
import { RecordTableCellEditMode } from '@/object-record/record-table/record-table-cell/components/RecordTableCellEditMode';
import { RecordTableCellFieldContextWrapper } from '@/object-record/record-table/record-table-cell/components/RecordTableCellFieldContextWrapper';
import { RecordTableCellFieldInput } from '@/object-record/record-table/record-table-cell/components/RecordTableCellFieldInput';
import { RecordTableCellHoveredPortalContent } from '@/object-record/record-table/record-table-cell/components/RecordTableCellHoveredPortalContent';
import { RecordTableCellPortalRootContainer } from '@/object-record/record-table/record-table-cell/components/RecordTableCellPortalRootContainer';
import { useCloseRecordTableCell } from '@/object-record/record-table/record-table-cell/hooks/internal/useCloseRecordTableCell';
import { useOpenRecordTableCellFromCell } from '@/object-record/record-table/record-table-cell/hooks/useOpenRecordTableCellFromCell';
import { useOpenRecordTableCell } from '@/object-record/record-table/record-table-cell/hooks/useOpenRecordTableCell';
import { recordTableCellEditModePositionComponentState } from '@/object-record/record-table/states/recordTableCellEditModePositionComponentState';
import { recordTableRowIndexOfRecordComponentFamilySelector } from '@/object-record/record-table/states/selectors/recordTableRowIndexOfRecordComponentFamilySelector';
import { type MoveFocusDirection } from '@/object-record/record-table/types/MoveFocusDirection';

import { type ScopeListCellClick } from '@/scope-list/types/ScopeListCellClick';
import { useAvailableComponentInstanceIdOrThrow } from '@/ui/utilities/state/component-state/hooks/useAvailableComponentInstanceIdOrThrow';
import { useAtomComponentFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentFamilySelectorValue';
import { useAtomComponentStateCallbackState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateCallbackState';
import { FieldMetadataType } from '~/generated-metadata/graphql';

// These are the types useInitDraftValue can seed from a keystroke. Other editors start with the saved value.
const TYPED_DRAFT_TYPES = [
  FieldMetadataType.TEXT,
  FieldMetadataType.FULL_NAME,
  FieldMetadataType.NUMBER,
  FieldMetadataType.CURRENCY,
  FieldMetadataType.EMAILS,
  FieldMetadataType.DATE_TIME,
  FieldMetadataType.RELATION,
  FieldMetadataType.UUID,
];

type ScopeListCellEditorProps = {
  cell: ScopeListCellClick;
  onMoveFocus: (direction: MoveFocusDirection) => void;
  // Names its click, so a click that has since been replaced cannot close the editor that replaced it
  onDone: (cell: ScopeListCellClick) => void;
};

type ScopeListCellEditModeProps = Pick<
  ScopeListCellEditorProps,
  'cell' | 'onDone'
>;

// StrictMode mounts twice, but a Boolean must toggle once.
const openedClicks = new WeakSet<ScopeListCellClick>();

export const hasScopeListCellEditorOpened = (cell: ScopeListCellClick) =>
  openedClicks.has(cell);

const ScopeListCellEditMode = ({
  cell,
  onDone,
}: ScopeListCellEditModeProps) => {
  const store = useStore();
  const { openTableCell } = useOpenRecordTableCellFromCell();
  const { fieldDefinition, isRecordFieldReadOnly } = useContext(FieldContext);
  const clearField = useClearField();
  const isFieldClearable = useIsFieldClearable();
  const toggleEditOnlyInput = useToggleEditOnlyInput();
  const editPosition = useAtomComponentStateCallbackState(
    recordTableCellEditModePositionComponentState,
  );
  const position = useAtomValue(editPosition);
  const inputId = useAvailableComponentInstanceIdOrThrow(
    RecordFieldComponentInstanceContext,
  );
  const { closeTableCell } = useCloseRecordTableCell(inputId);
  // The table recreates the callback on each keystroke. Close once, including on fallback or removal.
  const [closeOnUnmount] = useState(() => closeTableCell);
  useLayoutEffect(() => {
    if (isDefined(position)) return closeOnUnmount;
  }, [position, closeOnUnmount]);

  useLayoutEffect(() => {
    if (openedClicks.has(cell)) {
      return;
    }

    openedClicks.add(cell);

    if (
      !cell.element.isConnected ||
      (isDefined(cell.key) && isRecordFieldReadOnly)
    ) {
      return onDone(cell);
    }

    if (cell.key === Key.Delete || cell.key === Key.Backspace) {
      if (!isFieldInputOnly(fieldDefinition) && isFieldClearable) clearField();
      return onDone(cell);
    }

    if (isFieldInputOnly(fieldDefinition)) {
      if (
        (!isDefined(cell.key) || cell.key === Key.Enter) &&
        !isRecordFieldReadOnly &&
        isFieldBoolean(fieldDefinition)
      ) {
        toggleEditOnlyInput();
      }

      return onDone(cell);
    }

    openTableCell(
      cell.key !== Key.Enter && TYPED_DRAFT_TYPES.includes(fieldDefinition.type)
        ? cell.key
        : undefined,
    );

    if (!isDefined(store.get(editPosition))) onDone(cell);
  }, [
    cell,
    fieldDefinition,
    isRecordFieldReadOnly,
    editPosition,
    store,
    toggleEditOnlyInput,
    clearField,
    isFieldClearable,
    openTableCell,
    onDone,
  ]);

  if (!isDefined(position)) {
    return null;
  }

  // The hovered cell under the editor, as the table keeps it; it shows through the editor's translucent backdrop
  return createPortal(
    <>
      <RecordTableCellPortalRootContainer zIndex={TABLE_Z_INDEX.hoverPortal}>
        <RecordTableCellHoveredPortalContent />
      </RecordTableCellPortalRootContainer>
      <RecordTableCellPortalRootContainer zIndex={TABLE_Z_INDEX.cell.editMode}>
        <RecordTableCellEditMode>
          <RecordTableCellFieldInput />
        </RecordTableCellEditMode>
      </RecordTableCellPortalRootContainer>
    </>,
    cell.element,
  );
};

type ScopeListCellEditorContextsProps = ScopeListCellEditorProps;

const ScopeListCellEditorContexts = ({
  cell,
  onDone,
  onMoveFocus,
}: ScopeListCellEditorContextsProps) => {
  const { recordTableId, objectMetadataItem, visibleRecordFields } =
    useRecordTableContextOrThrow();
  const restrictedFieldNames = useRecordRestrictedFieldNames(cell.recordId);
  const isRecordReadOnly = useIsRecordReadOnly({
    recordId: cell.recordId,
    objectMetadataId: objectMetadataItem.id,
  });
  const { openTableCell } = useOpenRecordTableCell(recordTableId);

  const columnIndex = visibleRecordFields.findIndex(
    (field) => field.fieldMetadataItemId === cell.fieldMetadataItemId,
  );

  const recordField = visibleRecordFields[columnIndex];
  const rowIndex = useAtomComponentFamilySelectorValue(
    recordTableRowIndexOfRecordComponentFamilySelector,
    cell.recordId,
  );
  const missing = !isDefined(rowIndex) || !isDefined(recordField);
  useLayoutEffect(() => {
    if (missing) onDone(cell);
  }, [missing, cell, onDone]);

  if (missing) {
    return null;
  }

  return (
    <RecordTableBodyContextValueProvider
      value={{
        onOpenTableCell: openTableCell,
        onCloseTableCell: () => onDone(cell),
        onMoveFocus,
        onMoveHoverToCurrentCell: () => undefined,
        openRecordContextMenu: () => undefined,
      }}
    >
      <RecordTableRowContextProvider
        value={{
          recordId: cell.recordId,
          isSelected: false,
          restrictedFieldNames,
          pathToShowPage:
            getBasePathToShowPage({
              objectNameSingular: objectMetadataItem.nameSingular,
            }) + cell.recordId,
          objectNameSingular: objectMetadataItem.nameSingular,
          isRecordReadOnly,
        }}
      >
        <RecordTableCellContext.Provider value={{ recordField, columnIndex }}>
          <RecordTableCellFieldContextWrapper recordField={recordField}>
            <ScopeListCellEditMode cell={cell} onDone={onDone} />
          </RecordTableCellFieldContextWrapper>
        </RecordTableCellContext.Provider>
      </RecordTableRowContextProvider>
    </RecordTableBodyContextValueProvider>
  );
};

export const ScopeListCellEditor = (props: ScopeListCellEditorProps) => {
  const { recordIndexId, objectNameSingular, viewBarInstanceId } =
    useRecordIndexContextOrThrow();

  return (
    <RecordTableComponentInstance recordTableId={recordIndexId}>
      <RecordTableContextProvider
        recordTableId={recordIndexId}
        viewBarId={viewBarInstanceId}
        objectNameSingular={objectNameSingular}
      >
        <ScopeListCellEditorContexts
          cell={props.cell}
          onDone={props.onDone}
          onMoveFocus={props.onMoveFocus}
        />
      </RecordTableContextProvider>
    </RecordTableComponentInstance>
  );
};
