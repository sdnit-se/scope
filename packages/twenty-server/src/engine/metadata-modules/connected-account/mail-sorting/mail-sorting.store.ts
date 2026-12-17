import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { PermissionFlagType } from 'twenty-shared/constants';
import { WorkspaceActivationStatus } from 'twenty-shared/workspace';
import { IsNull, Repository } from 'typeorm';

import { RedisClientService } from 'src/engine/core-modules/redis-client/redis-client.service';
import { type EncryptedString } from 'src/engine/core-modules/secret-encryption/branded-strings/encrypted-string.type';
import { plaintextStringSchema } from 'src/engine/core-modules/secret-encryption/branded-strings/plaintext-string.type';
import { SecretEncryptionService } from 'src/engine/core-modules/secret-encryption/secret-encryption.service';
import { UserWorkspaceEntity } from 'src/engine/core-modules/user-workspace/user-workspace.entity';
import { PermissionsService } from 'src/engine/metadata-modules/permissions/permissions.service';

import { BUILT_INS, type Config, configSchema } from './sortera';

export type MailboxOwner = {
  workspaceId: string;
  userWorkspaceId: string;
};

export type LabelChoice = { id: string; labels: string[]; skipsInbox: boolean };
export type LabelChange = {
  id: string;
  added: string[];
  manual?: string[];
  archived: boolean;
  historyId: string;
};

export type SortingPlan = {
  id: string;
  account: string;
  config: Config;
  choices: LabelChoice[];
  future: boolean;
};

export type SortingConnection = {
  account: string;
  refreshToken: string;
  scope: 'readonly' | 'modify';
  config?: Config;
  labelIds?: Record<string, string>;
  historyId?: string;
  interrupted?: boolean;
  failures?: number;
};

type Temporary = {
  preview: {
    id: string;
    account: string;
    inbox: string[];
    ids: string[];
  };
  consent: {
    id: string;
    verifier: string;
    account?: string;
    plan?: Omit<SortingPlan, 'id'>;
    scope: SortingConnection['scope'];
  };
  plan: SortingPlan;
};

const answer = z.object({
  model: configSchema.shape.model.unwrap(),
  seen: z.object({
    who: z.enum([
      'customer',
      'candidate',
      'broker',
      'vendor',
      'colleague',
      'service',
      'private',
      'stranger',
    ]),
    what: z.enum([
      'invoice',
      'meeting',
      'inquiry',
      'assignment',
      'profile',
      'newsletter',
      'notification',
      'pitch',
      'conversation',
    ]),
    p_who: z.number(),
    p_what: z.number(),
    needs_me: z.number(),
    now: z.number(),
    money: z.number(),
    recruiting: z.number(),
    many: z.number(),
  }),
  answers: z.record(z.string(), z.number()),
  facts: z.object({ sender: z.string() }),
});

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

    if (connection.names) {
      connection.config = {
        labels: BUILT_INS.map((key) => ({
          key,
          name: connection.names[key] ?? key,
          on: !!connection.names[key],
          action: 'label',
        })),
      };
      delete connection.names;
    }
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
    const rows = await this.members.sql<
      { id: string; labelId: string; historyId: string }[]
    >`
      SELECT message_id AS id, label_id AS "labelId", history_id AS "historyId"
      FROM scope.sortera_label WHERE member = ${userWorkspaceId}
      ORDER BY message_id DESC LIMIT 50
    `;
    // Older receipts contain a single Gmail label id.
    return rows.map(({ labelId, id, historyId }): LabelChange => ({
      id,
      historyId,
      ...(labelId.startsWith('{')
        ? JSON.parse(labelId)
        : { added: [labelId], archived: false }),
    }));
  }

  async recorded({ userWorkspaceId }: MailboxOwner, choices: { id: string }[]) {
    const done = new Map<string, string[] | undefined>();
    if (!choices.length) return done;
    const rows = await this.members.sql<{ id: string; receipt: string }[]>`
      SELECT message_id AS id, label_id AS receipt FROM scope.sortera_label
      WHERE member = ${userWorkspaceId} AND message_id = ANY(${choices.map(({ id }) => id)}::text[])
    `;
    for (const { id, receipt } of rows)
      done.set(
        id,
        receipt.startsWith('{') ? JSON.parse(receipt).manual : undefined,
      );
    return done;
  }

  async record(
    { userWorkspaceId }: MailboxOwner,
    { id, historyId, ...change }: LabelChange,
  ) {
    await this.members.sql`
      INSERT INTO scope.sortera_label (member, message_id, label_id, history_id)
      VALUES (${userWorkspaceId}, ${id}, ${JSON.stringify(change)}, ${historyId})
    `;
  }

  async forget({ userWorkspaceId }: MailboxOwner, change: LabelChange) {
    await this.members.sql`
      DELETE FROM scope.sortera_label
      WHERE member = ${userWorkspaceId} AND message_id = ${change.id} AND history_id = ${change.historyId}
    `;
  }

  async answers({ userWorkspaceId }: MailboxOwner, config?: Config) {
    const descriptions = new Set(
      config?.labels
        .filter(({ key }) => !BUILT_INS.includes(key))
        .map(({ ask }) => ask),
    );
    const key = `sortera:${userWorkspaceId}:seen`;
    const redis = this.redis.getClient();
    const entries = Object.entries(await redis.hgetall(key));
    return {
      known: Object.fromEntries(
        entries.map(([id, value]) => [id, JSON.parse(value)]),
      ),
      keep: async (id: string, evidence: object) => {
        const { model, seen, answers, facts } = answer.parse(evidence);
        for (const text of Object.keys(answers))
          if (!descriptions.has(text)) delete answers[text];
        const wrote = facts.sender === 'correspondent';
        const value = JSON.stringify({ model, seen, answers, wrote });
        await redis
          .multi()
          .hset(key, id, value)
          .expire(key, 30 * 86400)
          .exec();
      },
      trim: async (ids: string[]) => {
        const old = (await redis.hkeys(key)).filter((id) => !ids.includes(id));
        if (old.length) await redis.hdel(key, ...old);
      },
    };
  }

  async disconnect(owner: MailboxOwner) {
    await this.members
      .sql`DELETE FROM scope.sortera WHERE member = ${owner.userWorkspaceId}`;
    await this.redis
      .getClient()
      .del(
        ...['preview', 'consent', 'plan', 'seen'].map(
          (kind) => `sortera:${owner.userWorkspaceId}:${kind}`,
        ),
      );
  }

  async remember<Kind extends keyof Temporary>(
    owner: MailboxOwner,
    kind: Kind,
    data: Omit<Temporary[Kind], 'id'>,
    id: string = randomUUID(),
  ) {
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
