import { styled } from '@linaria/react';
import { type ReactNode, type UIEvent, useState } from 'react';
import { flushSync } from 'react-dom';

import { ScopeListRecordRow } from '@/scope-list/components/ScopeListRecordRow';
import { SCOPE_LIST_GUTTER_WIDTH } from '@/scope-list/constants/ScopeListGutterWidth';
import { SCOPE_LIST_ROW_HEIGHT } from '@/scope-list/constants/ScopeListRowHeight';
import { SCOPE_LIST_TRAILING_CELL_WIDTH } from '@/scope-list/constants/ScopeListTrailingCellWidth';
import { type ScopeListCellContext } from '@/scope-list/types/ScopeListCellContext';
import { type ScopeListColumn } from '@/scope-list/types/ScopeListColumn';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';

// Rows drawn beyond each edge of the viewport, so a fast scroll never shows an empty row
const OVERSCAN_ROWS = 10;

// Left empty where the table has its selection gutter, so nothing moves when switching between them
const StyledScrollContainer = styled.div`
  height: 100%;
  margin-left: ${SCOPE_LIST_GUTTER_WIDTH}px;
  overflow: auto;
`;

const StyledContent = styled.div`
  min-width: 100%;
  position: relative;
`;

type ScopeListBodyProps = {
  header: ReactNode;
  columns: ScopeListColumn[];
  rows: ScopeListRow[];
  context: ScopeListCellContext;
  onOpen: (recordId: string) => void;
};

// Holds the scroll position alone, so a scroll re-renders only the rows in the window
export const ScopeListBody = ({
  header,
  columns,
  rows,
  context,
  onOpen,
}: ScopeListBodyProps) => {
  const [firstRowIndex, setFirstRowIndex] = useState(0);

  // Drawn before this frame paints: on a slow CPU a deferred render let two wheel steps outrun the overscan
  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const nextFirstRowIndex = Math.max(
      0,
      Math.floor(event.currentTarget.scrollTop / SCOPE_LIST_ROW_HEIGHT) -
        OVERSCAN_ROWS,
    );

    flushSync(() => setFirstRowIndex(nextFirstRowIndex));
  };

  const lastRowIndex =
    firstRowIndex +
    Math.ceil(window.innerHeight / SCOPE_LIST_ROW_HEIGHT) +
    2 * OVERSCAN_ROWS;

  return (
    <StyledScrollContainer onScroll={handleScroll}>
      <StyledContent
        style={{
          height: SCOPE_LIST_ROW_HEIGHT * (rows.length + 1),
          width: columns.reduce(
            (width, column) => width + column.width,
            SCOPE_LIST_TRAILING_CELL_WIDTH,
          ),
        }}
      >
        {header}
        {rows.slice(firstRowIndex, lastRowIndex).map((row, offset) => (
          <ScopeListRecordRow
            key={row.id}
            row={row}
            columns={columns}
            top={(firstRowIndex + offset + 1) * SCOPE_LIST_ROW_HEIGHT}
            context={context}
            onOpen={onOpen}
          />
        ))}
      </StyledContent>
    </StyledScrollContainer>
  );
};
