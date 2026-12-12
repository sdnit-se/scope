import { ContextStoreComponentInstanceContext } from '@/context-store/states/contexts/ContextStoreComponentInstanceContext';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

// A command can be in a different surface from its index, including the main list's side-panel menu.
export const contextStoreRecordIndexIdComponentState = createAtomComponentState<
  string | undefined
>({
  key: 'contextStoreRecordIndexIdComponentState',
  defaultValue: undefined,
  componentInstanceContext: ContextStoreComponentInstanceContext,
});
