import { useMemo } from 'react';
import { RecordFilterGroupLogicalOperator } from 'twenty-shared/types';

import { currentRecordFilterGroupsComponentState } from '@/object-record/record-filter-group/states/currentRecordFilterGroupsComponentState';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { toScopeListFilters } from '@/scope-list/utils/toScopeListFilters';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';

// The view's filters for records.find, or undefined when the view needs the table: records.find ANDs them all
export const useScopeListFilters = () => {
  const { objectMetadataItem } = useRecordIndexContextOrThrow();
  const currentRecordFilters = useAtomComponentStateValue(
    currentRecordFiltersComponentState,
  );
  const currentRecordFilterGroups = useAtomComponentStateValue(
    currentRecordFilterGroupsComponentState,
  );

  return useMemo(() => {
    const hasOnlyAnAndGroup = currentRecordFilterGroups.every(
      (recordFilterGroup) =>
        recordFilterGroup.logicalOperator ===
        RecordFilterGroupLogicalOperator.AND,
    );

    return currentRecordFilterGroups.length <= 1 && hasOnlyAnAndGroup
      ? toScopeListFilters({
          recordFilters: currentRecordFilters,
          objectMetadataItem,
        })
      : undefined;
  }, [currentRecordFilters, currentRecordFilterGroups, objectMetadataItem]);
};
