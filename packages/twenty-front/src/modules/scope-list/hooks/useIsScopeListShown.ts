import { useSearchParams } from 'react-router-dom';

import { currentRecordFilterGroupsComponentState } from '@/object-record/record-filter-group/states/currentRecordFilterGroupsComponentState';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { hasRecordGroupsComponentSelector } from '@/object-record/record-group/states/selectors/hasRecordGroupsComponentSelector';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { SCOPE_LIST_OBJECT_NAMES_SINGULAR } from '@/scope-list/constants/ScopeListObjectNamesSingular';
import { useAtomComponentSelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentSelectorValue';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';

// Picking another view drops the query, so ?list=scope switches the list on for the object until the page reloads
const objectNamesWithScopeList = new Set<string>();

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

  if (searchParams.get('list') === 'scope') {
    objectNamesWithScopeList.add(objectNameSingular);
  }

  return (
    objectNamesWithScopeList.has(objectNameSingular) &&
    SCOPE_LIST_OBJECT_NAMES_SINGULAR.includes(objectNameSingular) &&
    currentRecordFilters.length === 0 &&
    currentRecordFilterGroups.length === 0 &&
    !hasRecordGroups
  );
};
