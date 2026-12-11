import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

import { Client } from 'pg';
import { isDefined } from 'twenty-shared/utils';

import { type DatabaseEventAction } from 'src/engine/api/graphql/graphql-query-runner/enums/database-event-action';
import { type FlatAuthContextUser } from 'src/engine/core-modules/auth/types/flat-auth-context-user.type';
import { TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';
import { WorkspaceManyOrAllFlatEntityMapsCacheService } from 'src/engine/metadata-modules/flat-entity/services/workspace-many-or-all-flat-entity-maps-cache.service';
import { findFlatEntityByIdInFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-id-in-flat-entity-maps.util';
import { buildObjectIdByNameMaps } from 'src/engine/metadata-modules/flat-object-metadata/utils/build-object-id-by-name-maps.util';
import { buildWorkspaceTableShape } from 'src/engine/twenty-orm/table-shape/utils/build-workspace-table-shape.util';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import { formatResult } from 'src/engine/twenty-orm/utils/format-result.util';
import { formatTwentyOrmEventToDatabaseBatchEvent } from 'src/engine/twenty-orm/utils/format-twenty-orm-event-to-database-batch-event.util';
import { WorkspaceOrmManager } from 'src/engine/twenty-orm/workspace-orm.manager';
import { WorkspaceEventEmitter } from 'src/engine/workspace-event-emitter/workspace-event-emitter';

const RETRY_MS = 5000;

const CLAIM = `SELECT e.id, e.object, e.action, e.old_row, e.new_row, h.actor_member,
  w.id AS workspace_id, w."databaseSchema" AS workspace_schema
FROM scope.event e
JOIN scope.history h ON h.id = e.history_id
JOIN pg_trigger t ON t.tgname = 'scope_capture'
JOIN pg_class c ON c.oid = t.tgrelid AND c.relname = e.object
JOIN core.workspace w ON w."databaseSchema" = c.relnamespace::regnamespace::text
WHERE e.old_row IS NOT NULL OR e.new_row IS NOT NULL
ORDER BY e.id LIMIT 1
FOR UPDATE OF e SKIP LOCKED`;

type ClaimedEvent = {
  id: string;
  object: string;
  action: DatabaseEventAction;
  old_row: Record<string, unknown> | null;
  new_row: Record<string, unknown> | null;
  actor_member: string | null;
  workspace_id: string;
  workspace_schema: string;
};

@Injectable()
export class ScopeBridgeService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(ScopeBridgeService.name);
  private client: Client | undefined;
  private running = false;
  private reconnect: NodeJS.Timeout | undefined;
  private draining = false;
  private again = false;
  private retry: NodeJS.Timeout | undefined;

  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly twentyConfigService: TwentyConfigService,
    private readonly flatEntityMapsCacheService: WorkspaceManyOrAllFlatEntityMapsCacheService,
    private readonly workspaceOrmManager: WorkspaceOrmManager,
    private readonly workspaceEventEmitter: WorkspaceEventEmitter,
  ) {}

  async onApplicationBootstrap() {
    if (!isDefined(this.httpAdapterHost.httpAdapter) || this.running) {
      return;
    }

    const probe = this.newClient();

    await probe.connect();

    const { rows } = await probe.query(
      `SELECT to_regclass('scope.event') IS NOT NULL AS ready`,
    );

    await probe.end();

    if (rows[0].ready !== true) {
      this.logger.log('scope.event does not exist, so the bridge is off');

      return;
    }

    this.running = true;
    await this.connect();
  }

  async onModuleDestroy() {
    this.running = false;
    clearTimeout(this.retry);
    clearTimeout(this.reconnect);

    const client = this.client;

    this.client = undefined;
    await client?.end();
  }

  private newClient() {
    return new Client({
      connectionString: this.twentyConfigService.get('PG_DATABASE_URL'),
      application_name: 'scope-bridge',
    });
  }

  private async connect() {
    const client = this.newClient();
    let lost = false;
    const lose = (error: unknown) => {
      if (lost || !this.running) {
        return;
      }

      lost = true;
      if (this.client === client) {
        this.client = undefined;
      }
      void client.end().catch(() => undefined);
      this.logger.error(
        `The bridge has no connection and tries again in ${RETRY_MS / 1000} s: ${error instanceof Error ? error.message : String(error)}`,
      );
      clearTimeout(this.reconnect);
      this.reconnect = setTimeout(() => void this.connect(), RETRY_MS);
    };

    client.on('notification', () => void this.drain());
    client.on('error', lose);
    client.on('end', () => lose('the connection ended'));

    try {
      await client.connect();
      await client.query('LISTEN scope_event');
    } catch (error) {
      lose(error);

      return;
    }

    this.client = client;
    this.logger.log('The bridge is listening');
    await this.drain();
  }

  private async drain() {
    if (this.draining) {
      this.again = true;

      return;
    }

    this.draining = true;

    try {
      do {
        this.again = false;
        while (await this.deliverOne()) {
          continue;
        }
      } while (this.again);
    } catch (error) {
      this.logger.error(error instanceof Error ? error.message : error);
      clearTimeout(this.retry);
      this.retry = setTimeout(() => void this.drain(), RETRY_MS);
    } finally {
      this.draining = false;
    }
  }

  private async deliverOne(): Promise<boolean> {
    const client = this.client;

    if (!isDefined(client)) {
      return false;
    }

    await client.query('BEGIN');

    let event: ClaimedEvent | undefined;

    try {
      event = (await client.query<ClaimedEvent>(CLAIM)).rows[0];

      if (isDefined(event)) {
        await this.emit(client, event);
        await client.query(
          'UPDATE scope.event SET old_row = NULL, new_row = NULL, bridged_at = now() WHERE id = $1',
          [event.id],
        );
      }

      await client.query('COMMIT');

      return isDefined(event);
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw new Error(
        `The bridge stopped at scope.event ${event?.id ?? '(claim)'}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async emit(client: Client, event: ClaimedEvent) {
    const workspaceId = event.workspace_id;
    const { flatObjectMetadataMaps, flatFieldMetadataMaps } =
      await this.flatEntityMapsCacheService.getOrRecomputeManyOrAllFlatEntityMaps(
        {
          workspaceId,
          flatMapsKeys: ['flatObjectMetadataMaps', 'flatFieldMetadataMaps'],
        },
      );
    const objectMetadata = findFlatEntityByIdInFlatEntityMaps({
      flatEntityId: buildObjectIdByNameMaps(flatObjectMetadataMaps)
        .idByNameSingular[event.object],
      flatEntityMaps: flatObjectMetadataMaps,
    });

    if (!isDefined(objectMetadata)) {
      throw new Error(`No object is named ${event.object}`);
    }

    const member: { userId: string; userWorkspaceId: string | null } | undefined =
      isDefined(event.actor_member)
        ? (
            await client.query(
              `SELECT m."userId", w.id AS "userWorkspaceId"
              FROM ${client.escapeIdentifier(event.workspace_schema)}."workspaceMember" m
              LEFT JOIN core."userWorkspace" w ON w."userId" = m."userId" AND w."workspaceId" = $2 AND w."deletedAt" IS NULL
              WHERE m.id = $1`,
              [event.actor_member, workspaceId],
            )
          ).rows[0]
        : undefined;
    const columns = Object.keys(
      buildWorkspaceTableShape({
        workspaceId,
        flatObjectMetadata: objectMetadata,
        flatFieldMetadataMaps,
      }).columnShapeByColumnName,
    );
    const format = (row: Record<string, unknown> | null) =>
      isDefined(row)
        ? formatResult<Record<string, unknown>[]>(
            [
              Object.fromEntries(
                columns
                  .filter((column) => column in row)
                  .map((column) => [column, row[column]]),
              ),
            ],
            objectMetadata,
            flatObjectMetadataMaps,
            flatFieldMetadataMaps,
          )
        : undefined;

    await this.workspaceOrmManager.executeInWorkspaceContext(
      () =>
        this.workspaceEventEmitter.emitDatabaseBatchEvent(
          formatTwentyOrmEventToDatabaseBatchEvent({
            action: event.action,
            objectMetadataItem: objectMetadata,
            flatFieldMetadataMaps,
            workspaceId,
            authContext: {
              workspaceMemberId: event.actor_member ?? undefined,
              userWorkspaceId: member?.userWorkspaceId ?? undefined,
              user: isDefined(member)
                ? ({ id: member.userId } as FlatAuthContextUser)
                : undefined,
            },
            recordsBefore: format(event.old_row),
            recordsAfter: format(event.new_row),
          }),
        ),
      buildSystemAuthContext(workspaceId),
    );
  }
}
