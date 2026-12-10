import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

import {
  MetadataReadability,
  MetadataWritability,
  ObjectOpenRecordIn,
  ObjectSharingReach,
} from 'twenty-shared/types';
import { type ObjectPermissionAction } from 'twenty-shared/application';

import { type WorkspaceEntityDuplicateCriteria } from 'src/engine/api/graphql/workspace-query-builder/types/workspace-entity-duplicate-criteria.type';
import { WasRemovedInUpgrade } from 'src/engine/core-modules/upgrade/decorators/was-removed-in-upgrade.decorator';
import { CommandMenuItemEntity } from 'src/engine/metadata-modules/command-menu-item/entities/command-menu-item.entity';
import { FieldMetadataEntity } from 'src/engine/metadata-modules/field-metadata/field-metadata.entity';
import { IndexMetadataEntity } from 'src/engine/metadata-modules/index-metadata/index-metadata.entity';
import { NavigationMenuItemEntity } from 'src/engine/metadata-modules/navigation-menu-item/entities/navigation-menu-item.entity';
import { type ObjectMetadataOverrides } from 'src/engine/metadata-modules/object-metadata/types/object-metadata-overrides.type';
import { FieldPermissionEntity } from 'src/engine/metadata-modules/object-permission/field-permission/field-permission.entity';
import { ObjectPermissionEntity } from 'src/engine/metadata-modules/object-permission/object-permission.entity';
import { PageLayoutEntity } from 'src/engine/metadata-modules/page-layout/entities/page-layout.entity';
import { SearchFieldMetadataEntity } from 'src/engine/metadata-modules/search-field-metadata/search-field-metadata.entity';
import { ViewEntity } from 'src/engine/metadata-modules/view/entities/view.entity';
import { SyncableEntity } from 'src/engine/workspace-manager/types/syncable-entity.interface';
import { type AuthoredOverrides } from 'src/engine/metadata-modules/overrides/types/authored-overrides.type';
import { type JsonbProperty } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/jsonb-property.type';

