import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { usePushFocusItemToFocusStack } from '@/ui/utilities/focus/hooks/usePushFocusItemToFocusStack';
import { useRemoveFocusItemFromFocusStackById } from '@/ui/utilities/focus/hooks/useRemoveFocusItemFromFocusStackById';
import { FocusComponentType } from '@/ui/utilities/focus/types/FocusComponentType';
import { useAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentState';
import { styled } from '@linaria/react';
import { useLingui } from '@lingui/react/macro';
import { useEffect, useId, useState } from 'react';
import { SearchInput } from 'twenty-ui/components/input';
import { useDebouncedCallback } from 'use-debounce';

const StyledContainer = styled.div`
  width: 220px;
`;

export const ViewBarSearchInput = () => {
  const { t } = useLingui();
  const focusId = `view-bar-search-input-${useId()}`;

  const [anyFieldFilterValue, setAnyFieldFilterValue] = useAtomComponentState(
    anyFieldFilterValueComponentState,
  );

  // Each change of the search queries the list and its counts, so typed text waits for a pause.
  const [typedValue, setTypedValue] = useState<string | null>(null);

  const applyTypedValue = useDebouncedCallback((value: string) => {
    setAnyFieldFilterValue(value);
    setTypedValue(null);
  }, 300);

  const { pushFocusItemToFocusStack } = usePushFocusItemToFocusStack();
  const { removeFocusItemFromFocusStackById } =
    useRemoveFocusItemFromFocusStackById();

  useEffect(
    () => () => {
      removeFocusItemFromFocusStackById({ focusId });
    },
    [focusId, removeFocusItemFromFocusStackById],
  );

  const handleFocus = () => {
    pushFocusItemToFocusStack({
      focusId,
      component: {
        type: FocusComponentType.TEXT_INPUT,
        instanceId: focusId,
      },
      globalHotkeysConfig: {
        enableGlobalHotkeysConflictingWithKeyboard: false,
      },
    });
  };

  const handleBlur = () => {
    applyTypedValue.flush();
    removeFocusItemFromFocusStackById({ focusId });
  };

  return (
    <StyledContainer>
      <SearchInput
        size="sm"
        value={typedValue ?? anyFieldFilterValue}
        placeholder={t`Search`}
        onChange={(event) => {
          setTypedValue(event.target.value);
          applyTypedValue(event.target.value);
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
    </StyledContainer>
  );
};
