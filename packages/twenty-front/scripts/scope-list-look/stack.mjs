// Builds Twenty and scope api, and runs them behind one origin on a database of their own, in containers that carry
// this tool's name. stop() removes exactly what start() made.
import { execFileSync, spawn } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
export const OUT = join(ROOT, '.cache/scope-list-look');
const SERVER = join(ROOT, 'packages/twenty-server');
// Twenty's datasources read this file over the environment, so the check writes its own and removes it after
const SERVER_ENV_FILE = join(SERVER, '.env');
const NAME = 'scope-list-look';
const PORTS = {
  postgres: 55491,
  redis: 56491,
  twenty: 3391,
  scope: 8891,
  origin: 3392,
};
export const ORIGIN = `http://localhost:${PORTS.origin}`;
// The images and digests scope-ci.yaml's services use
const POSTGRES_IMAGE =
  'docker.io/library/postgres:16@sha256:485935f94cc7165afa896978809c37b592dc07f0a37d2c8f645f12412d0212c8';
const REDIS_IMAGE =
  'docker.io/library/redis:7.4@sha256:e2debfb7956fa12c7ddc79d7e645c8cf26b30c99a6e9161ea9bf4171e1668a5f';

const log = (line) => console.log(`[${NAME}] ${line}`);
const run = (command, args, options = {}) =>
  execFileSync(command, args, { cwd: ROOT, stdio: 'inherit', ...options });
const quiet = (command, args, options = {}) =>
  execFileSync(command, args, {
    cwd: ROOT,
    stdio: 'pipe',
    ...options,
  }).toString();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const containerTool = () => {
  for (const tool of ['docker', 'podman']) {
    try {
      quiet(tool, ['info']);
      return tool;
    } catch {
      // try the next
    }
  }
  throw new Error('Neither docker nor podman answers.');
};

const waitFor = async (what, check, seconds = 180) => {
  for (let i = 0; i < seconds * 2; i++) {
    try {
      if (await check()) return;
    } catch {
      // not up yet
    }
    await sleep(500);
  }
  throw new Error(`${what} did not come up within ${seconds} s.`);
};

const answers = (url) =>
  new Promise((resolve) => {
    http
      .get(url, (response) => {
        response.resume();
        resolve(response.statusCode === 200);
      })
      .on('error', () => resolve(false));
  });

// /scope/* goes to scope api with the prefix stripped, everything else to Twenty, as in production
const startOrigin = () => {
  const server = http.createServer((request, response) => {
    const toScope = request.url.startsWith('/scope/');
    const upstream = http.request(
      {
        host: '127.0.0.1',
        port: toScope ? PORTS.scope : PORTS.twenty,
        method: request.method,
        path: toScope ? request.url.slice('/scope'.length) : request.url,
        headers: request.headers,
      },
      (answer) => {
        response.writeHead(answer.statusCode ?? 502, answer.headers);
        answer.pipe(response);
      },
    );
    upstream.on('error', () => {
      if (!response.headersSent) response.writeHead(502);
      response.end();
    });
    request.pipe(upstream);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(PORTS.origin, '127.0.0.1', () => resolve(server));
  });
};

