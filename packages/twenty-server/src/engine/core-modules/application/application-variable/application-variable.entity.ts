import { Field, ObjectType } from '@nestjs/graphql';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

import { FieldMetadataType } from 'twenty-shared/types';
import {
  APPLICATION_VARIABLE_SCOPES,
  DEFAULT_APPLICATION_VARIABLE_SCOPE,
  type ApplicationVariableOption,
  type ApplicationVariableScope,
  type ApplicationVariableType,
} from 'twenty-shared/application';

import { UUIDScalarType } from 'src/engine/api/graphql/workspace-schema-builder/graphql-types/scalars';
import { type EncryptedString } from 'src/engine/core-modules/secret-encryption/branded-strings/encrypted-string.type';
import { SyncableEntity } from 'src/engine/workspace-manager/types/syncable-entity.interface';

@Entity({
  name: 'applicationVariable',
  schema: 'core',
})
@ObjectType('ApplicationVariable')
// userApplicationVariableValue's foreign key references (id, scope), and
// Postgres needs a unique constraint on exactly the referenced columns.
@Unique('IDX_APPLICATION_VARIABLE_ID_SCOPE_UNIQUE', ['id', 'scope'])
// All values are always encrypted regardless of `isSecret`. The
// `isSecret` flag only controls display behavior (masked vs plaintext).
@Check('CHK_applicationVariable_value_encrypted', `"value" LIKE 'enc:v2:%'`)
@Check(
  'CHK_applicationVariable_deprecated_not_required',
  `NOT ("isRequired" AND "isDeprecated")`,
)
@Check(
  'CHK_applicationVariable_value_null_only_for_user_scope',
  `("scope" = 'USER') = ("value" IS NULL)`,
)
@Check(
  'CHK_applicationVariable_default_value_not_secret',
  `NOT ("isSecret" AND "defaultValue" IS NOT NULL)`,
)
export class ApplicationVariableEntity extends SyncableEntity {
  @Field(() => UUIDScalarType)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: false, type: 'text' })
  key: string;

  @Column({ nullable: true, type: 'text' })
  value: EncryptedString | null;

  @Column({ nullable: false, type: 'text', default: '' })
  description: string;

  @Column({ nullable: false, type: 'text', default: '' })
  label: string;

  @Column({ nullable: false, type: 'boolean', default: false })
  isSecret: boolean;

  @Column({ nullable: false, type: 'boolean', default: false })
  isDeprecated: boolean;

  @Column({ nullable: false, type: 'boolean', default: false })
  isRequired: boolean;

  @Column({ nullable: false, type: 'text', default: FieldMetadataType.TEXT })
  type: ApplicationVariableType;

  @Column({ nullable: true, type: 'jsonb', default: null })
  options: ApplicationVariableOption[] | null;

  @Column({
    nullable: false,
    type: 'enum',
    enum: APPLICATION_VARIABLE_SCOPES,
    default: DEFAULT_APPLICATION_VARIABLE_SCOPE,
  })
  scope: ApplicationVariableScope;

  // Metadata from the manifest, never written by a member or an admin, so a
  // sync can update it. It is plaintext because secrets cannot have one.
  @Column({ nullable: true, type: 'text' })
  defaultValue: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
