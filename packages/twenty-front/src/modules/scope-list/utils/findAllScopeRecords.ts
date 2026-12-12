import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';

import { callScope } from '@/scope-list/utils/callScope';
import { type FindRecords, type FoundRecords } from '~/generated/scope';

const ROWS_PER_ANSWER = 2000;
// Each answer holds at most 2 MB, so more than this is a list too big to hold whole in the browser: the view shows the table
export const MOST_ANSWERS_PER_LIST = 10;

export class ScopeListTooLargeError extends Error {}

// Every page's rows, with the first page's asOf, the earliest, so a change made between pages is read by the next poll
export const findAllScopeRecords = async (
  input: Omit<FindRecords, 'after' | 'limit'>,
  signal?: AbortSignal,
  mostAnswers = Infinity,
): Promise<Pick<FoundRecords, 'rows' | 'asOf' | 'deleted'>> => {
  let answer: FoundRecords = await callScope(
    'records.find',
    { ...input, limit: ROWS_PER_ANSWER, after: null },
    signal,
  );
  const { asOf, deleted } = answer;
  const rows = [...answer.rows];
  let answers = 1;

  while (isDefined(answer.next)) {
    if (answers >= mostAnswers) {
      throw new ScopeListTooLargeError(
        doNotTranslate(
          `records.find needs more than ${mostAnswers} answers for this list`,
        ),
      );
    }

    answers += 1;
    answer = await callScope(
      'records.find',
      { ...input, limit: ROWS_PER_ANSWER, after: answer.next },
      signal,
    );
    rows.push(...answer.rows);
  }

  return { rows, asOf, deleted };
};
