import { useEffectEvent, useLayoutEffect } from 'react';
import { useStore } from 'jotai';

import { useLazyFindOneRecord } from '@/object-record/hooks/useLazyFindOneRecord';
import { useRelevantRecordsGqlFields } from '@/object-record/record-field/hooks/useRelevantRecordsGqlFields';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useUpsertRecordsInStore } from '@/object-record/record-store/hooks/useUpsertRecordsInStore';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { isScopeListRecordReady } from '@/scope-list/utils/isScopeListRecordReady';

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
        const atom = recordStoreFamilyState.atomFamily(row.id);
        const stored = store.get(atom)?.updatedAt;
        const latest = row.source ? row.source.latest(row.id) : row;
        // Apollo can give a replacement row the previous version's in-flight response.
        if (
          latest &&
          isScopeListRecordReady(latest, record.updatedAt) &&
          (!stored ||
            Date.parse(record.updatedAt) > Date.parse(stored) ||
            (current && stored === record.updatedAt))
        )
          upsertRecordsInStore({ partialRecords: [record] });

        const updatedAt = store.get(atom)?.updatedAt;
        if (latest && Date.parse(updatedAt) > Date.parse(latest.updatedAt))
          latest.source?.requestPoll();
        if (current)
          complete(!!latest && isScopeListRecordReady(latest, updatedAt));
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
