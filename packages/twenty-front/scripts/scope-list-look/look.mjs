// The new list's look, as two commands on a fresh checkout. Each builds, starts its own stack, seeds invented data,
// runs, and removes the stack by name.
//   node look.mjs check   table against list at rest; exits 1 on a difference outside accepted-regions.mjs
//   node look.mjs fling   frame times of a fast fling at 4× CPU, table against list; never fails
// CHROME_PATH, or the CI runner's CHROME_BIN, picks the browser; LOOK_SKIP_BUILD=1 reuses the last build.
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';

import { compare } from './compare.mjs';
import { checkKeyboard } from './keyboard.mjs';
import { fling } from './fling.mjs';
import { seed, signIn } from './seed.mjs';
import { checkSearch } from './search.mjs';
import { checkSelection } from './selection.mjs';
import { checkSorts } from './sorts.mjs';
import { OUT, startStack } from './stack.mjs';

const command = process.argv[2] ?? 'check';
if (!['check', 'fling'].includes(command)) {
  console.error('usage: node look.mjs check|fling');
  process.exit(2);
}

const executablePath =
  process.env.CHROME_PATH ??
  process.env.CHROME_BIN ??
  ['/usr/bin/chromium', '/usr/sbin/chromium', '/usr/bin/chromium-browser'].find(
    existsSync,
  );
const stack = await startStack();
let isClean = true;
let browser;
try {
  browser = await chromium.launch({ headless: true, executablePath });
  const session = await signIn(browser, stack.origin);
  const views = await seed(session, {
    extraPeople: command === 'fling' ? 1200 : 0,
  });
  const run = {
    context: session.context,
    origin: stack.origin,
    views,
    out: OUT,
  };
  if (command === 'check') {
    const ticked = { ...views[0], key: 'companies-ticked', ticked: true };
    const focused = { ...views[0], key: 'companies-focused', focused: true };
    // Resetting Playwright's clock still hides navigation timing and gives new pages the same time origin.
    const { context: screenshots } = await signIn(browser, stack.origin);
    isClean = await compare({
      ...run,
      context: screenshots,
      views: [...views, ticked, focused],
    });
    await screenshots.close();
    await checkKeyboard({ ...run, graphql: session.graphql });
    await checkSelection({ ...run, graphql: session.graphql });
    await checkSearch({ ...run, ...session });
    await checkSorts({ ...run, metadata: session.metadata });
    console.log(
      isClean
        ? 'The list matches the table outside the accepted regions.'
        : `The list differs from the table; screens, diffs and the stack's logs are in ${run.out}.`,
    );
  } else {
    await fling(run);
  }
} catch (error) {
  isClean = false;
  console.error(error);
} finally {
  await browser?.close();
  await stack.stop();
}
process.exit(isClean ? 0 : 1);