@Entity('objectMetadata')
@Index('IDX_OBJECT_METADATA_APPLICATION_ID', ['applicationId'])
@Unique('IDX_OBJECT_METADATA_NAME_SINGULAR_WORKSPACE_ID_UNIQUE', [
  'nameSingular',
  'workspaceId',
])
@Unique('IDX_OBJECT_METADATA_NAME_PLURAL_WORKSPACE_ID_UNIQUE', [
  'namePlural',
  'workspaceId',
])
export class ObjectMetadataEntity
  extends SyncableEntity
  implements Required<ObjectMetadataEntity>
{
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // @deprecated - FK dropped, column kept for data preservation only
  @Column({ nullable: true, type: 'uuid' })
  dataSourceId: string;

  @Column({ nullable: false })
  nameSingular: string;

  @Column({ nullable: false })
  namePlural: string;

  @Column({ nullable: false })
  labelSingular: string;

  @Column({ nullable: false })
  labelPlural: string;

  @Column({ nullable: true, type: 'text' })
  description: string | null;

  @Column({ nullable: true, type: 'varchar' })
  icon: string | null;

  @Column({ nullable: true, type: 'text' })
  color: string | null;

  @Column({
    type: 'enum',
    enum: Object.values(ObjectOpenRecordIn),
    default: ObjectOpenRecordIn.USER_CHOICE,
  })
  openRecordIn: ObjectOpenRecordIn;

  @Column({ type: 'jsonb', nullable: true })
  overrides: JsonbProperty<AuthoredOverrides<ObjectMetadataOverrides>> | null;

  /**
   * @deprecated
   */
  @Column({ nullable: false })
  targetTableName: string;

  @Column({ default: false })
  isRemote: boolean;

  @Column({ default: false })
  isActive: boolean;

  @Column({ default: false })
  isSystem: boolean;

  @Column({ default: true })
  isUIEditable: boolean;

  // Superseded by isUIEditable; not @WasRemovedInUpgrade yet as previous-release pods still SELECT it mid rolling deploy (core-team-issues#2542)
  @Column({ type: 'boolean', default: false })
  isUIReadOnly: WasRemovedInUpgrade<boolean>;

  @Column({ default: true })
  isUICreatable: boolean;

  @Column({
    type: 'enum',
    enum: Object.values(MetadataWritability),
    default: MetadataWritability.OPEN,
  })
  writability: MetadataWritability;

  @Column({
    type: 'enum',
    enum: Object.values(MetadataReadability),
    default: MetadataReadability.OPEN,
  })
  readability: MetadataReadability;

  @Column({ nullable: true, type: 'uuid', array: true })
  readabilityParentFieldUniversalIdentifiers: string[] | null;

  @Column({
    type: 'enum',
    enum: Object.values(ObjectSharingReach),
    default: ObjectSharingReach.WORKSPACE,
  })
  sharingReach: ObjectSharingReach;

  @Column({ type: 'jsonb', nullable: true })
  disabledObjectPermissionActions: JsonbProperty<
    ObjectPermissionAction[]
  > | null;

  @Column({ default: true })
  isAuditLogged: boolean;

  @Column({ default: false })
  isSearchable: boolean;

  @Column({ type: 'jsonb', nullable: true })
  duplicateCriteria: JsonbProperty<WorkspaceEntityDuplicateCriteria[]> | null;

  @Column({ nullable: true, type: 'varchar' })
  shortcut: string | null;

  // TODO: This should not be nullable - legacy field introduced when label identifier was nullable
  // TODO: This should be a joinColumn and we should have a FK on this too https://github.com/twentyhq/core-team-issues/issues/2172
  @Column({ nullable: true, type: 'uuid' })
  labelIdentifierFieldMetadataId: string | null;

  @Column({ nullable: true, type: 'uuid' })
  imageIdentifierFieldMetadataId: string | null;

  @Column({ default: false })
  isLabelSyncedWithName: boolean;

  @OneToMany(() => FieldMetadataEntity, (field) => field.object, {
    cascade: true,
  })
  fields: Relation<FieldMetadataEntity[]>;

  @OneToMany(() => IndexMetadataEntity, (index) => index.objectMetadata, {
    cascade: true,
  })
  indexMetadatas: Relation<IndexMetadataEntity[]>;

  @OneToMany(
    () => SearchFieldMetadataEntity,
    (searchFieldMetadata) => searchFieldMetadata.objectMetadata,
    {
      cascade: true,
    },
  )
  searchFieldMetadatas: Relation<SearchFieldMetadataEntity[]>;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(
    () => ObjectPermissionEntity,
    (objectPermission) => objectPermission.objectMetadata,
    {
      cascade: true,
    },
  )
  objectPermissions: Relation<ObjectPermissionEntity[]>;

  @OneToMany(
    () => FieldPermissionEntity,
    (fieldPermission) => fieldPermission.objectMetadata,
    {
      cascade: true,
    },
  )
  fieldPermissions: Relation<FieldPermissionEntity[]>;

  @OneToMany(() => ViewEntity, (view) => view.objectMetadata, {
    cascade: true,
  })
  views: Relation<ViewEntity[]>;

  @OneToMany(
    () => PageLayoutEntity,
    (pageLayout) => pageLayout.objectMetadata,
    {
      cascade: true,
    },
  )
  pageLayouts: Relation<PageLayoutEntity[]>;

  @OneToMany(
    () => CommandMenuItemEntity,
    (commandMenuItem) => commandMenuItem.navigationTargetObjectMetadata,
  )
  commandMenuItems: Relation<CommandMenuItemEntity[]>;

  @OneToMany(
    () => NavigationMenuItemEntity,
    (navigationMenuItem) => navigationMenuItem.targetObjectMetadata,
  )
  navigationMenuItems: Relation<NavigationMenuItemEntity[]>;
}
