import { useSearchParams } from 'react-router-dom';

import { currentRecordFilterGroupsComponentState } from '@/object-record/record-filter-group/states/currentRecordFilterGroupsComponentState';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { hasRecordGroupsComponentSelector } from '@/object-record/record-group/states/selectors/hasRecordGroupsComponentSelector';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { SCOPE_LIST_OBJECT_NAMES_SINGULAR } from '@/scope-list/constants/ScopeListObjectNamesSingular';
import { useAtomComponentSelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentSelectorValue';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';

// records.find has no filters or groups yet, so such a view keeps the table
export const useIsScopeListShown = () => {
  const [searchParams] = useSearchParams();
  const { objectNameSingular } = useRecordIndexContextOrThrow();
  const currentRecordFilters = useAtomComponentStateValue(
    currentRecordFiltersComponentState,
  );
  const currentRecordFilterGroups = useAtomComponentStateValue(
    currentRecordFilterGroupsComponentState,
  );
  const hasRecordGroups = useAtomComponentSelectorValue(
    hasRecordGroupsComponentSelector,
  );

  return (
    searchParams.get('list') === 'scope' &&
    SCOPE_LIST_OBJECT_NAMES_SINGULAR.includes(objectNameSingular) &&
    currentRecordFilters.length === 0 &&
    currentRecordFilterGroups.length === 0 &&
    !hasRecordGroups
  );
};
