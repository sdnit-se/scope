import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import { type ScopeBridgeService } from 'src/engine/scope-bridge/scope-bridge.service';
import { type WorkspaceEventEmitter } from 'src/engine/workspace-event-emitter/workspace-event-emitter';
import { SEED_APPLE_WORKSPACE_ID } from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';

const MIGRATIONS = join(__dirname, '../../../../../../../crates/store/src/migrations');

type Container = {
  container: {
    getModules(): Map<
      string,
      { providers: Map<unknown, { name: unknown; instance: unknown }> }
    >;
  };
};

// The server runs in jest's global setup, whose classes are not this file's, so providers are found by name
const provider = <TProvider>(name: string): TProvider => {
  for (const module of (global.app as unknown as Container).container
    .getModules()
    .values()) {
    for (const wrapper of module.providers.values()) {
      if (wrapper.name === name) {
        return wrapper.instance as TProvider;
      }
    }
  }
  throw new Error(`No provider is named ${name}`);
};

const bridge = () => provider<ScopeBridgeService>('ScopeBridgeService');

describe('the bridge from Scope writes to Twenty events', () => {
  const personId = crypto.randomUUID();
  let schema: string;

  const payload = async () => {
    const [event] = await global.testDataSource.query(
      `SELECT old_row IS NOT NULL OR new_row IS NOT NULL AS carried, bridged_at IS NOT NULL AS bridged FROM scope.event WHERE record_id = $1 AND action = 'updated'`,
      [personId],
    );

    return event;
  };

  const emitted = (spy: jest.SpyInstance) =>
    spy.mock.calls.filter(
      ([batch]) => batch?.events?.[0]?.recordId === personId,
    );

  beforeAll(async () => {
    [{ databaseSchema: schema }] = await global.testDataSource.query(
      `SELECT "databaseSchema" FROM core.workspace WHERE id = $1`,
      [SEED_APPLE_WORKSPACE_ID],
    );
    await global.testDataSource.transaction(async (manager) => {
      await manager.query(`SET LOCAL search_path TO "${schema}"`);
      for (const file of readdirSync(MIGRATIONS).sort()) {
        await manager.query(readFileSync(join(MIGRATIONS, file), 'utf8'));
      }
    });
    await global.testDataSource.query(
      `INSERT INTO "${schema}".person (id, "jobTitle") VALUES ($1, 'Before the bridge')`,
      [personId],
    );
    await global.testDataSource.transaction(async (manager) => {
      await manager.query(`SET LOCAL scope.actor = 'member'`);
      await manager.query(
        `UPDATE "${schema}".person SET "jobTitle" = 'Written by Scope', "updatedAt" = now(), "updatedBySource" = 'API', "updatedByName" = 'Scope' WHERE id = $1`,
        [personId],
      );
    });
  });

  afterAll(async () => {
    await bridge().onModuleDestroy();
    await global.testDataSource.query('DROP SCHEMA scope CASCADE');
    await global.testDataSource.query(
      `DELETE FROM "${schema}".person WHERE id = $1`,
      [personId],
    );
  });

  it('stays off when the server started without scope.event', async () => {
    await global.testDataSource.query('NOTIFY scope_event');
    await new Promise((resolve) => setTimeout(resolve, 6000));

    expect(await payload()).toEqual({ carried: true, bridged: false });
  });

  it('hands Twenty the event once and clears its payload', async () => {
    const spy = jest.spyOn(
      provider<WorkspaceEventEmitter>('WorkspaceEventEmitter'),
      'emitDatabaseBatchEvent',
    );

    await bridge().onApplicationBootstrap();

    expect(await payload()).toEqual({ carried: false, bridged: true });
    expect(emitted(spy)).toHaveLength(1);
    expect(emitted(spy)[0][0]).toMatchObject({
      objectMetadataNameSingular: 'person',
      action: 'updated',
      events: [{ properties: { updatedFields: ['jobTitle', 'updatedBy'] } }],
    });

    await global.testDataSource.query('NOTIFY scope_event');
    await new Promise((resolve) => setTimeout(resolve, 1000));

    expect(emitted(spy)).toHaveLength(1);
    spy.mockRestore();
  });
});
