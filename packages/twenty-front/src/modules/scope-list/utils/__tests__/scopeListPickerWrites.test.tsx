import { i18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { renderHook } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { type ReactNode } from 'react';
import { formatFieldMetadataItemAsFieldDefinition } from '@/object-metadata/utils/formatFieldMetadataItemAsFieldDefinition';
import { FieldContext } from '@/object-record/record-field/ui/contexts/FieldContext';
import { FieldWriteGateContext } from '@/object-record/record-field/ui/contexts/FieldWriteGateContext';
import { useCreateJunctionRecordWithNestedTarget } from '@/object-record/record-field/ui/hooks/useCreateJunctionRecordWithNestedTarget';
import { useUpdateJunctionRelationFromCell } from '@/object-record/record-field/ui/hooks/useUpdateJunctionRelationFromCell';
import { useAddNewRecordAndOpenSidePanel } from '@/object-record/record-field/ui/meta-types/input/hooks/useAddNewRecordAndOpenSidePanel';
import { useOpenFilesFieldInput } from '@/object-record/record-field/ui/meta-types/input/hooks/useOpenFilesFieldInput';
import { useUpdateMorphRelationOneToManyFieldInput } from '@/object-record/record-field/ui/meta-types/input/hooks/useUpdateMorphRelationOneToManyFieldInput';
import { useUpdateRelationOneToManyFieldInput } from '@/object-record/record-field/ui/meta-types/input/hooks/useUpdateRelationOneToManyFieldInput';
import { type FieldDefinition } from '@/object-record/record-field/ui/types/FieldDefinition';
import { type FieldRelationMetadata } from '@/object-record/record-field/ui/types/FieldMetadata';
import { isUsableJunctionConfig } from '@/object-record/record-field/ui/utils/junction/isUsableJunctionConfig';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { getMockFieldMetadataItemOrThrow } from '~/testing/utils/getMockFieldMetadataItemOrThrow';
import { getMockObjectMetadataItemOrThrow } from '~/testing/utils/getMockObjectMetadataItemOrThrow';
import { getTestEnrichedObjectMetadataItemsMock } from '~/testing/utils/getTestEnrichedObjectMetadataItemsMock';

const mockWrite = jest.fn();
const mockOpenFileUpload = jest.fn();
const mockUpload = jest.fn();
const mockItems = getTestEnrichedObjectMetadataItemsMock();
jest.mock('@/object-metadata/hooks/useObjectMetadataItems', () => ({
  useObjectMetadataItems: () => ({ objectMetadataItems: mockItems }),
}));
jest.mock('@/object-metadata/hooks/useObjectMetadataItem', () => ({
  useObjectMetadataItem: ({
    objectNameSingular,
  }: {
    objectNameSingular: string;
  }) => ({
    objectMetadataItem: mockItems.find(
      (item) => item.nameSingular === objectNameSingular,
    ),
  }),
}));
jest.mock(
  '@/object-record/hooks/useRecordOneToManyFieldAttachTargetRecord',
  () => ({
    useRecordOneToManyFieldAttachTargetRecord: () => ({
      recordOneToManyFieldAttachTargetRecord: mockWrite,
    }),
  }),
);
jest.mock(
  '@/object-record/hooks/useRecordOneToManyFieldDetachTargetRecord',
  () => ({
    useRecordOneToManyFieldDetachTargetRecord: () => ({
      recordOneToManyFieldDetachTargetRecord: mockWrite,
    }),
  }),
);
jest.mock('@/object-record/hooks/useCreateManyRecords', () => ({
  useCreateManyRecords: () => ({ createManyRecords: mockWrite }),
}));
jest.mock('@/object-record/hooks/useDeleteOneRecord', () => ({
  useDeleteOneRecord: () => ({ deleteOneRecord: mockWrite }),
}));
jest.mock('@/object-record/hooks/useCreateOneRecord', () => ({
  useCreateOneRecord: () => ({ createOneRecord: mockWrite }),
}));
jest.mock('@/object-record/hooks/useUpdateOneRecord', () => ({
  useUpdateOneRecord: () => ({ updateOneRecord: mockWrite }),
}));
jest.mock('@/object-record/hooks/useObjectPermissionsForObject', () => ({
  useObjectPermissionsForObject: () => ({ canUpdateObjectRecords: true }),
}));
jest.mock('@/object-metadata/hooks/useApolloCoreClient', () => ({
  useApolloCoreClient: () => ({}),
}));
jest.mock('@/side-panel/hooks/useOpenRecordInSidePanel', () => ({
  useOpenRecordInSidePanel: () => ({}),
}));
jest.mock('@/object-record/record-form/hooks/useRecordCreationForm', () => ({
  useRecordCreationForm: () => ({ createRecordWithOptionalForm: mockWrite }),
}));
jest.mock('@/file/hooks/useDirectFileUpload', () => ({
  useDirectFileUpload: () => ({ uploadFile: mockUpload }),
}));
jest.mock('@/file-upload/hooks/useFileUpload', () => ({
  useFileUpload: () => ({ openFileUpload: mockOpenFileUpload }),
}));
jest.mock('@/ui/utilities/focus/hooks/usePushFocusItemToFocusStack', () => ({
  usePushFocusItemToFocusStack: () => ({}),
}));
jest.mock('twenty-ui/components/feedback', () => ({
  useToast: () => ({ enqueueToast: jest.fn() }),
}));
const recordId = 'source';
const gate = { canWrite: jest.fn(() => false) };
const changed = jest.fn();
const setup = (source: string, name: string) => {
  const store = createStore();
  const atom = recordStoreFamilyState.atomFamily(recordId);
  store.set(atom, { id: recordId, __typename: source });
  store.sub(atom, changed);
  const objectMetadataItem = getMockObjectMetadataItemOrThrow(source);
  const fieldMetadataItem = getMockFieldMetadataItemOrThrow({
    objectMetadataItem,
    fieldName: name,
  });
  const fieldDefinition = formatFieldMetadataItemAsFieldDefinition({
    field: fieldMetadataItem,
    objectMetadataItem,
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <FieldWriteGateContext.Provider value={gate}>
        <FieldContext.Provider
          value={{
            recordId,
            fieldDefinition,
            isRecordFieldReadOnly: false,
            isLabelIdentifier: false,
          }}
        >
          <I18nProvider i18n={i18n}>{children}</I18nProvider>
        </FieldContext.Provider>
      </FieldWriteGateContext.Provider>
    </Provider>
  );
  return { wrapper, objectMetadataItem, fieldMetadataItem, fieldDefinition };
};
beforeEach(() => {
  jest.clearAllMocks();
});
afterEach(() => {
  expect(gate.canWrite).toHaveBeenCalled();
  expect(changed).not.toHaveBeenCalled();
  expect(mockWrite).not.toHaveBeenCalled();
});

it('refuses attaching, detaching or creating a related record', async () => {
  const { wrapper, objectMetadataItem, fieldMetadataItem } = setup(
    'company',
    'people',
  );
  const person = getMockObjectMetadataItemOrThrow('person');
  const { result } = renderHook(
    () => ({
      ...useUpdateRelationOneToManyFieldInput(),
      ...useAddNewRecordAndOpenSidePanel({
        objectMetadataItem,
        fieldMetadataItem,
        relationObjectMetadataItem: person,
        relationFieldMetadataItem: getMockFieldMetadataItemOrThrow({
          objectMetadataItem: person,
          fieldName: 'company',
        }),
        relationObjectMetadataNameSingular: 'person',
        recordId,
      }),
    }),
    { wrapper },
  );
  for (const isSelected of [true, false])
    await result.current.updateRelation({
      recordId: 'target',
      objectMetadataId: person.id,
      isSelected,
      isMatchingSearchFilter: true,
    });
  await result.current.createNewRecordAndOpenSidePanel?.('Veloro');
  expect(gate.canWrite).toHaveBeenCalledTimes(3);
});

it('refuses writes through a polymorphic picker', async () => {
  const { wrapper } = setup('pet', 'polymorphicHelper');
  const { result } = renderHook(useUpdateMorphRelationOneToManyFieldInput, {
    wrapper,
  });
  await result.current.updateMorphRelationOneToMany({
    recordId: 'target',
    objectMetadataId: getMockObjectMetadataItemOrThrow('surveyResult').id,
    isSelected: true,
  });
});

it('refuses both existing and new targets of a junction picker', async () => {
  const { wrapper, objectMetadataItem, fieldMetadataItem, fieldDefinition } =
    setup('rocket', 'taskTargets');
  const task = getMockObjectMetadataItemOrThrow('task');
  const { result } = renderHook(
    () => {
      const { junctionConfig, updateJunctionRelationFromCell } =
        useUpdateJunctionRelationFromCell({
          recordId,
          fieldMetadataItem,
          fieldDefinition:
            fieldDefinition as FieldDefinition<FieldRelationMetadata>,
        });
      const { createJunctionRecordWithNestedTarget } =
        useCreateJunctionRecordWithNestedTarget({
          junctionConfig: isUsableJunctionConfig(junctionConfig)
            ? junctionConfig
            : undefined,
          sourceObjectMetadataItem: objectMetadataItem,
          sourceFieldName: 'taskTargets',
          sourceRecordId: recordId,
        });
      return {
        updateJunctionRelationFromCell,
        createJunctionRecordWithNestedTarget,
      };
    },
    { wrapper },
  );
  await result.current.updateJunctionRelationFromCell({
    morphItem: {
      recordId: 'target',
      objectMetadataId: task.id,
      isSelected: true,
      isMatchingSearchFilter: true,
    },
  });
  await result.current.createJunctionRecordWithNestedTarget({
    targetObjectMetadataItemId: task.id,
  });
  expect(gate.canWrite).toHaveBeenCalledTimes(2);
});

it.each([true, false])(
  'checks before upload and again before attachment (initial refusal %s)',
  async (refuseImmediately) => {
    const { wrapper } = setup('company', 'people');
    if (!refuseImmediately) gate.canWrite.mockReturnValueOnce(true);
    mockUpload.mockResolvedValue({ id: 'file' });
    const { result } = renderHook(useOpenFilesFieldInput, { wrapper });
    await result.current.openFilesFieldInput({
      recordId,
      fieldMetadataId: 'files',
      fieldName: 'files',
      updateRecord: mockWrite,
    });
    await mockOpenFileUpload.mock.calls[0][0].onUpload([
      new File([], 'sample.txt'),
    ]);
    expect(mockUpload).toHaveBeenCalledTimes(refuseImmediately ? 0 : 1);
  },
);
