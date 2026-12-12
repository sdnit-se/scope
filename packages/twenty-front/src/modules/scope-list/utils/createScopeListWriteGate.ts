import { fastDeepEqual, isDefined } from 'twenty-shared/utils';

import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { isScopeListRecordReady } from '@/scope-list/utils/isScopeListRecordReady';

export const createScopeListWriteGate = ({
  row,
  field,
  getRecord,
  close,
}: {
  row: ScopeListRow;
  field: string;
  getRecord: () => ObjectRecord | null | undefined;
  close: () => void;
}) => {
  const original = getRecord();
  let baseline: unknown = original?.[field];
  let projection =
    Date.parse(original?.updatedAt) > Date.parse(row.updatedAt)
      ? baseline
      : row.cellByFieldName[field]?.value;
  let pending: { value: unknown } | undefined;
  let closed = !isScopeListRecordReady(row, original?.updatedAt);

  const refuse = () => {
    closed = true;
    close();
    return false;
  };
  const matches = (record: ObjectRecord | null | undefined) =>
    !closed &&
    isDefined(record) &&
    fastDeepEqual(record[field], pending ? pending.value : baseline);

  return {
    matches,
    canWrite: () => {
      const current = getRecord();
      if (!matches(current)) return refuse();
      // A poll's projection can arrive before the full read. Never copy shortened text into the store.
      const latest = row.source ? row.source.latest(row.id) : row;
      if (
        !latest ||
        (!isScopeListRecordReady(latest, current?.updatedAt) &&
          !fastDeepEqual(
            latest.cellByFieldName[field]?.value,
            current?.[field],
          ) &&
          !fastDeepEqual(latest.cellByFieldName[field]?.value, projection))
      )
        return refuse();
      return true;
    },
    onOptimisticWrite: (
      result: Promise<unknown>,
      value: unknown = getRecord()?.[field],
    ) => {
      // A multi-item editor can submit again before its previous mutation returns.
      const submission = { value };
      pending = submission;
      projection = value;
      result.then(() => {
        if (pending !== submission) return;
        baseline = value;
        pending = undefined;
      }, refuse);
    },
  };
};
