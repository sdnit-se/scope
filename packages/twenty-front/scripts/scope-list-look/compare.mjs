// The table and the new list at rest, light and dark at 1440×900: every pixel that differs outside an accepted region
// fails the check.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';

import { ACCEPTED_REGIONS } from './accepted-regions.mjs';

const WIDTH = 1440;
const HEIGHT = 900;
// Above the anti-aliasing of a rounded avatar's edge (11 measured), far below a moved or recoloured pixel
const TOLERANCE = 16;
const TILE = 40;

const differs = (a, b, i) =>
  Math.abs(a[i] - b[i]) > TOLERANCE ||
  Math.abs(a[i + 1] - b[i + 1]) > TOLERANCE ||
  Math.abs(a[i + 2] - b[i + 2]) > TOLERANCE;

const screen = async (page, origin, view, mode) => {
  await page.goto(
    `${origin}/objects/${view.plural}?viewId=${view.viewId}&list=${mode}`,
  );
  await page
    .waitForFunction(
      (isList) =>
        document.querySelectorAll(
          isList
            ? '[data-scope-list-row]'
            : '[data-replay-ignore-mutations="true"]',
        ).length > 0,
      mode === 'scope',
      { timeout: 60000 },
    )
    .catch(() => {
      throw new Error(
        `${view.key}: the ${mode === 'scope' ? 'list' : 'table'} did not show`,
      );
    });
  // The page header's buttons arrive with the permissions, after the rows; polling keeps the network from ever idling
  await page
    .waitForLoadState('networkidle', { timeout: 3000 })
    .catch(() => undefined);
  await page.mouse.move(5, HEIGHT - 5);
  await page.waitForTimeout(1500);
  const regions = [];
  for (const region of ACCEPTED_REGIONS) {
    for (const box of await page.evaluate(region.find))
      regions.push({ name: region.name, ...box });
  }
  // What the header row holds, to tell a failing header apart without the screens
  const header = await page.evaluate(() =>
    [...document.querySelectorAll('span, div')]
      .filter((element) => {
        const box = element.getBoundingClientRect();
        return (
          element.childElementCount === 0 &&
          element.textContent.trim() !== '' &&
          box.top > 88 &&
          box.bottom < 122
        );
      })
      .slice(0, 3)
      .map((element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return `${element.textContent.trim()} @${Math.round(box.left * 10) / 10},${Math.round(box.top * 10) / 10} ${style.fontFamily.slice(0, 20)} ${style.fontWeight} ${style.fontSize} ${style.color}`;
      }),
  );
  return { png: PNG.sync.read(await page.screenshot()), regions, header };
};

export const compare = async ({ context, origin, views, out }) => {
  mkdirSync(out, { recursive: true });
  let isClean = true;
  for (const theme of ['light', 'dark']) {
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: theme });
    // Relative dates must not tick over between the two screens, and outside images must not decide a pixel
    await page.clock.setFixedTime(new Date(Date.now()));
    await page.route('**/*', (route) =>
      route.request().url().startsWith(origin)
        ? route.continue()
        : route.abort(),
    );
    // The first list a session opens draws the page header late; open one of each before any screen counts
    await screen(page, origin, views[0], 'table');
    await screen(page, origin, views[0], 'scope');
    for (const view of views) {
      const table = await screen(page, origin, view, 'table');
      const list = await screen(page, origin, view, 'scope');
      const regions = [...table.regions, ...list.regions];
      const accepted = (x, y) =>
        regions.find(
          (r) => x >= r.left && x < r.right && y >= r.top && y < r.bottom,
        );
      const diff = new PNG({ width: WIDTH, height: HEIGHT });
      const tiles = new Map();
      const acceptedByName = {};
      let failing = 0;
      for (let y = 0; y < HEIGHT; y++) {
        for (let x = 0; x < WIDTH; x++) {
          const i = (y * WIDTH + x) * 4;
          const isDifferent = differs(table.png.data, list.png.data, i);
          const region = isDifferent ? accepted(x, y) : undefined;
          if (isDifferent && region)
            acceptedByName[region.name] =
              (acceptedByName[region.name] ?? 0) + 1;
          if (isDifferent && !region) {
            failing++;
            const tile = `${Math.floor(x / TILE) * TILE},${Math.floor(y / TILE) * TILE}`;
            tiles.set(tile, (tiles.get(tile) ?? 0) + 1);
          }
          const grey =
            table.png.data[i] * 0.3 +
            table.png.data[i + 1] * 0.59 +
            table.png.data[i + 2] * 0.11;
          // Red outside the accepted regions, orange inside
          diff.data[i] = isDifferent ? 255 : grey * 0.4 + 150;
          diff.data[i + 1] = isDifferent
            ? region
              ? 170
              : 0
            : grey * 0.4 + 150;
          diff.data[i + 2] = isDifferent ? 0 : grey * 0.4 + 150;
          diff.data[i + 3] = 255;
        }
      }
      const name = `${theme}-${view.key}`;
      writeFileSync(join(out, `${name}-diff.png`), PNG.sync.write(diff));
      const acceptedText = Object.entries(acceptedByName)
        .map(([region, count]) => `${count} in ${region}`)
        .join(', ');
      console.log(
        `${name.padEnd(26)} ${String(failing).padStart(6)} px differ outside accepted regions${acceptedText ? ` (accepted: ${acceptedText})` : ''}`,
      );
      if (failing > 0) {
        isClean = false;
        writeFileSync(
          join(out, `${name}-table.png`),
          PNG.sync.write(table.png),
        );
        writeFileSync(join(out, `${name}-list.png`), PNG.sync.write(list.png));
        const worst = [...tiles.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([tile, count]) => `${tile}: ${count}`)
          .join('; ');
        console.log(`  where (x,y of ${TILE} px tiles: pixels): ${worst}`);
        console.log(`  header, table: ${table.header.join(' | ')}`);
        console.log(`  header, list:  ${list.header.join(' | ')}`);
      }
    }
    await page.close();
  }
  return isClean;
};
