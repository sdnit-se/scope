import { styled } from '@linaria/react';
import { type ReactNode, type UIEvent, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { isDefined } from 'twenty-shared/utils';

import { useOpenRecordContextMenu } from '@/object-record/record-selection/hooks/useOpenRecordContextMenu';
import { RECORD_TABLE_COLUMN_CHECKBOX_WIDTH } from '@/object-record/record-table/constants/RecordTableColumnCheckboxWidth';
import { ScopeListKeyboard } from '@/scope-list/components/ScopeListKeyboard';
import { ScopeListRecordRow } from '@/scope-list/components/ScopeListRecordRow';
import { type ScopeListCellClick } from '@/scope-list/types/ScopeListCellClick';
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
  isSelecting: boolean;
  columns: ScopeListColumn[];
  rows: ScopeListRow[];
  // The rows as loaded, before search and sort: a new value means other people changed the data
  data: ScopeListRow[];
  context: ScopeListCellContext;
  editedCell?: ScopeListCellClick;
  onEditDone: (cell: ScopeListCellClick) => void;
  onCellClick: (click: ScopeListCellClick) => void;
};

// Holds the scroll position alone, so a scroll re-renders only the rows in the window
export const ScopeListBody = ({
  header,
  isSelecting,
  columns,
  rows,
  data,
  context,
  onCellClick,
  editedCell,
  onEditDone,
}: ScopeListBodyProps) => {
  const { openRecordContextMenu } = useOpenRecordContextMenu();
  const [firstRowIndex, setFirstRowIndex] = useState(0);
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const [shown, setShown] = useState({ data, rows });
  const [topRowToKeep, setTopRowToKeep] = useState<
    { id: string; offset: number } | undefined
  >(undefined);

  // When other people's changes add or remove rows, the row that was at the top stays there
  if (shown.data !== data || shown.rows !== rows) {
    const scrollTop = scroller?.scrollTop ?? 0;
    const topRowIndex = Math.floor(scrollTop / SCOPE_LIST_ROW_HEIGHT);
    const topRow = shown.rows[topRowIndex];

    if (shown.data !== data && isDefined(topRow)) {
      setTopRowToKeep({
        id: topRow.id,
        offset: scrollTop - topRowIndex * SCOPE_LIST_ROW_HEIGHT,
      });
    }

    setShown({ data, rows });
  }

  useLayoutEffect(() => {
    if (!isDefined(scroller) || !isDefined(topRowToKeep)) {
      return;
    }

    const topRowIndex = rows.findIndex((row) => row.id === topRowToKeep.id);

    if (topRowIndex >= 0) {
      scroller.scrollTop =
        topRowIndex * SCOPE_LIST_ROW_HEIGHT + topRowToKeep.offset;
    }

    setTopRowToKeep(undefined);
  }, [scroller, rows, topRowToKeep]);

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
    <StyledScrollContainer
      ref={setScroller}
      onScroll={handleScroll}
      onContextMenu={(event) => {
        const recordId = (event.target as Element).closest<HTMLElement>(
          '[data-scope-list-row]',
        )?.dataset.scopeListRow;

        if (isDefined(recordId)) {
          openRecordContextMenu({ event, recordId });
        }
      }}
    >
      {isDefined(scroller) && (
        <ScopeListKeyboard
          scroller={scroller}
          firstRowIndex={firstRowIndex}
          rows={rows}
          columns={columns}
          isSelecting={isSelecting}
          editedCell={editedCell}
          onCellClick={onCellClick}
          onEditDone={onEditDone}
        />
      )}
      <StyledContent
        style={{
          // Shift-click must not select the text between the two boxes.
          userSelect: isSelecting ? 'none' : undefined,
          height: SCOPE_LIST_ROW_HEIGHT * (rows.length + 1),
          width: columns.reduce(
            (width, column) => width + column.width,
            SCOPE_LIST_TRAILING_CELL_WIDTH +
              (isSelecting ? RECORD_TABLE_COLUMN_CHECKBOX_WIDTH : 0),
          ),
        }}
      >
        {header}
        {rows.slice(firstRowIndex, lastRowIndex).map((row, offset) => (
          <ScopeListRecordRow
            key={row.id}
            row={row}
            isSelecting={isSelecting}
            columns={columns}
            top={(firstRowIndex + offset + 1) * SCOPE_LIST_ROW_HEIGHT}
            context={context}
            onCellClick={onCellClick}
          />
        ))}
      </StyledContent>
    </StyledScrollContainer>
  );
};
