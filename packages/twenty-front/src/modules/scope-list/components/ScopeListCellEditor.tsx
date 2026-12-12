import { useStore } from 'jotai';
import { useContext, useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Key } from 'ts-key-enum';
import { isDefined } from 'twenty-shared/utils';

import { getBasePathToShowPage } from '@/object-metadata/utils/getBasePathToShowPage';
import { useLazyFindOneRecord } from '@/object-record/hooks/useLazyFindOneRecord';
import { useIsRecordReadOnly } from '@/object-record/read-only/hooks/useIsRecordReadOnly';
import { FieldContext } from '@/object-record/record-field/ui/contexts/FieldContext';
import { useClearField } from '@/object-record/record-field/ui/hooks/useClearField';
import { useIsFieldClearable } from '@/object-record/record-field/ui/hooks/useIsFieldClearable';
import { useToggleEditOnlyInput } from '@/object-record/record-field/ui/hooks/useToggleEditOnlyInput';
import { RecordFieldComponentInstanceContext } from '@/object-record/record-field/ui/states/contexts/RecordFieldComponentInstanceContext';
import { isFieldBoolean } from '@/object-record/record-field/ui/types/guards/isFieldBoolean';
import { isFieldInputOnly } from '@/object-record/record-field/ui/types/guards/isFieldInputOnly';
import { useRelevantRecordsGqlFields } from '@/object-record/record-field/hooks/useRelevantRecordsGqlFields';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useRecordRestrictedFieldNames } from '@/object-record/record-store/hooks/useRecordRestrictedFieldNames';
import { useUpsertRecordsInStore } from '@/object-record/record-store/hooks/useUpsertRecordsInStore';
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
import { useRemoveFocusItemFromFocusStackById } from '@/ui/utilities/focus/hooks/useRemoveFocusItemFromFocusStackById';
import { currentFocusIdSelector } from '@/ui/utilities/focus/states/currentFocusIdSelector';
import { useAvailableComponentInstanceIdOrThrow } from '@/ui/utilities/state/component-state/hooks/useAvailableComponentInstanceIdOrThrow';
import { useAtomComponentFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentFamilySelectorValue';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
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
  isCurrentTarget: (cell: ScopeListCellClick) => boolean;
  cell: ScopeListCellClick;
  initialValue?: string;
  onMoveFocus: (direction: MoveFocusDirection) => void;
  // Names its click, so a click that has since been replaced cannot close the editor that replaced it
  onDone: (cell: ScopeListCellClick) => void;
};

type ScopeListCellEditModeProps = Pick<
  ScopeListCellEditorProps,
  'cell' | 'onDone' | 'initialValue' | 'isCurrentTarget'
>;

// Each click is read and opened once, also where StrictMode runs a mount effect twice with the same click
const readClicks = new WeakSet<ScopeListCellClick>();
const openedClicks = new WeakSet<ScopeListCellClick>();

export const hasScopeListCellEditorOpened = (cell: ScopeListCellClick) =>
  openedClicks.has(cell);

type ScopeListCellEditorContextsProps = ScopeListCellEditorProps;

