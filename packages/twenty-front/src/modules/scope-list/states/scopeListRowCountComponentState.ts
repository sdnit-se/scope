import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';
import { ViewComponentInstanceContext } from '@/views/states/contexts/ViewComponentInstanceContext';

// The view's count while the list draws it: its rows once all have arrived, so the number never climbs while they load.
// 'table' when the list has handed the view to the table, which counts on the server.
export const scopeListRowCountComponentState = createAtomComponentState<
  number | 'loading' | 'table'
>({
  key: 'scopeListRowCountComponentState',
  defaultValue: 'loading',
  componentInstanceContext: ViewComponentInstanceContext,
});
