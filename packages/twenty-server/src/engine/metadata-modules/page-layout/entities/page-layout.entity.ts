import { ObjectType } from '@nestjs/graphql';

import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';

import { NavigationMenuItemEntity } from 'src/engine/metadata-modules/navigation-menu-item/entities/navigation-menu-item.entity';
import { ObjectMetadataEntity } from 'src/engine/metadata-modules/object-metadata/object-metadata.entity';
import { PageLayoutTabEntity } from 'src/engine/metadata-modules/page-layout-tab/entities/page-layout-tab.entity';
import { PageLayoutType } from 'twenty-shared/types';
import { SyncableEntity } from 'src/engine/workspace-manager/types/syncable-entity.interface';

@Entity({ name: 'pageLayout', schema: 'core' })
@Index('IDX_PAGE_LAYOUT_APPLICATION_ID', ['applicationId'])
@ObjectType('PageLayout')
@Index(
  'IDX_PAGE_LAYOUT_OBJECT_METADATA_ID_WORKSPACE_ID',
  ['objectMetadataId', 'workspaceId'],
  { where: '"objectMetadataId" IS NOT NULL' },
)
@Index(
  'IDX_PAGE_LAYOUT_DEFAULT_TAB_TO_FOCUS_ID',
  ['defaultTabToFocusOnMobileAndSidePanelId'],
  { where: '"defaultTabToFocusOnMobileAndSidePanelId" IS NOT NULL' },
)
export class PageLayoutEntity
  extends SyncableEntity
  implements Required<PageLayoutEntity>
{
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false })
  name: string;

  @Column({
    type: 'enum',
    enum: Object.values(PageLayoutType),
    nullable: false,
    default: PageLayoutType.RECORD_PAGE,
  })
  type: PageLayoutType;

  @Column({ nullable: true, type: 'uuid' })
  objectMetadataId: string | null;

  @ManyToOne(() => ObjectMetadataEntity, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'objectMetadataId' })
  objectMetadata: Relation<ObjectMetadataEntity> | null;

  @OneToMany(() => PageLayoutTabEntity, (tab) => tab.pageLayout, {
    cascade: true,
  })
  tabs: Relation<PageLayoutTabEntity[]>;

  @OneToMany(
    () => NavigationMenuItemEntity,
    (navigationMenuItem) => navigationMenuItem.pageLayout,
  )
  navigationMenuItems: Relation<NavigationMenuItemEntity[]>;

  @Column({ nullable: true, type: 'uuid' })
  defaultTabToFocusOnMobileAndSidePanelId: string | null;

  @ManyToOne(() => PageLayoutTabEntity, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'defaultTabToFocusOnMobileAndSidePanelId' })
  defaultTabToFocusOnMobileAndSidePanel: Relation<PageLayoutTabEntity> | null;

  @Column({ nullable: false, default: false, type: 'boolean' })
  isSystemSideEffect: boolean;

  // Record pages render their first tab as a pinned side column; unpinning it
  // hands that tab back to the tab list without picking another one.
  @Column({ nullable: false, default: true, type: 'boolean' })
  isFirstTabPinned: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamptz' })
  deletedAt: Date | null;
}
