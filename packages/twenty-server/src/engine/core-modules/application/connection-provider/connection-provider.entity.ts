import {
  CONNECTION_PROVIDER_SCOPES,
  type ConnectionProviderScope,
  type ConnectionProviderType,
  DEFAULT_CONNECTION_PROVIDER_SCOPE,
  type StoredCustomConnectionProviderConfig,
  type StoredOAuthConnectionProviderConfig,
} from 'twenty-shared/application';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

import { SyncableEntity } from 'src/engine/workspace-manager/types/syncable-entity.interface';

@Entity({ name: 'connectionProvider', schema: 'core' })
@Unique('IDX_CONNECTION_PROVIDER_NAME_APPLICATION_UNIQUE', [
  'name',
  'applicationId',
])
@Index('IDX_CONNECTION_PROVIDER_APPLICATION_ID', ['applicationId'])
export class ConnectionProviderEntity
  extends SyncableEntity
  implements Required<ConnectionProviderEntity>
{
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false, type: 'varchar' })
  name: string;

  @Column({ nullable: false, type: 'varchar' })
  displayName: string;

  @Column({ nullable: true, type: 'varchar' })
  logo: string | null;

  @Column({ nullable: false, type: 'varchar' })
  type: ConnectionProviderType;

  @Column({
    nullable: false,
    type: 'enum',
    enum: CONNECTION_PROVIDER_SCOPES,
    default: DEFAULT_CONNECTION_PROVIDER_SCOPE,
  })
  scope: ConnectionProviderScope;

  @Column({ nullable: true, type: 'jsonb' })
  oauthConfig: StoredOAuthConnectionProviderConfig | null;

  @Column({ nullable: true, type: 'jsonb' })
  customConfig: StoredCustomConnectionProviderConfig | null;

  @Column({ nullable: true, type: 'uuid' })
  identifyAccountLogicFunctionUniversalIdentifier: string | null;

  @Column({ nullable: true, type: 'uuid' })
  onConnectLogicFunctionUniversalIdentifier: string | null;

  @Column({ nullable: true, type: 'uuid' })
  onDisconnectLogicFunctionUniversalIdentifier: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
