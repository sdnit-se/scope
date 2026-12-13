import { useSearchParams } from 'react-router-dom';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';

import { visibleRecordFieldsComponentSelector } from '@/object-record/record-field/states/visibleRecordFieldsComponentSelector';
import { hasRecordGroupsComponentSelector } from '@/object-record/record-group/states/selectors/hasRecordGroupsComponentSelector';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { recordIndexViewTypeState } from '@/object-record/record-index/states/recordIndexViewTypeState';
import { currentRecordSortsComponentState } from '@/object-record/record-sort/states/currentRecordSortsComponentState';
import { SCOPE_LIST_DRAWN_FIELD_TYPES } from '@/scope-list/constants/ScopeListDrawnFieldTypes';
import { useScopeListFilters } from '@/scope-list/hooks/useScopeListFilters';
import { useAtomComponentSelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentSelectorValue';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { ViewType } from '@/views/types/ViewType';

const STORAGE_KEY = doNotTranslate('twenty-scope-list');

// Storage can be missing or blocked; the choice then lasts until the page reloads
const readIsScopeListOn = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
};

let isScopeListOn = readIsScopeListOn();

const rememberIsScopeListOn = (isOn: boolean) => {
  isScopeListOn = isOn;

  try {
    if (isOn) {
      localStorage.setItem(STORAGE_KEY, 'on');
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    return;
  }
};

// ?list=scope switches the list on for this browser, on every object, until ?list=table switches it off.
// The list replaces table views only. A view with record groups, filters one records.find call cannot express, or a
// column the list does not draw keeps the table without asking. Undefined while the list is on and the view's type
// is not yet known, so nothing is drawn or counted for a view that may turn out to be the list's.
export const useIsScopeListShown = (): boolean | undefined => {
  const [searchParams] = useSearchParams();
  const { objectMetadataItem, recordIndexId } = useRecordIndexContextOrThrow();
  const recordIndexViewType = useAtomComponentStateValue(
    recordIndexViewTypeState,
    recordIndexId,
  );
  const currentRecordSorts = useAtomComponentStateValue(
    currentRecordSortsComponentState,
  );
  const scopeListFilters = useScopeListFilters();
  const hasRecordGroups = useAtomComponentSelectorValue(
    hasRecordGroupsComponentSelector,
  );
  const visibleRecordFields = useAtomComponentSelectorValue(
    visibleRecordFieldsComponentSelector,
  );
  const list = searchParams.get('list');

  if (list === 'scope' || list === 'table') {
    rememberIsScopeListOn(list === 'scope');
  }

  const drawsEveryColumn = visibleRecordFields.every((recordField) => {
    const fieldMetadataItem = objectMetadataItem.fields.find(
      (field) => field.id === recordField.fieldMetadataItemId,
    );

    return (
      !isDefined(fieldMetadataItem) ||
      SCOPE_LIST_DRAWN_FIELD_TYPES.includes(fieldMetadataItem.type)
    );
  });

  if (!isScopeListOn) {
    return false;
  }

  if (!isDefined(recordIndexViewType)) {
    return undefined;
  }

  return (
    recordIndexViewType === ViewType.TABLE &&
    isDefined(scopeListFilters) &&
    !hasRecordGroups &&
    currentRecordSorts.length <= 1 &&
    !isDefined(currentRecordSorts[0]?.subFieldName) &&
    drawsEveryColumn
  );
};
