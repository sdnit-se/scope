import { useSearchParams } from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { hasRecordGroupsComponentSelector } from '@/object-record/record-group/states/selectors/hasRecordGroupsComponentSelector';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { SCOPE_LIST_OBJECT_NAMES_SINGULAR } from '@/scope-list/constants/ScopeListObjectNamesSingular';
import { useScopeListFilters } from '@/scope-list/hooks/useScopeListFilters';
import { useAtomComponentSelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentSelectorValue';

// Picking another view drops the query, so ?list=scope switches the list on for the object until the page reloads
const objectNamesWithScopeList = new Set<string>();

// A view with record groups, or filters one records.find call cannot express, keeps the table without asking
export const useIsScopeListShown = () => {
  const [searchParams] = useSearchParams();
  const { objectNameSingular } = useRecordIndexContextOrThrow();
  const scopeListFilters = useScopeListFilters();
  const hasRecordGroups = useAtomComponentSelectorValue(
    hasRecordGroupsComponentSelector,
  );

  if (searchParams.get('list') === 'scope') {
    objectNamesWithScopeList.add(objectNameSingular);
  }

  return (
    objectNamesWithScopeList.has(objectNameSingular) &&
    SCOPE_LIST_OBJECT_NAMES_SINGULAR.includes(objectNameSingular) &&
    isDefined(scopeListFilters) &&
    !hasRecordGroups
  );
};
