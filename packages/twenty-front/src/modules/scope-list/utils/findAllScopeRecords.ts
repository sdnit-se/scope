import { isDefined } from 'twenty-shared/utils';

import { callScope } from '@/scope-list/utils/callScope';
import { type FindRecords, type FoundRecords } from '~/generated/scope';

const ROWS_PER_ANSWER = 2000;

// Every page's rows, with the first page's asOf, the earliest, so a change made between pages is read by the next poll
export const findAllScopeRecords = async (
  input: Omit<FindRecords, 'after' | 'limit'>,
  signal?: AbortSignal,
): Promise<Pick<FoundRecords, 'rows' | 'asOf' | 'deleted'>> => {
  let answer: FoundRecords = await callScope(
    'records.find',
    { ...input, limit: ROWS_PER_ANSWER, after: null },
    signal,
  );
  const { asOf, deleted } = answer;
  const rows = [...answer.rows];

  while (isDefined(answer.next)) {
    answer = await callScope(
      'records.find',
      { ...input, limit: ROWS_PER_ANSWER, after: answer.next },
      signal,
    );
    rows.push(...answer.rows);
  }

  return { rows, asOf, deleted };
};
