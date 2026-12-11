import { FieldMetadataType, ViewFilterOperand } from 'twenty-shared/types';

import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type RecordFilter } from '@/object-record/record-filter/types/RecordFilter';
import { toScopeListFilters } from '@/scope-list/utils/toScopeListFilters';

const objectMetadataItem = {
  readableFields: [
    { id: 'name-id', name: 'name', type: FieldMetadataType.TEXT },
    { id: 'owner-id', name: 'accountOwner', type: FieldMetadataType.RELATION },
    { id: 'creator-id', name: 'createdBy', type: FieldMetadataType.ACTOR },
  ],
} as unknown as EnrichedObjectMetadataItem;

const filter = (extra: Partial<RecordFilter>) =>
  ({
    fieldMetadataId: 'name-id',
    operand: ViewFilterOperand.CONTAINS,
    value: 'Labs',
    ...extra,
  }) as RecordFilter;

const convert = (recordFilters: RecordFilter[]) =>
  toScopeListFilters({ recordFilters, objectMetadataItem });

describe('toScopeListFilters', () => {
  it('passes a served filter on with the field name and the value as stored', () => {
    expect(
      convert([
        filter({}),
        filter({
          fieldMetadataId: 'creator-id',
          operand: ViewFilterOperand.IS,
          value: '["API"]',
          subFieldName: 'source',
        }),
      ]),
    ).toEqual([
      { field: 'name', operand: 'CONTAINS', value: 'Labs', subFieldName: null },
      {
        field: 'createdBy',
        operand: 'IS',
        value: '["API"]',
        subFieldName: 'source',
      },
    ]);
  });

  it('gives up the whole view on any filter the server would refuse', () => {
    expect(
      convert([filter({ operand: ViewFilterOperand.IS })]),
    ).toBeUndefined();
    expect(
      convert([
        filter({
          fieldMetadataId: 'owner-id',
          relationTargetFieldMetadataId: 'name-id',
        }),
      ]),
    ).toBeUndefined();
    expect(
      convert([
        filter({
          fieldMetadataId: 'creator-id',
          operand: ViewFilterOperand.IS,
          subFieldName: 'name',
        }),
      ]),
    ).toBeUndefined();
    expect(
      convert([filter({ fieldMetadataId: 'unreadable' })]),
    ).toBeUndefined();
    expect(convert([filter({ value: 'x'.repeat(4001) })])).toBeUndefined();
    expect(
      convert(Array.from({ length: 21 }, () => filter({}))),
    ).toBeUndefined();
  });
});
