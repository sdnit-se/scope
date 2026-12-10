import { type TimelineActivityAction } from 'twenty-shared/timeline';
import { type APP_LOCALES } from 'twenty-shared/translations';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

import { OverridableEntity } from 'src/engine/workspace-manager/types/overridable-entity.type';

export type TimelineActivityTypeOverrides = {
  isActive?: boolean;
  label?: string;
  icon?: string | null;
  translations?: Partial<
    Record<keyof typeof APP_LOCALES, { label?: string | null }>
  > | null;
};

@Entity({ name: 'timelineActivityType', schema: 'core' })
@Unique('IDX_TIMELINE_ACTIVITY_TYPE_APPLICATION_WORKSPACE_NAME_UNIQUE', [
  'applicationId',
  'workspaceId',
  'name',
])
@Index('IDX_TIMELINE_ACTIVITY_TYPE_BASE_EMIT_SLOT_UNIQUE', {
  synchronize: false,
})
@Index('IDX_TIMELINE_ACTIVITY_TYPE_OVERRIDE_EMIT_SLOT_UNIQUE', {
  synchronize: false,
})
export class TimelineActivityTypeEntity
  extends OverridableEntity<TimelineActivityTypeOverrides>
  implements Required<TimelineActivityTypeEntity>
{
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false, type: 'varchar' })
  name: string;

  @Column({ nullable: false, type: 'varchar' })
  label: string;

  // The verb automatic audit writers resolve the type by; null leaves it to explicit writers addressing its identifier
  @Column({ nullable: true, type: 'varchar' })
  action: TimelineActivityAction | null;

  @Column({ nullable: true, type: 'varchar' })
  icon: string | null;

  // Native renderers reserve identifiers here so snapshots resolve live-first like application front components
  @Column({ nullable: true, type: 'uuid' })
  frontComponentUniversalIdentifier: string | null;

  // Soft reference resolved through the flat maps at write time; null means any object
  @Column({ nullable: true, type: 'uuid' })
  objectUniversalIdentifier: string | null;

  @Column({ nullable: true, type: 'uuid' })
  targetRelationFieldUniversalIdentifier: string | null;

  @Column({ nullable: true, type: 'uuid', array: true })
  triggerFieldUniversalIdentifiers: string[] | null;

  // Source field holding the moment linked activities anchor at (email receivedAt, event startsAt); null keeps the write time
  @Column({ nullable: true, type: 'uuid' })
  happensAtFieldUniversalIdentifier: string | null;

  @Column({ nullable: true, type: 'uuid' })
  replacesTimelineActivityTypeUniversalIdentifier: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
