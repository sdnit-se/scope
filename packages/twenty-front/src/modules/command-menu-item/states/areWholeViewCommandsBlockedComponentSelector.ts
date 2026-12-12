import { ContextStoreComponentInstanceContext } from '@/context-store/states/contexts/ContextStoreComponentInstanceContext';
import { contextStoreNumberOfSelectedRecordsComponentState } from '@/context-store/states/contextStoreNumberOfSelectedRecordsComponentState';
import { contextStoreRecordIndexIdComponentState } from '@/context-store/states/contextStoreRecordIndexIdComponentState';
import { contextStoreTargetedRecordsRuleComponentState } from '@/context-store/states/contextStoreTargetedRecordsRuleComponentState';
import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { selectedRecordIdsComponentSelector } from '@/object-record/record-selection/states/selectors/selectedRecordIdsComponentSelector';
import { scopeListRecordIdsComponentState } from '@/scope-list/states/scopeListRecordIdsComponentState';
import { createAtomComponentSelector } from '@/ui/utilities/state/jotai/utils/createAtomComponentSelector';
import { viewBarSearchDraftComponentState } from '@/views/states/viewBarSearchDraftComponentState';
import { isDefined } from 'twenty-shared/utils';

export const areWholeViewCommandsBlockedComponentSelector =
  createAtomComponentSelector<boolean>({
    key: 'areWholeViewCommandsBlockedComponentSelector',
    componentInstanceContext: ContextStoreComponentInstanceContext,
    get:
      (context) =>
      ({ get }) => {
        const rule = get(
          contextStoreTargetedRecordsRuleComponentState,
          context,
        );
        // Unticking the last row by hand leaves the table in exclusion mode.
        const count =
          rule.mode === 'exclusion'
            ? get(contextStoreNumberOfSelectedRecordsComponentState, context)
            : rule.selectedRecordIds.length;
        if (count > 0) {
          return true;
        }

        const instanceId = get(
          contextStoreRecordIndexIdComponentState,
          context,
        );
        if (!isDefined(instanceId)) {
          return false;
        }

        // The context store can be one render behind the ticks and the debounced search.
        const index = { instanceId };
        return (
          get(selectedRecordIdsComponentSelector, index).length > 0 ||
          (isDefined(get(scopeListRecordIdsComponentState, index)) &&
            Boolean(
              get(anyFieldFilterValueComponentState, index) ||
              get(viewBarSearchDraftComponentState, index),
            ))
        );
      },
  });
