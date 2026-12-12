export type ScopeListCellClick = {
  recordId: string;
  rowIndex: number;
  columnIndex: number;
  fieldMetadataItemId: string;
  element: HTMLElement;
  isOnChip: boolean;
  key?: string;
  focusId?: string;
};
