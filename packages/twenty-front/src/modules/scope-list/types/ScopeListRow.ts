import { type ScopeListCell } from '@/scope-list/types/ScopeListCell';

export type ScopeListRow = {
  id: string;
  updatedAt: string;
  source?: {
    latest: (id: string) => ScopeListRow | undefined;
    requestPoll: () => void;
  };
  // A column the server does not send, such as a one-to-many relation, has no cell
  cellByFieldName: Partial<Record<string, ScopeListCell>>;
  searchText: string;
};
