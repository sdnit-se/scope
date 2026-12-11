import { styled } from '@linaria/react';
import { memo } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

import { ScopeListCellContent } from '@/scope-list/components/ScopeListCellContent';
import { SCOPE_LIST_ROW_HEIGHT } from '@/scope-list/constants/ScopeListRowHeight';
import { type ScopeListColumn } from '@/scope-list/types/ScopeListColumn';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';

const StyledRow = styled.div`
  cursor: pointer;
  display: flex;
  height: ${SCOPE_LIST_ROW_HEIGHT}px;
  left: 0;
  position: absolute;

  &:hover > div {
    background: ${themeCssVariables.background.transparent.lighter};
  }
`;

const StyledCell = styled.div`
  align-items: center;
  background: ${themeCssVariables.background.primary};
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  border-right: 1px solid ${themeCssVariables.border.color.light};
  box-sizing: border-box;
  color: ${themeCssVariables.font.color.primary};
  display: flex;
  flex-shrink: 0;
  overflow: hidden;
  padding: 0 ${themeCssVariables.spacing[2]};
`;

const StyledFirstCell = styled(StyledCell)`
  left: 0;
  position: sticky;
  z-index: 1;
`;

type ScopeListRecordRowProps = {
  row: ScopeListRow;
  columns: ScopeListColumn[];
  top: number;
  onOpen: (recordId: string) => void;
};

export const ScopeListRecordRow = memo(
  ({ row, columns, top, onOpen }: ScopeListRecordRowProps) => (
    <StyledRow
      style={{ top }}
      onClick={() => onOpen(row.id)}
      data-scope-list-row
    >
      {columns.map((column, index) => {
        const Cell = index === 0 ? StyledFirstCell : StyledCell;
        const cell = row.cellByFieldName[column.fieldMetadataItem.name];

        return (
          <Cell
            key={column.fieldMetadataItem.id}
            style={{ width: column.width }}
          >
            {isDefined(cell) && <ScopeListCellContent cell={cell} />}
          </Cell>
        );
      })}
    </StyledRow>
  ),
);
