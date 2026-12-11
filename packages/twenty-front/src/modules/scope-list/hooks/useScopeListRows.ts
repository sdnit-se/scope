import { useContext, useEffect, useState } from 'react';
import { FieldMetadataType, RelationType } from 'twenty-shared/types';

import { dateLocaleState } from '@/localization/states/dateLocaleState';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { formatDateString } from '@/object-record/record-field/ui/utils/formatDateString';
import { formatDateTimeString } from '@/object-record/record-field/ui/utils/formatDateTimeString';
import { type ScopeListColumn } from '@/scope-list/types/ScopeListColumn';
import { type ScopeListRow } from '@/scope-list/types/ScopeListRow';
import { buildScopeListCell } from '@/scope-list/utils/buildScopeListCell';
import { findAllScopeRecords } from '@/scope-list/utils/findAllScopeRecords';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { UserContext } from '@/users/contexts/UserContext';

const isServedByScope = (fieldMetadataItem: FieldMetadataItem) =>
  fieldMetadataItem.type !== FieldMetadataType.MORPH_RELATION &&
  (fieldMetadataItem.type !== FieldMetadataType.RELATION ||
    fieldMetadataItem.relation?.type === RelationType.MANY_TO_ONE);

export type ScopeListRowsState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'loaded'; rows: ScopeListRow[] };

export const useScopeListRows = ({
  objectMetadataItem,
  columns,
}: {
  objectMetadataItem: EnrichedObjectMetadataItem;
  columns: ScopeListColumn[];
}): ScopeListRowsState => {
  const { dateFormat, timeFormat, timeZone } = useContext(UserContext);
  const { localeCatalog } = useAtomStateValue(dateLocaleState);
  const [state, setState] = useState<ScopeListRowsState>({
    status: 'loading',
  });

  // Keyed by name, so resizing or reordering a column does not reload the list
  const servedFieldNames = columns
    .map((column) => column.fieldMetadataItem)
    .filter(isServedByScope)
    .map((field) => field.name)
    .join(',');

  useEffect(() => {
    const controller = new AbortController();

    const servedFields = objectMetadataItem.fields.filter((field) =>
      servedFieldNames.split(',').includes(field.name),
    );

    const formatDate = (
      isoDate: string,
      fieldMetadataItem: FieldMetadataItem,
    ) => {
      const format =
        fieldMetadataItem.type === FieldMetadataType.DATE
          ? formatDateString
          : formatDateTimeString;

      return format({
        value: isoDate,
        timeZone,
        dateFormat,
        timeFormat,
        dateFieldSettings: fieldMetadataItem.settings ?? undefined,
        localeCatalog,
      });
    };

    setState({ status: 'loading' });

    findAllScopeRecords(
      {
        object: objectMetadataItem.nameSingular,
        fields: servedFields.map((field) => field.name),
      },
      controller.signal,
    )
      .then((records) => {
        const rows = records.map((record) => {
          const cells = servedFields.map(
            (fieldMetadataItem) =>
              [
                fieldMetadataItem.name,
                buildScopeListCell({
                  value: record[fieldMetadataItem.name],
                  fieldMetadataItem,
                  isLabelIdentifier:
                    fieldMetadataItem.id ===
                    objectMetadataItem.labelIdentifierFieldMetadataId,
                  formatDate,
                }),
              ] as const,
          );

          return {
            id: record.id,
            cellByFieldName: Object.fromEntries(cells),
            searchText: cells
              .map(([, cell]) => cell.text)
              .join(' ')
              .toLocaleLowerCase(),
          };
        });

        setState({ status: 'loaded', rows });
      })
      .catch(
        () => !controller.signal.aborted && setState({ status: 'failed' }),
      );

    // A view's columns can settle after the first render; drop the answer for the old ones unread
    return () => controller.abort();
  }, [
    objectMetadataItem,
    servedFieldNames,
    dateFormat,
    timeFormat,
    timeZone,
    localeCatalog,
  ]);

  return state;
};
