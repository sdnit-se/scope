import { isDefined } from 'twenty-shared/utils';

import { callScope } from '@/scope-list/utils/callScope';
import {
  type Cursor,
  type FindRecords,
  type FoundRecords,
} from '~/generated/scope';

const ROWS_PER_ANSWER = 2000;

export const findAllScopeRecords = async (
  input: Omit<FindRecords, 'after' | 'limit'>,
  signal?: AbortSignal,
): Promise<FoundRecords['rows']> => {
  const rows: FoundRecords['rows'] = [];
  let after: Cursor | null = null;

  do {
    const answer: FoundRecords = await callScope(
      'records.find',
      { ...input, limit: ROWS_PER_ANSWER, after },
      signal,
    );

    rows.push(...answer.rows);
    after = answer.next;
  } while (isDefined(after));

  return rows;
};
