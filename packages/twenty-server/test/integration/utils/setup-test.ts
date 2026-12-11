import dns from 'node:dns';
import net from 'node:net';

import nodeFetch from 'node-fetch';
import { type JestConfigWithTsJest } from 'ts-jest';
import 'tsconfig-paths/register';

import { rawDataSource } from 'src/database/typeorm/raw/raw.datasource';

import { createApp } from './create-app';
import { waitForTestDatabaseReset } from './wait-for-test-database-reset.util';

export default async (_: unknown, projectConfig: JestConfigWithTsJest) => {
  // Happy Eyeballs swaps the TCP handle under a connecting localhost socket and
  // msw's passthrough keeps the stale one (mswjs/interceptors#753): read EINVAL.
  // Resolving IPv4 first keeps localhost reachable without the fallback.
  dns.setDefaultResultOrder('ipv4first');
  net.setDefaultAutoSelectFamily(false);

  // node-fetch rides node:http, which msw patches; native undici fetch
  // escapes interception.
  globalThis.fetch = nodeFetch as unknown as typeof globalThis.fetch;

  await waitForTestDatabaseReset();
  await rawDataSource.initialize();

  const app = await createApp({});

  if (!projectConfig.globals) {
    throw new Error('No globals found in project config');
  }

  await app.listen(projectConfig.globals.APP_PORT as number);

  global.app = app;
  global.testDataSource = rawDataSource;
  global.jobDrainState = { lastStalledFingerprint: null };
};
