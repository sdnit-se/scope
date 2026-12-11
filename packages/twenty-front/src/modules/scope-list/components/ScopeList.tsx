import { styled } from '@linaria/react';
import { t } from '@lingui/core/macro';
import { type UIEvent, useCallback, useMemo, useState } from 'react';
import { ViewSortDirection } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';
import { v4 } from 'uuid';

import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { visibleRecordFieldsComponentSelector } from '@/object-record/record-field/states/visibleRecordFieldsComponentSelector';
import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useOpenRecordFromIndexView } from '@/object-record/record-index/hooks/useOpenRecordFromIndexView';
import { currentRecordSortsComponentState } from '@/object-record/record-sort/states/currentRecordSortsComponentState';
import { ScopeListHeader } from '@/scope-list/components/ScopeListHeader';
import { ScopeListRecordRow } from '@/scope-list/components/ScopeListRecordRow';
import { SCOPE_LIST_ROW_HEIGHT } from '@/scope-list/constants/ScopeListRowHeight';
import { useScopeListRows } from '@/scope-list/hooks/useScopeListRows';
import { arrangeScopeListRows } from '@/scope-list/utils/arrangeScopeListRows';
import { useAtomComponentSelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentSelectorValue';
import { useAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';

// Rows drawn beyond each edge of the viewport, so a fast scroll never shows an empty row
const OVERSCAN_ROWS = 10;

const StyledScrollContainer = styled.div`
  height: 100%;
  overflow: auto;
`;

const StyledContent = styled.div`
  min-width: 100%;
  position: relative;
`;

const StyledMessage = styled.div`
  color: ${themeCssVariables.font.color.tertiary};
  padding: ${themeCssVariables.spacing[4]};
`;

export const ScopeList = () => {
  const { objectMetadataItem } = useRecordIndexContextOrThrow();
  const visibleRecordFields = useAtomComponentSelectorValue(
    visibleRecordFieldsComponentSelector,
  );
  const [currentRecordSorts, setCurrentRecordSorts] = useAtomComponentState(
    currentRecordSortsComponentState,
  );
  const anyFieldFilterValue = useAtomComponentStateValue(
    anyFieldFilterValueComponentState,
  );
  const { openRecordFromIndexView } = useOpenRecordFromIndexView();
  const [firstRowIndex, setFirstRowIndex] = useState(0);

  const columns = useMemo(
    () =>
      [...visibleRecordFields]
        .sort((fieldA, fieldB) => fieldA.position - fieldB.position)
        .flatMap((recordField) => {
          const fieldMetadataItem = objectMetadataItem.fields.find(
            (field) => field.id === recordField.fieldMetadataItemId,
          );

          return isDefined(fieldMetadataItem)
            ? [{ fieldMetadataItem, width: recordField.size }]
            : [];
        }),
    [visibleRecordFields, objectMetadataItem.fields],
  );

  const sortedField = objectMetadataItem.fields.find(
    (field) => field.id === currentRecordSorts[0]?.fieldMetadataId,
  );

  // Rows are sorted here, so a sort on a hidden column still needs its values
  const rowsState = useScopeListRows({
    objectMetadataItem,
    fieldMetadataItems: [
      ...columns.map((column) => column.fieldMetadataItem),
      ...(isDefined(sortedField) ? [sortedField] : []),
    ],
  });
  const isDescending =
    currentRecordSorts[0]?.direction === ViewSortDirection.DESC;

  const shownRows = useMemo(
    () =>
      rowsState.status === 'loaded'
        ? arrangeScopeListRows({
            rows: rowsState.rows,
            search: anyFieldFilterValue,
            sort: isDefined(sortedField)
              ? { fieldName: sortedField.name, isDescending }
              : undefined,
          })
        : [],
    [rowsState, anyFieldFilterValue, sortedField, isDescending],
  );

  const openRecord = useCallback(
    (recordId: string) => openRecordFromIndexView({ recordId }),
    [openRecordFromIndexView],
  );

  const handleScroll = (event: UIEvent<HTMLDivElement>) =>
    setFirstRowIndex(
      Math.max(
        0,
        Math.floor(event.currentTarget.scrollTop / SCOPE_LIST_ROW_HEIGHT) -
          OVERSCAN_ROWS,
      ),
    );

  const handleSort = (fieldMetadataItem: FieldMetadataItem) =>
    setCurrentRecordSorts([
      {
        id: v4(),
        fieldMetadataId: fieldMetadataItem.id,
        direction:
          sortedField?.id === fieldMetadataItem.id && !isDescending
            ? ViewSortDirection.DESC
            : ViewSortDirection.ASC,
      },
    ]);

  if (rowsState.status === 'failed') {
    return <StyledMessage>{t`This list could not be loaded.`}</StyledMessage>;
  }

  const lastRowIndex =
    firstRowIndex +
    Math.ceil(window.innerHeight / SCOPE_LIST_ROW_HEIGHT) +
    2 * OVERSCAN_ROWS;

  return (
    <StyledScrollContainer onScroll={handleScroll}>
      <StyledContent
        style={{
          height: SCOPE_LIST_ROW_HEIGHT * (shownRows.length + 1),
          width: columns.reduce((width, column) => width + column.width, 0),
        }}
      >
        <ScopeListHeader
          columns={columns}
          sortedFieldName={sortedField?.name}
          isDescending={isDescending}
          onSort={handleSort}
        />
        {shownRows.slice(firstRowIndex, lastRowIndex).map((row, offset) => (
          <ScopeListRecordRow
            key={row.id}
            row={row}
            columns={columns}
            top={(firstRowIndex + offset + 1) * SCOPE_LIST_ROW_HEIGHT}
            onOpen={openRecord}
          />
        ))}
      </StyledContent>
    </StyledScrollContainer>
  );
};
