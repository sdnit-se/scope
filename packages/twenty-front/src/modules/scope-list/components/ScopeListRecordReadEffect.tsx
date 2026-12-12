import { useEffectEvent, useLayoutEffect } from 'react';
import { isDefined } from 'twenty-shared/utils';

import { useLazyFindOneRecord } from '@/object-record/hooks/useLazyFindOneRecord';
import { useRelevantRecordsGqlFields } from '@/object-record/record-field/hooks/useRelevantRecordsGqlFields';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { useUpsertRecordsInStore } from '@/object-record/record-store/hooks/useUpsertRecordsInStore';
import { type ScopeListCellClick } from '@/scope-list/types/ScopeListCellClick';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';

export type ScopeListRead = {
  row: ScopeListRow;
  click?: ScopeListCellClick;
};

type ScopeListRecordReadEffectProps = ScopeListRead & {
  onReady: (read: ScopeListRead) => void;
  onError: (click: ScopeListCellClick) => void;
};

export const ScopeListRecordReadEffect = ({
  row,
  click,
  onReady,
  onError,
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
  const read = useEffectEvent(findOneRecord);
  const ready = useEffectEvent(onReady);

  useLayoutEffect(() => {
    // A previous row or poll must never overwrite a newer read of the same record.
    let current = true;
    read({
      objectRecordId: row.id,
      onCompleted: (record) => {
        if (!current) return;
        // The query already selected these fields. Filtering twice turns empty relation arrays into objects.
        upsertRecordsInStore({ partialRecords: [record] });
        ready({ row, click });
      },
    }).catch(() => {
      if (current && isDefined(click)) onError(click);
    });
    return () => {
      current = false;
    };
  }, [row, click, onError, upsertRecordsInStore]);
  return null;
};
