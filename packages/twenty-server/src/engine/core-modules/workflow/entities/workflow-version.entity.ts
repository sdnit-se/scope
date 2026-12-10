import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { SyncableEntity } from 'src/engine/workspace-manager/types/syncable-entity.interface';
import { type WorkflowAction } from 'src/modules/workflow/workflow-executor/workflow-actions/types/workflow-action.type';
import { type WorkflowTrigger } from 'src/modules/workflow/workflow-trigger/types/workflow-trigger.type';

export enum WorkflowVersionStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  DEACTIVATED = 'DEACTIVATED',
  ARCHIVED = 'ARCHIVED',
}

@Entity({ name: 'workflowVersion', schema: 'core' })
@Index('IDX_WORKFLOW_VERSION_WORKSPACE_ID', ['workspaceId'])
@Index(
  'IDX_WORKFLOW_VERSION_ONE_ACTIVE_PER_WORKFLOW',
  ['workspaceId', 'coreWorkflowId'],
  {
    unique: true,
    where: `"status" = 'ACTIVE'`,
  },
)
@Index(
  'IDX_WORKFLOW_VERSION_WORKSPACE_VERSION_ID',
  ['workspaceId', 'workspaceWorkflowVersionId'],
  {
    unique: true,
    where: '"workspaceWorkflowVersionId" IS NOT NULL',
  },
)
@Index('IDX_WORKFLOW_VERSION_APPLICATION_ID', ['applicationId'])
export class WorkflowVersionEntity extends SyncableEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'boolean', default: false })
  isSystemSideEffect: boolean;

  @Column({ type: 'jsonb', nullable: true })
  triggers: WorkflowTrigger[] | null;

  @Column({ type: 'jsonb', nullable: true })
  steps: WorkflowAction[] | null;

  @Column({
    type: 'enum',
    enum: WorkflowVersionStatus,
    default: WorkflowVersionStatus.DRAFT,
    nullable: false,
  })
  status: WorkflowVersionStatus;

  @Column({ type: 'uuid', nullable: true })
  workflowId: string | null;

  @Column({ type: 'uuid', nullable: false })
  coreWorkflowId: string | null;

  @Column({ type: 'uuid', nullable: true })
  workspaceWorkflowVersionId: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
