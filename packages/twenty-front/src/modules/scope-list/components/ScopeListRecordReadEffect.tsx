import { useEffectEvent, useLayoutEffect } from 'react';
import { useStore } from 'jotai';

import { useLazyFindOneRecord } from '@/object-record/hooks/useLazyFindOneRecord';
import { useRelevantRecordsGqlFields } from '@/object-record/record-field/hooks/useRelevantRecordsGqlFields';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useUpsertRecordsInStore } from '@/object-record/record-store/hooks/useUpsertRecordsInStore';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';

// GraphQL timestamps have milliseconds. The list also gets PostgreSQL's remaining microseconds.
export const isCurrentVersion = (row: ScopeListRow, updatedAt?: string) =>
  !!updatedAt &&
  (row.updatedAt === updatedAt ||
    Date.parse(row.updatedAt) === Date.parse(updatedAt));

type ScopeListRecordReadEffectProps = {
  row: ScopeListRow;
  onComplete: (current: boolean) => void;
};

export const ScopeListRecordReadEffect = ({
  row,
  onComplete,
}: ScopeListRecordReadEffectProps) => {
  const { objectNameSingular, objectMetadataItem } =
    useRecordIndexContextOrThrow();
  const recordGqlFields = useRelevantRecordsGqlFields({ objectMetadataItem });
  const { findOneRecord } = useLazyFindOneRecord({
    objectNameSingular,
    recordGqlFields,
    fetchPolicy: 'network-only',
  });
  const { upsertRecordsInStore } = useUpsertRecordsInStore();
  const store = useStore();
  const read = useEffectEvent(findOneRecord);
  const complete = useEffectEvent(onComplete);

  useLayoutEffect(() => {
    // A previous row or poll must never overwrite a newer read of the same record.
    let current = true;
    read({
      objectRecordId: row.id,
      onCompleted: (record) => {
        if (!current) return;
        // Apollo can give a replacement row the previous version's in-flight response.
        const stored = store.get(recordStoreFamilyState.atomFamily(row.id));
        if (
          !isCurrentVersion(row, record.updatedAt) ||
          Date.parse(stored?.updatedAt) > Date.parse(row.updatedAt)
        )
          return complete(false);
        // The query already selected these fields. Filtering twice turns empty relation arrays into objects.
        upsertRecordsInStore({ partialRecords: [record] });
        complete(true);
      },
    }).catch(() => {
      if (current) complete(false);
    });
    return () => {
      current = false;
    };
  }, [row, store, upsertRecordsInStore]);
  return null;
};
