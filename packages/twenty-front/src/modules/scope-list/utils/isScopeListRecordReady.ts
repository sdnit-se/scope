import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';

// GraphQL drops the database's sub-millisecond digits.
export const isScopeListRecordReady = (row: ScopeListRow, updatedAt?: string) =>
  !!updatedAt &&
  (row.updatedAt === updatedAt ||
    Date.parse(updatedAt) >= Date.parse(row.updatedAt));
