import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { randomUUID } from 'node:crypto';
import { PermissionFlagType } from 'twenty-shared/constants';
import { WorkspaceActivationStatus } from 'twenty-shared/workspace';
import { IsNull, Repository } from 'typeorm';

import { RedisClientService } from 'src/engine/core-modules/redis-client/redis-client.service';
import { type EncryptedString } from 'src/engine/core-modules/secret-encryption/branded-strings/encrypted-string.type';
import { plaintextStringSchema } from 'src/engine/core-modules/secret-encryption/branded-strings/plaintext-string.type';
import { SecretEncryptionService } from 'src/engine/core-modules/secret-encryption/secret-encryption.service';
import { UserWorkspaceEntity } from 'src/engine/core-modules/user-workspace/user-workspace.entity';
import { PermissionsService } from 'src/engine/metadata-modules/permissions/permissions.service';

export type MailboxOwner = {
  workspaceId: string;
  userWorkspaceId: string;
};

export type LabelChoice = { id: string; label: string };
export type LabelNames = Record<string, string>;
export type LabelChange = { id: string; labelId: string; historyId: string };

export type SortingPlan = {
  id: string;
  account: string;
  names: LabelNames;
  choices: LabelChoice[];
  future: boolean;
};

export type SortingConnection = {
  account: string;
  refreshToken: string;
  scope: 'readonly' | 'modify';
  names?: LabelNames;
  historyId?: string;
  interrupted?: boolean;
};

type Temporary = {
  preview: { id: string; account: string; labels: string[]; inbox: string[] };
  consent: {
    id: string;
    verifier: string;
    account?: string;
    plan?: Omit<SortingPlan, 'id'>;
    scope: SortingConnection['scope'];
  };
  plan: SortingPlan;
};

@Injectable()
export class MailSortingStore {
  constructor(
    @InjectRepository(UserWorkspaceEntity)
    private readonly members: Repository<UserWorkspaceEntity>,
    private readonly permissions: PermissionsService,
    private readonly secrets: SecretEncryptionService,
    private readonly redis: RedisClientService,
  ) {}

  async owner(
    workspaceId: string,
    userWorkspaceId: string,
  ): Promise<MailboxOwner> {
    const member = await this.members.findOne({
      where: {
        id: userWorkspaceId,
        workspaceId,
        user: { disabled: false, deletedAt: IsNull() },
        workspace: {
          activationStatus: WorkspaceActivationStatus.ACTIVE,
          deletedAt: IsNull(),
        },
      },
      select: { id: true },
    });

    if (
      !member ||
      !(await this.permissions.userHasWorkspaceSettingPermission({
        workspaceId,
        userWorkspaceId,
        setting: PermissionFlagType.CONNECTED_ACCOUNTS,
        applicationId: undefined,
      }))
    )
      throw new ForbiddenException();

    return { userWorkspaceId, workspaceId };
  }

  async load(owner: MailboxOwner): Promise<SortingConnection | undefined> {
    const [row] = await this.members.sql<{ connection: EncryptedString }[]>`
      SELECT connection FROM scope.sortera WHERE member = ${owner.userWorkspaceId}
    `;

    if (!row) return;

    const { userWorkspaceId, connection } = JSON.parse(
      this.secrets.decryptVersionedOrThrow(row.connection, owner),
    );

    if (userWorkspaceId !== owner.userWorkspaceId)
      throw new ForbiddenException();

    return connection;
  }

  async save(owner: MailboxOwner, connection: SortingConnection) {
    const plaintext = plaintextStringSchema.parse(
      JSON.stringify({
        userWorkspaceId: owner.userWorkspaceId,
        connection,
      }),
    );

    await this.members.sql`
      INSERT INTO scope.sortera (member, connection)
      VALUES (${owner.userWorkspaceId}, ${this.secrets.encryptVersioned(plaintext, owner)})
      ON CONFLICT (member) DO UPDATE SET connection = EXCLUDED.connection
    `;
  }

  async undoCount({ userWorkspaceId }: MailboxOwner) {
    const [row] = await this.members.sql<{ count: number }[]>`
      SELECT count(*)::int AS count FROM scope.sortera_label WHERE member = ${userWorkspaceId}
    `;

    return row.count;
  }

  async undoBatch({ userWorkspaceId }: MailboxOwner) {
    return this.members.sql<LabelChange[]>`
      SELECT message_id AS id, label_id AS "labelId", history_id AS "historyId"
      FROM scope.sortera_label WHERE member = ${userWorkspaceId}
      ORDER BY message_id DESC LIMIT 50
    `;
  }

  async unsorted<Entry extends { id: string }>(
    { userWorkspaceId }: MailboxOwner,
    choices: Entry[],
  ) {
    if (!choices.length) return [];

    const rows = await this.members.sql<{ id: string }[]>`
      SELECT message_id AS id FROM scope.sortera_label
      WHERE member = ${userWorkspaceId} AND message_id = ANY(${choices.map(({ id }) => id)}::text[])
    `;
    const done = new Set(rows.map(({ id }) => id));

    return choices.filter(({ id }) => !done.has(id));
  }

  async record({ userWorkspaceId }: MailboxOwner, change: LabelChange) {
    await this.members.sql`
      INSERT INTO scope.sortera_label (member, message_id, label_id, history_id)
      VALUES (${userWorkspaceId}, ${change.id}, ${change.labelId}, ${change.historyId})
      ON CONFLICT DO NOTHING
    `;
  }

  async forget({ userWorkspaceId }: MailboxOwner, change: LabelChange) {
    await this.members.sql`
      DELETE FROM scope.sortera_label
      WHERE member = ${userWorkspaceId} AND message_id = ${change.id} AND history_id = ${change.historyId}
    `;
  }

  async disconnect(owner: MailboxOwner) {
    await this.members
      .sql`DELETE FROM scope.sortera WHERE member = ${owner.userWorkspaceId}`;
    await this.redis
      .getClient()
      .del(
        ...['preview', 'consent', 'plan'].map(
          (kind) => `sortera:${owner.userWorkspaceId}:${kind}`,
        ),
      );
  }

  async remember<Kind extends keyof Temporary>(
    owner: MailboxOwner,
    kind: Kind,
    data: Omit<Temporary[Kind], 'id'>,
  ) {
    const id = randomUUID();

    await this.redis
      .getClient()
      .set(
        `sortera:${owner.userWorkspaceId}:${kind}`,
        JSON.stringify({ ...data, id }),
        'EX',
        15 * 60,
      );

    return id;
  }

  async recall<Kind extends keyof Temporary>(
    owner: MailboxOwner,
    kind: Kind,
    take = false,
  ): Promise<Temporary[Kind] | undefined> {
    const key = `sortera:${owner.userWorkspaceId}:${kind}`;
    const client = this.redis.getClient();
    const value = take ? await client.getdel(key) : await client.get(key);

    return value ? JSON.parse(value) : undefined;
  }
}
