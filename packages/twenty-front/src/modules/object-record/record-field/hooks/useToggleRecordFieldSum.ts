import { useStore } from 'jotai';
import { useCallback, useState } from 'react';

import { useUpsertRecordField } from '@/object-record/record-field/hooks/useUpsertRecordField';
import { type RecordField } from '@/object-record/record-field/types/RecordField';
import { AggregateOperations } from '@/object-record/record-table/constants/AggregateOperations';
import { viewFieldAggregateOperationState } from '@/object-record/record-table/record-table-footer/states/viewFieldAggregateOperationState';
import { useSaveCurrentViewFields } from '@/views/hooks/useSaveCurrentViewFields';
import { mapRecordFieldToViewField } from '@/views/utils/mapRecordFieldToViewField';

// Writes the setting the table's footer writes, so the table and the new list agree. Turning the sum on replaces
// any other saved function; as with hiding a field, a person who may not change the view changes it for themselves.
export const useToggleRecordFieldSum = (recordIndexId: string) => {
  const store = useStore();
  const { upsertRecordField } = useUpsertRecordField(recordIndexId);
  const { saveViewFields } = useSaveCurrentViewFields();
  // A save compares against the view as last saved, so a second switch before the first save ends would be lost
  const [isSaving, setIsSaving] = useState(false);

  const toggleRecordFieldSum = useCallback(
    async (recordField: RecordField) => {
      const aggregateOperation =
        recordField.aggregateOperation === AggregateOperations.SUM
          ? null
          : AggregateOperations.SUM;
      const toggledRecordField = { ...recordField, aggregateOperation };

      upsertRecordField(toggledRecordField);
      // The table's footer reads its own copy
      store.set(
        viewFieldAggregateOperationState.atomFamily({
          viewFieldId: recordField.id,
        }),
        aggregateOperation,
      );
      setIsSaving(true);
      try {
        await saveViewFields([mapRecordFieldToViewField(toggledRecordField)]);
      } finally {
        setIsSaving(false);
      }
    },
    [store, upsertRecordField, saveViewFields],
  );

  return { toggleRecordFieldSum, isSaving };
};
