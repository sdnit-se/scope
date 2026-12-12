import { RecordFiltersComponentInstanceContext } from '@/object-record/record-filter/states/context/RecordFiltersComponentInstanceContext';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

// Whole-view actions must disappear when typing starts, before the debounced search runs.
export const viewBarSearchDraftComponentState = createAtomComponentState<
  string | null
>({
  key: 'viewBarSearchDraftComponentState',
  defaultValue: null,
  componentInstanceContext: RecordFiltersComponentInstanceContext,
});