// Opens the clicked cell as the table's click does, once its field context is known: the table's rules decide
// whether it opens the record, an editor, or nothing; a boolean toggles, as the table's inline input does
const ScopeListCellEditMode = ({
  cell,
  onDone,
  initialValue,
  isCurrentTarget,
}: ScopeListCellEditModeProps) => {
  const store = useStore();
  const { recordTableId } = useRecordTableContextOrThrow();
  const { openTableCell } = useOpenRecordTableCellFromCell();
  const { fieldDefinition, isRecordFieldReadOnly } = useContext(FieldContext);
  const clearField = useClearField();
  const isFieldClearable = useIsFieldClearable();
  const toggleEditOnlyInput = useToggleEditOnlyInput();
  const recordTableCellEditModePosition = useAtomComponentStateValue(
    recordTableCellEditModePositionComponentState,
  );
  const inputId = useAvailableComponentInstanceIdOrThrow(
    RecordFieldComponentInstanceContext,
  );
  const { removeFocusItemFromFocusStackById } =
    useRemoveFocusItemFromFocusStackById();
  const { closeTableCell } = useCloseRecordTableCell();
  // The table recreates its close callback on each render, including while typing.
  const [closeOnUnmount] = useState(() => closeTableCell);

  // The list can hand the view to the table without the input receiving a close event.
  useLayoutEffect(() => {
    if (!isDefined(recordTableCellEditModePosition)) return;
    return () => {
      const position = recordTableCellEditModePositionComponentState.atomFamily(
        { instanceId: recordTableId },
      );
      if (store.get(position) !== recordTableCellEditModePosition) return;
      if (store.get(currentFocusIdSelector.atom) === inputId) {
        closeOnUnmount();
      } else {
        // A panel may now own the top input. Only remove the one this list opened.
        store.set(position, null);
        removeFocusItemFromFocusStackById({ focusId: inputId });
      }
    };
  }, [
    store,
    recordTableId,
    recordTableCellEditModePosition,
    inputId,
    closeOnUnmount,
    removeFocusItemFromFocusStackById,
  ]);

  useEffect(() => {
    if (openedClicks.has(cell)) {
      return;
    }

    openedClicks.add(cell);

    if (
      !cell.element.isConnected ||
      (isDefined(cell.key) && (isRecordFieldReadOnly || !isCurrentTarget(cell)))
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
      TYPED_DRAFT_TYPES.includes(fieldDefinition.type)
        ? initialValue
        : undefined,
    );

    const isEditing = isDefined(
      store.get(
        recordTableCellEditModePositionComponentState.atomFamily({
          instanceId: recordTableId,
        }),
      ),
    );

    if (!isEditing) {
      onDone(cell);
    }
  }, [
    cell,
    isCurrentTarget,
    initialValue,
    fieldDefinition,
    isRecordFieldReadOnly,
    recordTableId,
    store,
    toggleEditOnlyInput,
    clearField,
    isFieldClearable,
    openTableCell,
    onDone,
  ]);

  if (!isDefined(recordTableCellEditModePosition)) {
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

const ScopeListCellEditorContexts = ({
  cell,
  onDone,
  onMoveFocus,
  initialValue,
  isCurrentTarget,
}: ScopeListCellEditorContextsProps) => {
  const { recordTableId, objectMetadataItem, visibleRecordFields } =
    useRecordTableContextOrThrow();
  const restrictedFieldNames = useRecordRestrictedFieldNames(cell.recordId);
  const isRecordReadOnly = useIsRecordReadOnly({
    recordId: cell.recordId,
    objectMetadataId: objectMetadataItem.id,
  });
  const { openTableCell } = useOpenRecordTableCell(recordTableId);
  const { closeTableCell } = useCloseRecordTableCell();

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
        onCloseTableCell: () => {
          closeTableCell();
          onDone(cell);
        },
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
            <ScopeListCellEditMode
              cell={cell}
              initialValue={initialValue}
              isCurrentTarget={isCurrentTarget}
              onDone={onDone}
            />
          </RecordTableCellFieldContextWrapper>
        </RecordTableCellContext.Provider>
      </RecordTableRowContextProvider>
    </RecordTableBodyContextValueProvider>
  );
};

// One clicked cell at a time is handed to the table's own editor, under the table's own contexts. The editor reads
// the record from the record store, which the list does not fill, so the record is read first, with the table's fields.
export const ScopeListCellEditor = ({
  cell,
  onDone,
  onMoveFocus,
  initialValue,
  isCurrentTarget,
}: ScopeListCellEditorProps) => {
  const {
    recordIndexId,
    objectNameSingular,
    objectMetadataItem,
    viewBarInstanceId,
  } = useRecordIndexContextOrThrow();
  const recordGqlFields = useRelevantRecordsGqlFields({ objectMetadataItem });
  const { findOneRecord } = useLazyFindOneRecord({
    objectNameSingular,
    recordGqlFields,
    fetchPolicy: 'network-only',
  });
  const { upsertRecordsInStore } = useUpsertRecordsInStore();
  const [isRecordRead, setIsRecordRead] = useState(false);

  useEffect(() => {
    if (readClicks.has(cell)) {
      return;
    }

    readClicks.add(cell);
    findOneRecord({
      objectRecordId: cell.recordId,
      onCompleted: (record) => {
        upsertRecordsInStore({ partialRecords: [record], recordGqlFields });
        setIsRecordRead(true);
      },
    }).catch(() => onDone(cell));
  }, [cell, recordGqlFields, findOneRecord, upsertRecordsInStore, onDone]);

  if (!isRecordRead) {
    return null;
  }

  return (
    <RecordTableComponentInstance recordTableId={recordIndexId}>
      <RecordTableContextProvider
        recordTableId={recordIndexId}
        viewBarId={viewBarInstanceId}
        objectNameSingular={objectNameSingular}
      >
        <ScopeListCellEditorContexts
          cell={cell}
          onDone={onDone}
          initialValue={initialValue}
          isCurrentTarget={isCurrentTarget}
          onMoveFocus={onMoveFocus}
        />
      </RecordTableContextProvider>
    </RecordTableComponentInstance>
  );
};
