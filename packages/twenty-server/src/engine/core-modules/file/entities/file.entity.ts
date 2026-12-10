import {
  Check,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

import { type ApplicationRegistrationEntity } from 'src/engine/core-modules/application/application-registration/application-registration.entity';
import { ApplicationEntity } from 'src/engine/core-modules/application/application.entity';
import { FileSettings } from 'src/engine/core-modules/file/types/file-settings.type';
import {
  FILE_STATUS,
  FileStatus,
} from 'src/engine/core-modules/file/types/file-status.type';
import { type WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { nullableBigintColumnTransformer } from 'src/engine/twenty-orm/utils/nullable-bigint-column-transformer.util';

@Entity('file')
@Check(
  'CHK_FILE_PENDING_MIME_OCTET_STREAM',
  `"status" != 'PENDING' OR "mimeType" = 'application/octet-stream'`,
)
@Check(
  'CHK_FILE_WORKSPACE_ID_OR_APPLICATION_REGISTRATION_ID',
  `"workspaceId" IS NOT NULL OR "applicationRegistrationId" IS NOT NULL`,
)
@Check(
  'CHK_FILE_WORKSPACE_ID_XOR_APPLICATION_REGISTRATION_ID',
  `"workspaceId" IS NULL OR "applicationRegistrationId" IS NULL`,
)
@Index('IDX_FILE_WORKSPACE_ID', ['workspaceId'])
@Index('IDX_FILE_STATUS', ['status'])
@Unique('IDX_FILE_APPLICATION_ID_WORKSPACE_ID_PATH_UNIQUE', [
  'applicationId',
  'workspaceId',
  'path',
])
@Unique('IDX_FILE_APPLICATION_REGISTRATION_ID_PATH_UNIQUE', [
  'applicationRegistrationId',
  'path',
])
export class FileEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true, type: 'uuid' })
  workspaceId: string | null;

  @ManyToOne('WorkspaceEntity', {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'workspaceId' })
  workspace: Relation<WorkspaceEntity> | null;

  @Column({ nullable: true, type: 'uuid' })
  applicationId: string;

  @ManyToOne('ApplicationEntity', {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'applicationId' })
  application: Relation<ApplicationEntity>;

  @Column({ nullable: true, type: 'uuid' })
  applicationRegistrationId: string | null;

  @ManyToOne('ApplicationRegistrationEntity', {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'applicationRegistrationId' })
  applicationRegistration: Relation<ApplicationRegistrationEntity> | null;

  @Column({ nullable: false })
  path: string;

  @Column({
    nullable: false,
    type: 'bigint',
    transformer: nullableBigintColumnTransformer,
  })
  size: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamptz' })
  deletedAt: Date | null;

  @Column({ nullable: false, default: false })
  isStaticAsset: boolean;

  @Column({ nullable: true, type: 'jsonb' })
  settings: FileSettings | null;

  @Column({
    nullable: false,
    type: 'varchar',
    default: 'application/octet-stream',
  })
  mimeType: string;

  @Column({
    type: 'enum',
    enum: Object.values(FILE_STATUS),
    nullable: false,
    default: FILE_STATUS.UPLOADED,
  })
  status: FileStatus;

  @Column({ type: 'varchar', nullable: true })
  contentSha256: string | null;
}
