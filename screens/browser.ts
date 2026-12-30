import { existsSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname } from 'node:path';

import type {
  Browser,
  BrowserContext,
  BrowserContextOptions,
  LaunchOptions,
} from 'playwright-core';

type Playwright = typeof import('playwright-core');

const playwright = async (version: string) => {
  const cache = `${process.env.XDG_CACHE_HOME ?? `${process.env.HOME}/.cache`}/scope-playwright/${version}`;
  if (version !== '' && !existsSync(`${cache}/node_modules`))
    await Bun.$`mkdir -p ${cache} && cd ${cache} && bun add --silent playwright-core@${version}`;
  const at = dirname(
    Bun.resolveSync(
      'playwright-core/package.json',
      version === '' ? dirname(Bun.main) : cache,
    ),
  );
  const all: Playwright = await import(`${at}/index.mjs`);

  return { at, all, version: version || (await Bun.file(`${at}/package.json`).json()).version };
};

export const launch = async (
  named = 'chromium',
  options: LaunchOptions = {},
): Promise<Browser> => {
  const [name, wanted = ''] = named.split('@');
  const { at, all, version } = await playwright(wanted);
  if (name !== 'firefox' && name !== 'webkit')
    return await all.chromium.launch({
      executablePath: process.env.CHROMIUM,
      ...options,
    });

  const server = Bun.spawn(
    ['docker', 'run', '--rm', '--interactive', '--init', '--network=host', '--ipc=host', `--cpus=${Math.min(4, availableParallelism())}`, `--volume=${at}:/playwright:ro`, `mcr.microsoft.com/playwright:v${version}-noble`,
      'bash', '-c', 'node /playwright/cli.js run-server --host 127.0.0.1 --port 0 & cat'],
    { stdin: 'pipe', stdout: 'pipe', stderr: 'inherit' },
  );
  let said = '';
  for await (const part of server.stdout) {
    said += new TextDecoder().decode(part);
    const address = /ws:\/\/\S+/.exec(said)?.[0];
    if (!address) continue;
    const browser = await all[name].connect(address, {
      headers: { 'x-playwright-launch-options': JSON.stringify({
        firefoxUserPrefs: { 'dom.events.testing.asyncClipboard': true },
      }) },
    });
    browser.on('disconnected', () => void server.stdin.end());

    return browser;
  }
  throw new Error(`Playwright's container has not started: ${said}`);
};

export const phone = (browser: Browser): BrowserContextOptions => {
  const kind = browser.browserType().name(), size = { viewport: { width: 390, height: 844 }, hasTouch: true };
  if (kind === 'firefox')
    return { ...size, userAgent: `Mozilla/5.0 (Android 15; Mobile; rv:${browser.version()}) Gecko/${browser.version()} Firefox/${browser.version()}` };

  return {
    ...size,
    isMobile: true,
    ...(kind === 'webkit' && {
      deviceScaleFactor: 3,
      userAgent: `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${browser.version()} Mobile/15E148 Safari/604.1`,
    }),
  };
};

const pressesLikeMac = () => {
  const PRESSED =
    'a[href], button, input:is([type=button], [type=checkbox], [type=file], [type=radio], [type=submit])';
  let begun: MouseEvent | undefined;
  const end = () => {
    const event = begun;
    begun = undefined;
    if (!event || event.defaultPrevented) return;
    const pressed = (event.target as Element).closest(PRESSED);
    if (!pressed || pressed.hasAttribute('tabindex')) return;
    if (pressed.closest('[draggable=true]')) return;
    event.preventDefault();
    const around = pressed.parentElement?.closest<HTMLElement>('[tabindex]');
    if (around) around.focus({ preventScroll: true });
    else (document.activeElement as HTMLElement | null)?.blur();
  };
  window.addEventListener(
    'mousedown',
    (event) => {
      begun = event;
      for (const name of ['stopPropagation', 'stopImmediatePropagation'] as const)
        event[name] = () => {
          Event.prototype[name].call(event);
          queueMicrotask(end);
        };
    },
    true,
  );
  window.addEventListener('mousedown', end);
};

export const settle = async (context: BrowserContext) => {
  const kind = context.browser()?.browserType().name();
  if (kind === 'webkit') await context.addInitScript(pressesLikeMac);
  if (kind !== 'firefox')
    await context.grantPermissions(['clipboard-read', ...(kind === 'chromium' ? ['clipboard-write'] : [])]);
};
