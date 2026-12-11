import { type ScopeListCell } from '@/scope-list/types/ScopeListCell';

export type ScopeListRow = {
  id: string;
  cellByFieldName: Record<string, ScopeListCell>;
  searchText: string;
};
