import { css } from '@linaria/core';
import { memo, useMemo } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { ScopeListCellContent } from '@/scope-list/components/ScopeListCellContent';
import { SCOPE_LIST_ROW_HEIGHT } from '@/scope-list/constants/ScopeListRowHeight';
import { SCOPE_LIST_TRAILING_CELL_WIDTH } from '@/scope-list/constants/ScopeListTrailingCellWidth';
import { type ScopeListCellContext } from '@/scope-list/types/ScopeListCellContext';
import { type ScopeListColumn } from '@/scope-list/types/ScopeListColumn';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';

// Plain elements with class names: a row mounts during a fling, so every wrapper component counts
const rowClassName = css`
  contain: strict;
  cursor: pointer;
  display: flex;
  height: ${SCOPE_LIST_ROW_HEIGHT}px;
  left: 0;
  position: absolute;
  width: 100%;

  &:hover > * {
    background: ${themeCssVariables.background.transparent.lighter};
  }
`;

// The record table's cell box and its 8 px inset, in one element
const cellClassName = css`
  align-items: center;
  background: ${themeCssVariables.background.primary};
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  border-right: 1px solid ${themeCssVariables.border.color.light};
  box-sizing: border-box;
  color: ${themeCssVariables.font.color.primary};
  display: flex;
  flex-shrink: 0;
  height: ${SCOPE_LIST_ROW_HEIGHT}px;
  overflow: hidden;
  padding-left: ${themeCssVariables.spacing[2]};
  white-space: nowrap;
`;

const firstCellClassName = `${cellClassName} ${css`
  left: 0;
  position: sticky;
  z-index: 1;
`}`;

// Grows to the scroller's edge when the columns end before it, as the table's last empty column does
const trailingCellClassName = `${cellClassName} ${css`
  border-right: none;
  flex-grow: 1;
  padding-left: 0;
  width: ${SCOPE_LIST_TRAILING_CELL_WIDTH}px;
`}`;

type ScopeListRecordRowProps = {
  row: ScopeListRow;
  columns: ScopeListColumn[];
  top: number;
  context: ScopeListCellContext;
  onOpen: (recordId: string) => void;
};

export const ScopeListRecordRow = memo(
  ({ row, columns, top, context, onOpen }: ScopeListRecordRowProps) => {
    const record = useMemo(
      () =>
        ({
          id: row.id,
          ...Object.fromEntries(
            Object.entries(row.cellByFieldName).map(([fieldName, cell]) => [
              fieldName,
              cell?.value,
            ]),
          ),
        }) as ObjectRecord,
      [row],
    );

    return (
      <div
        className={rowClassName}
        style={{ top }}
        onClick={() => onOpen(row.id)}
        data-scope-list-row
      >
        {columns.map((column, index) => {
          const cell = row.cellByFieldName[column.fieldMetadataItem.name];

          return (
            <div
              key={column.fieldMetadataItem.id}
              className={index === 0 ? firstCellClassName : cellClassName}
              style={{ width: column.width }}
            >
              {isDefined(cell) && (
                <ScopeListCellContent
                  record={record}
                  cell={cell}
                  fieldMetadataItem={column.fieldMetadataItem}
                  width={column.width}
                  isLabelIdentifier={
                    column.fieldMetadataItem.id ===
                    context.objectMetadataItem.labelIdentifierFieldMetadataId
                  }
                  context={context}
                />
              )}
            </div>
          );
        })}
        <div className={trailingCellClassName} />
      </div>
    );
  },
);
