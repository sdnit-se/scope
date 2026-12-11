import { FieldMetadataType, ViewFilterOperand } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { type Filter } from '~/generated/scope';

// The pairs records.find serves (sdnit-se/scope#75); any other is refused by name
const OPERANDS_BY_FIELD_TYPE: Partial<
  Record<FieldMetadataType, ViewFilterOperand[]>
> = {
  [FieldMetadataType.SELECT]: [
    ViewFilterOperand.IS,
    ViewFilterOperand.IS_NOT,
    ViewFilterOperand.IS_EMPTY,
  ],
  [FieldMetadataType.RELATION]: [
    ViewFilterOperand.IS,
    ViewFilterOperand.IS_EMPTY,
  ],
  [FieldMetadataType.MULTI_SELECT]: [
    ViewFilterOperand.CONTAINS,
    ViewFilterOperand.DOES_NOT_CONTAIN,
    ViewFilterOperand.IS_NOT_EMPTY,
  ],
  [FieldMetadataType.DATE_TIME]: [
    ViewFilterOperand.IS_IN_PAST,
    ViewFilterOperand.IS_EMPTY,
    ViewFilterOperand.IS_NOT_EMPTY,
    ViewFilterOperand.IS_AFTER,
  ],
  [FieldMetadataType.TEXT]: [
    ViewFilterOperand.IS_NOT_EMPTY,
    ViewFilterOperand.CONTAINS,
  ],
  [FieldMetadataType.NUMBER]: [ViewFilterOperand.GREATER_THAN_OR_EQUAL],
  [FieldMetadataType.BOOLEAN]: [ViewFilterOperand.IS],
  [FieldMetadataType.EMAILS]: [
    ViewFilterOperand.CONTAINS,
    ViewFilterOperand.IS_NOT_EMPTY,
  ],
  [FieldMetadataType.ACTOR]: [ViewFilterOperand.IS],
};

const ACTOR_PARTS = ['source', 'workspaceMemberId'];
const MAX_FILTERS = 20;
const MAX_VALUE_LENGTH = 4000;

// A view's filters as records.find takes them, or undefined when the server would refuse one
export const toScopeListFilters = ({
  recordFilters,
  objectMetadataItem,
}: {
  recordFilters: RecordFilter[];
  objectMetadataItem: EnrichedObjectMetadataItem;
}): Filter[] | undefined => {
  if (recordFilters.length > MAX_FILTERS) {
    return undefined;
  }

  const filters: Filter[] = [];

  for (const recordFilter of recordFilters) {
    const field = objectMetadataItem.readableFields.find(
      (readableField) => readableField.id === recordFilter.fieldMetadataId,
    );

    const isServed =
      isDefined(field) &&
      !isDefined(recordFilter.relationTargetFieldMetadataId) &&
      (OPERANDS_BY_FIELD_TYPE[field.type] ?? []).includes(
        recordFilter.operand,
      ) &&
      (field.type !== FieldMetadataType.ACTOR ||
        ACTOR_PARTS.includes(recordFilter.subFieldName ?? '')) &&
      recordFilter.value.length <= MAX_VALUE_LENGTH;

    if (!isServed) {
      return undefined;
    }

    filters.push({
      field: field.name,
      operand: recordFilter.operand,
      value: recordFilter.value,
      subFieldName: recordFilter.subFieldName ?? null,
    });
  }

  return filters;
};
