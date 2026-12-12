import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';
import { ViewComponentInstanceContext } from '@/views/states/contexts/ViewComponentInstanceContext';

// A late table request can still write its row slots after the list has taken over the view.
export const scopeListRecordIdsComponentState = createAtomComponentState<
  string[] | undefined
>({
  key: 'scopeListRecordIdsComponentState',
  defaultValue: undefined,
  componentInstanceContext: ViewComponentInstanceContext,
});
