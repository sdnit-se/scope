import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

import { FieldMetadataEntity } from 'src/engine/metadata-modules/field-metadata/field-metadata.entity';
import { ObjectMetadataEntity } from 'src/engine/metadata-modules/object-metadata/object-metadata.entity';
import { SyncableEntity } from 'src/engine/workspace-manager/types/syncable-entity.interface';

@Entity({ name: 'searchFieldMetadata', schema: 'core' })
@Index('IDX_SEARCH_FIELD_METADATA_APPLICATION_ID', ['applicationId'])
@Unique('IDX_SEARCH_FIELD_METADATA_FIELD_OBJECT_UNIQUE', [
  'fieldMetadataId',
  'objectMetadataId',
])
@Index('IDX_SEARCH_FIELD_METADATA_TS_VECTOR_FIELD_METADATA_ID', [
  'tsVectorFieldMetadataId',
])
@Index('IDX_SEARCH_FIELD_METADATA_OBJECT_METADATA_ID', ['objectMetadataId'])
export class SearchFieldMetadataEntity extends SyncableEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false, type: 'uuid' })
  objectMetadataId: string;

  @ManyToOne(
    () => ObjectMetadataEntity,
    (objectMetadata) => objectMetadata.searchFieldMetadatas,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'objectMetadataId' })
  objectMetadata: Relation<ObjectMetadataEntity>;

  @Column({ nullable: false, type: 'uuid' })
  fieldMetadataId: string;

  @ManyToOne(
    () => FieldMetadataEntity,
    (fieldMetadata) => fieldMetadata.searchFieldMetadatas,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'fieldMetadataId' })
  fieldMetadata: Relation<FieldMetadataEntity>;

  @Column({ nullable: false, type: 'uuid' })
  tsVectorFieldMetadataId: string;

  @ManyToOne(() => FieldMetadataEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tsVectorFieldMetadataId' })
  tsVectorFieldMetadata: Relation<FieldMetadataEntity>;

  @Column({ nullable: false, type: 'float' })
  position: number;

  @Column({ nullable: false, default: true, type: 'boolean' })
  isSystemSideEffect: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