export const startStack = async ({
  build = process.env.LOOK_SKIP_BUILD !== '1',
} = {}) => {
  if (existsSync(SERVER_ENV_FILE)) {
    throw new Error(
      'packages/twenty-server/.env exists. Twenty reads it over the environment, so move it aside while the check runs.',
    );
  }
  const tool = containerTool();
  const containers = [`${NAME}-postgres`, `${NAME}-redis`];
  const children = [];
  const work = mkdtempSync(join(tmpdir(), `${NAME}-`));
  let origin;

  const stop = async () => {
    origin?.close();
    for (const child of children) {
      try {
        process.kill(-child.pid, 'SIGTERM');
      } catch {
        /* already gone */
      }
    }
    for (const name of containers) {
      try {
        quiet(tool, ['rm', '-f', '-v', name]);
      } catch {
        /* not there */
      }
    }
    rmSync(work, { recursive: true, force: true });
    rmSync(SERVER_ENV_FILE, { force: true });
    log('stopped and removed its containers and their volumes');
  };
  // An interrupted run still removes what it started
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => stop().finally(() => process.exit(130)));
  }

  try {
    if (build) {
      log('building twenty-shared, twenty-front, twenty-server and scope');
      run('npx', ['nx', 'build', 'twenty-shared']);
      run('npx', ['nx', 'build', 'twenty-front']);
      run('npx', ['nx', 'build', 'twenty-server']);
      run('cargo', ['build', '--release', '--locked', '-p', 'scope']);
    }

    for (const name of containers) {
      try {
        quiet(tool, ['rm', '-f', '-v', name]);
      } catch {
        /* not there */
      }
    }
    quiet(tool, [
      'run',
      '-d',
      '--name',
      containers[0],
      '-e',
      'POSTGRES_PASSWORD=postgres',
      '-p',
      `127.0.0.1:${PORTS.postgres}:5432`,
      POSTGRES_IMAGE,
    ]);
    quiet(tool, [
      'run',
      '-d',
      '--name',
      containers[1],
      '-p',
      `127.0.0.1:${PORTS.redis}:6379`,
      REDIS_IMAGE,
    ]);
    await waitFor('PostgreSQL', () => {
      quiet(tool, ['exec', containers[0], 'pg_isready', '-U', 'postgres']);
      return true;
    });
    await waitFor('PostgreSQL', () => {
      quiet(tool, [
        'exec',
        containers[0],
        'psql',
        '-U',
        'postgres',
        '-c',
        'CREATE DATABASE "default"',
      ]);
      return true;
    });

    const databaseUrl = `postgres://postgres:postgres@127.0.0.1:${PORTS.postgres}/default`;
    const env = {
      ...process.env,
      NODE_ENV: 'development',
      PG_DATABASE_URL: databaseUrl,
      REDIS_URL: `redis://127.0.0.1:${PORTS.redis}`,
      APP_SECRET: `${NAME}-local-secret-not-for-production`,
      SIGN_IN_PREFILLED: 'true',
      IS_WORKSPACE_CREATION_LIMITED_TO_SERVER_ADMINS: 'false',
      FRONTEND_URL: ORIGIN,
      SERVER_URL: ORIGIN,
      NODE_PORT: String(PORTS.twenty),
      // The reset truncates ClickHouse at this URL; the caller's must never reach it
      CLICKHOUSE_URL: '',
    };
    writeFileSync(
      SERVER_ENV_FILE,
      [
        'NODE_ENV',
        'PG_DATABASE_URL',
        'REDIS_URL',
        'APP_SECRET',
        'SIGN_IN_PREFILLED',
        'IS_WORKSPACE_CREATION_LIMITED_TO_SERVER_ADMINS',
        'FRONTEND_URL',
        'SERVER_URL',
        'NODE_PORT',
        'CLICKHOUSE_URL',
      ]
        .map((key) => `${key}=${env[key]}\n`)
        .join(''),
    );
    log('resetting and seeding the database');
    run(
      'npx',
      ['nx', 'run', 'twenty-server:database:reset', '--configuration=no-seed'],
      { env },
    );
    run('node', ['dist/command/command.js', 'workspace:seed:dev', '--light'], {
      cwd: SERVER,
      env,
    });
    // The server serves the built front, as the image does; after the reset, whose build step may empty dist
    rmSync(join(SERVER, 'dist/front'), { recursive: true, force: true });
    cpSync(
      join(ROOT, 'packages/twenty-front/build'),
      join(SERVER, 'dist/front'),
      { recursive: true },
    );

    const passwordFile = join(work, 'scope-password');
    writeFileSync(passwordFile, `${NAME}-${Date.now()}`, { mode: 0o600 });
    const scope = join(ROOT, 'target/release/scope');
    run(scope, ['migrate'], {
      env: {
        ...env,
        SCOPE_ADMIN_DATABASE_URL: databaseUrl,
        SCOPE_DATABASE_PASSWORD_FILE: passwordFile,
      },
    });

    mkdirSync(OUT, { recursive: true });
    const start = (name, command, args, options) => {
      const output = openSync(join(OUT, `${name}.log`), 'w');
      children.push(
        spawn(command, args, {
          detached: true,
          stdio: ['ignore', output, output],
          ...options,
        }),
      );
    };
    start('twenty', 'node', ['dist/main'], { cwd: SERVER, env });
    start('worker', 'node', ['dist/queue-worker/queue-worker'], {
      cwd: SERVER,
      env,
    });
    start('scope', scope, ['api'], {
      env: {
        ...env,
        SCOPE_DATABASE_URL: `postgres://scope_server@127.0.0.1:${PORTS.postgres}/default`,
        SCOPE_DATABASE_PASSWORD_FILE: passwordFile,
        SCOPE_ORIGIN: ORIGIN,
        SCOPE_LISTEN: `127.0.0.1:${PORTS.scope}`,
      },
    });
    origin = await startOrigin();
    await waitFor('Twenty', () => answers(`${ORIGIN}/healthz`));
    await waitFor('scope api', () => answers(`${ORIGIN}/scope/healthz`));
    log(`up at ${ORIGIN}`);
    return { stop, origin: ORIGIN };
  } catch (error) {
    await stop();
    throw error;
  }
};
