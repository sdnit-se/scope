import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type IdentifierChipGeneratorPerObject } from '@/object-metadata/contexts/PreComputedChipGeneratorsContext';
import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { type ThemeType } from 'twenty-ui/theme';

export type ScopeListCellContext = {
  objectMetadataItem: EnrichedObjectMetadataItem;
  objectMetadataItems: EnrichedObjectMetadataItem[];
  workspaceMemberById: Map<string, ObjectRecord>;
  identifierChipGeneratorPerObject: IdentifierChipGeneratorPerObject;
  isTimeZoneShown: boolean;
  theme: ThemeType;
  openRelatedRecord: (objectNameSingular: string, recordId: string) => void;
};
