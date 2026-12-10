import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';

import { WorkflowVisibility } from 'twenty-shared/types';

import { UserWorkspaceEntity } from 'src/engine/core-modules/user-workspace/user-workspace.entity';
import { SyncableEntity } from 'src/engine/workspace-manager/types/syncable-entity.interface';

@Entity({ name: 'workflow', schema: 'core' })
@Index('IDX_WORKFLOW_WORKSPACE_ID', ['workspaceId'])
@Index('IDX_WORKFLOW_APPLICATION_ID', ['applicationId'])
@Index('IDX_WORKFLOW_VISIBILITY_CREATED_BY', [
  'workspaceId',
  'visibility',
  'createdByUserWorkspaceId',
])
export class WorkflowEntity extends SyncableEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', nullable: true })
  name: string | null;

  @Column({ type: 'text', nullable: true })
  versionDefinitionHash: string | null;

  @Column({ type: 'uuid', nullable: true })
  lastPublishedVersionId: string | null;

  @Column({ type: 'uuid', nullable: true })
  workspaceWorkflowId: string | null;

  @Column({ type: 'uuid', nullable: true })
  lastPublishedCoreWorkflowVersionId: string | null;

  // Enforced where ids resolve (CoreWorkflowIdResolutionService), so a private workflow's versions and steps are unreachable too.
  @Column({
    type: 'varchar',
    nullable: false,
    default: WorkflowVisibility.WORKSPACE,
  })
  visibility: WorkflowVisibility;

  @Column({ type: 'boolean', nullable: false, default: false })
  isSystem: boolean;

  @Column({ type: 'uuid', nullable: true })
  createdByUserWorkspaceId: string | null;

  @ManyToOne(() => UserWorkspaceEntity, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({
    name: 'createdByUserWorkspaceId',
    foreignKeyConstraintName: 'FK_WORKFLOW_CREATED_BY_USER_WORKSPACE',
  })
  createdBy: Relation<UserWorkspaceEntity> | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
