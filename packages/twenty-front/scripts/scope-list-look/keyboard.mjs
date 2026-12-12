import assert from 'node:assert/strict';

export const checkKeyboard = async ({ context, graphql, origin, views }) => {
  const page = await context.newPage();
  const updates = [];
  await page.route('**/*', (route) => {
    const request = route.request();
    if (/mutation UpdateOne(Person|Project)/.test(request.postData())) {
      updates.push(request.postDataJSON().variables);
    }
    return request.url().startsWith(origin) ? route.continue() : route.abort();
  });
  const rows = page.locator('[data-scope-list-row]');
  const open = async (key) => {
    const { viewId, plural } = views.find((view) => view.key === key);
    await page.goto(`${origin}/objects/${plural}?viewId=${viewId}&list=scope`);
    await rows.first().waitFor();
    reads.length = 0;
  };
  const press = async (...keys) => {
    for (const key of keys) await page.keyboard.press(key);
  };
  const paint = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
  const focused = page.locator('[data-scope-focus]');
  const at = async (row, column) => {
    const target = rows.nth(row);
    const cell =
      column === undefined
        ? target
        : target.locator(':scope > div').nth(column);
    assert.equal(await cell.getAttribute('data-scope-focus'), '');
  };
  const editor = page.getByPlaceholder('Job Title', { exact: true });
  const ticked = rows.locator('[aria-checked="true"]');
  const editing = page.getByTestId('editable-cell-edit-mode-container');
  const scroller = rows.first().locator('../..');
  const poll = () =>
    page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const reads = [];
  let hold;
  const isRead = (request) =>
    /query FindOne(Person|Project|Company)\b/.test(request.postData());
  await page.route('**/graphql', async (route) => {
    if (isRead(route.request())) {
      reads.push(route.request());
      await hold?.promise;
    }
    await route.fallback();
  });
  const finishReads = async () => {
    await Promise.all(
      reads.map(async (request) => (await request.response())?.finished()),
    );
    await paint();
  };
  const waitForRead = async () => {
    const id = await focused.evaluate(
      (element) =>
        element.closest('[data-scope-list-row]').dataset.scopeListRow,
    );
    const matches = (request) =>
      isRead(request) && request.postDataJSON().variables.objectRecordId === id;
    const request =
      reads.findLast(matches) ?? (await page.waitForRequest(matches));
    await (await request.response()).finished();
    await paint();
  };
  const focusColumn = async (view, column) => {
    await open(view);
    await press('ArrowDown', 'Enter', ...Array(column).fill('ArrowRight'));
    await at(0, column);
    if (!hold) await waitForRead();
  };
  const checkNoEdit = async () => {
    await paint();
    await finishReads();
    assert.deepEqual(updates, []);
    assert.equal(await editing.count(), 0);
  };
  const duringRead = async (start, keys) => {
    hold = Promise.withResolvers();
    await start();
    const request = reads.at(-1) ?? (await page.waitForRequest(isRead));
    await keys();
    hold.resolve();
    hold = undefined;
    await (await request.response())?.finished();
    await paint();
  };

  const firstId = () => rows.first().getAttribute('data-scope-list-row');
  const change = async (data) => {
    await graphql(
      'mutation ($id: UUID!, $data: PersonUpdateInput!) { updatePerson(id:$id,data:$data) { id } }',
      { id: await firstId(), data },
    );
    await poll();
  };

  // A click can read a newer record before the list's next poll.
  await focusColumn('people-narrow', 2);
  const person = await firstId();
  await graphql(
    'mutation ($id: UUID!) { updatePerson(id:$id,data:{jobTitle:"Planner"}) { id } }',
    { id: person },
  );
  reads.length = 0;
  const freshRead = page.waitForResponse((response) =>
    isRead(response.request()),
  );
  await focused.click();
  await (await freshRead).finished();
  await paint();
  const openedFromClick = await editor.count();
  if (!(await focused.count()) && !openedFromClick)
    await press('ArrowDown', 'Enter', 'ArrowRight', 'ArrowRight');
  if (!(await editor.count())) await press('Enter');
  await press('End');
  await page.keyboard.type(' II');
  await press('Enter');
  await paint();
  assert.deepEqual(updates, [
    { idToUpdate: person, input: { jobTitle: 'Planner II' } },
  ]);
  assert.equal(openedFromClick, 1);
  updates.length = 0;

  // A repeat after a read or a modifier release is still the same press.
  await duringRead(
    () => focusColumn('projects-a', 3),
    () => page.keyboard.down('Enter'),
  );
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await checkNoEdit();
  await open('people-narrow');
  await press('ArrowDown');
  await page.keyboard.down('Control');
  await page.keyboard.down('x');
  await page.keyboard.up('Control');
  await page.keyboard.down('x');
  await page.keyboard.up('x');
  assert.equal(await ticked.count(), 0);
  await page.keyboard.down('Control');
  await page.keyboard.down('a');
  await page.keyboard.down('a');
  await page.keyboard.up('a');
  await page.keyboard.up('Control');
  assert.ok((await ticked.count()) > 1);

  for (const modifier of ['Control', 'Meta']) {
    await focusColumn('projects-a', 3);
    const project = await firstId();
    await page.keyboard.down(modifier);
    await page.keyboard.down('Enter');
    await page.keyboard.up(modifier);
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await checkNoEdit();
    await page.waitForURL((url) =>
      url.searchParams.get('panel')?.endsWith(project),
    );
  }

  // Returning to a current record needs no network round trip.
  await focusColumn('people-narrow', 2);
  await press('ArrowDown');
  await waitForRead();
  reads.length = 0;
  await press('ArrowUp', 'Enter');
  await paint();
  assert.equal(await editor.count(), 1);
  assert.equal(reads.length, 0);

  await focusColumn('projects-b', 3);
  const projectId = await firstId();
  await graphql(
    'mutation ($id: UUID!) { updateProject(id:$id,data:{keywords:["alpha"]}) { id } }',
    { id: projectId },
  );
  await focusColumn('projects-b', 3);
  await press('Enter');
  const item = page.getByText('alpha', { exact: true }).last();
  await item.hover();
  await page
    .getByRole('button', { name: 'More options', exact: true })
    .last()
    .click();
  await page.getByText('Edit', { exact: true }).last().click();
  const input = page.getByPlaceholder('Enter value');
  await input.fill('beta');
  await page.getByText('Add Item', { exact: true }).click();
  await paint();
  assert.deepEqual(updates, [
    { idToUpdate: projectId, input: { keywords: ['beta'] } },
  ]);
  await input.fill('gamma');
  await press('Enter');
  await paint();
  assert.deepEqual(updates[1], {
    idToUpdate: projectId,
    input: { keywords: ['beta', 'gamma'] },
  });
  updates.length = 0;

  await focusColumn('people-narrow', 2);
  await press('Enter');
  await editor.fill('Local draft');
  reads.length = 0;
  await duringRead(
    () => change({ name: { firstName: 'Nuloro' } }),
    () =>
      graphql(
        'mutation ($id: UUID!) { updatePerson(id:$id,data:{jobTitle:"Newer title"}) { id } }',
        { id: person },
      ),
  );
  await editor.waitFor({ state: 'detached' });
  await rows
    .first()
    .getByText('Newer title', { exact: true })
    .waitFor({ timeout: 4000 });
  assert.deepEqual(updates, []);
  console.log(
    'Newer reads, repeats, record shortcuts, cached rows and consecutive array writes passed.',
  );

  for (const modifier of ['Shift', 'Alt', 'Control', 'Meta']) {
    await focusColumn('people-narrow', 1);
    await page.keyboard.down('ArrowRight');
    await press(modifier);
    await page.keyboard.up('ArrowRight');
    await at(0, 2);
    await press('Enter');
    await paint();
    assert.deepEqual(updates, []);
    assert.equal(await ticked.count(), 0);
    await editor.waitFor();
  }

  await focusColumn('people-narrow', 2);
  await press('Enter');
  await editor.waitFor();
  reads.length = 0;
  await change({ jobTitle: 'Manager' });
  await waitForRead();
  await press('Enter');
  await paint();
  assert.deepEqual(updates, []);
  assert.equal(await editor.inputValue(), 'Manager');

  // Apollo can share the first response with a second read for the replacement row.
  await open('people-narrow');
  const captured = Promise.withResolvers();
  const release = Promise.withResolvers();
  const delay = async (route) => {
    if (!isRead(route.request())) return route.fallback();
    const response = await route.fetch();
    captured.resolve(route.request());
    await release.promise;
    await route.fulfill({ response });
  };
  await page.route('**/graphql', delay);
  await press('ArrowDown', 'Enter', 'ArrowRight', 'ArrowRight');
  const old = await captured.promise;
  await change({ jobTitle: 'Director' });
  await focused.getByText('Director', { exact: true }).waitFor();
  // Let the replacement's 120 ms read ahead join the in-flight request.
  await page.waitForTimeout(200);
  release.resolve();
  await (await old.response()).finished();
  await page.unroute('**/graphql', delay);
  await paint();
  await press('Enter');
  if (await editor.count()) {
    await press('End');
    await page.keyboard.type(' II');
    await press('Enter');
  }
  await paint();
  assert.deepEqual(updates, []);
  await waitForRead();
  await press('Enter');
  assert.equal(await editor.inputValue(), 'Director');

  await open('people-narrow');
  await rows.first().locator(':scope > div').nth(2).click();
  await editor.fill('Draft');
  reads.length = 0;
  await change({ name: { firstName: 'Veloro' } });
  await rows.first().getByText('Veloro', { exact: false }).waitFor();
  await waitForRead();
  assert.equal(await editor.inputValue(), 'Draft');
  assert.deepEqual(updates, []);

  for (const end of ['pointerup', 'pointercancel']) {
    await focusColumn('people-narrow', 2);
    await press('Enter');
    await editor.fill('Draft');
    await page.evaluate((end) => {
      const button = document.body.appendChild(
        document.createElement('button'),
      );
      button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      button.focus();
      button.dispatchEvent(new PointerEvent(end, { bubbles: true }));
      button.remove();
    }, end);
    await paint();
    await press('Enter');
    await checkNoEdit();
    assert.equal(await focused.count(), 0);
  }

  await focusColumn('people-narrow', 2);
  await press('h', 'x', 'Shift+KeyX', 'Delete', 'Backspace');
  await checkNoEdit();
  assert.equal(await ticked.count(), 0);
  await at(0, 2);
  console.log(
    'Held modifiers, concurrent changes, stale reads, pointer focus and inactive editing keys passed.',
  );

  await open('people-narrow');
  const failRead = (route) =>
    isRead(route.request())
      ? route.fulfill({ json: { errors: [{ message: 'Read failed' }] } })
      : route.fallback();
  await page.route('**/graphql', failRead);
  const failed = page.waitForResponse((response) => isRead(response.request()));
  await press('ArrowDown', 'Enter', 'ArrowRight', 'ArrowRight');
  await (await failed).finished();
  await paint();
  await page.unroute('**/graphql', failRead);
  await press('Enter');
  await waitForRead();
  await checkNoEdit();
  await press('Enter');
  assert.equal(await editor.inputValue(), 'Director');

  for (const keys of [
    ['Enter'],
    ['h'],
    ['Delete'],
    ['Backspace'],
    ['Enter', 'h', 'Backspace'],
    ['a', 'Control+a', 'Backspace'],
    ['a', 'b', 'ArrowLeft', 'Backspace'],
    ['Enter', '1', '2', '3'],
  ]) {
    await duringRead(
      () => focusColumn('people-narrow', 2),
      () => press(...keys),
    );
    await checkNoEdit();
    await at(
      0,
      keys.includes('ArrowLeft') ? 1 : keys.includes('Control+a') ? 3 : 2,
    );
  }

  await duringRead(
    () => focusColumn('projects-a', 2),
    () => page.keyboard.type('1,234'),
  );
  await checkNoEdit();
  await press('Enter');
  const amount = page.getByPlaceholder('Currency', { exact: true });
  await amount.selectText();
  await page.keyboard.type('1,234');
  assert.equal(await amount.inputValue(), '1,234');
  const project = await rows.first().getAttribute('data-scope-list-row');
  await press('Enter');
  await editing.waitFor({ state: 'detached' });
  await paint();
  assert.equal(updates.length, 1);
  assert.equal(updates[0].idToUpdate, project);
  assert.equal(updates[0].input.budget.amountMicros, 1234000000);
  updates.length = 0;

  await open('people-narrow');
  const title = rows.first().locator(':scope > div').nth(2);
  const original = await title.innerText();
  await duringRead(
    () => title.click(),
    () => press('h', 'ArrowLeft', 'Backspace', 'Enter'),
  );
  assert.equal(await editor.inputValue(), original);
  await press('Escape');
  await checkNoEdit();

  await open('people-narrow');
  await scroller.evaluate((element) => {
    element.style.height = '330px';
    element.scrollTop = 15 * 33;
  });
  await paint();
  const bottom = page.locator(
    `[data-scope-list-row][style*="top: ${24 * 33}px"]`,
  );
  const bottomId = await bottom.getAttribute('data-scope-list-row');
  await bottom.locator(':scope > div').nth(2).click();
  await editor.fill('Solaro');
  await page.evaluate(() => {
    window.dispatchEvent(new Event('blur'));
    window.dispatchEvent(new Event('focus'));
  });
  await paint();
  assert.equal(await editor.inputValue(), 'Solaro');
  await page.route('**/scope/api/records.find', async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    if (route.request().postDataJSON().deletedSince)
      data.deleted = Array(2000).fill(data.rows[0]?.id);
    else data.rows.unshift(data.rows.pop());
    await route.fulfill({ response, json: data });
  });
  await poll();
  await page.waitForFunction(
    () =>
      document.querySelector('[data-scope-list-header]').parentElement
        .parentElement.scrollTop ===
      16 * 33,
  );
  await paint();
  assert.equal(await editor.inputValue(), 'Solaro');
  assert.deepEqual(updates, []);
  await press('Escape');
  await editing.waitFor({ state: 'detached' });
  await paint();
  assert.deepEqual(updates, [
    { idToUpdate: bottomId, input: { jobTitle: 'Solaro' } },
  ]);
  updates.length = 0;
  await page.unroute('**/scope/api/records.find');

  const size = page.viewportSize();
  await page.setViewportSize({ width: size.width, height: 430 });
  await open('people-narrow');
  await press('ArrowDown');
  await waitForRead();
  await press('Escape');
  reads.length = 0;
  await page.setViewportSize({ width: size.width, height: 1380 });
  await paint();
  assert.ok((await rows.count()) >= 38);
  for (let index = 0; index < 38; index++)
    await page.keyboard.down('ArrowDown');
  await page.keyboard.up('ArrowDown');
  assert.equal(reads.length, 0);
  await at(37);
  await waitForRead();
  assert.equal(reads.length, 1);
  await page.setViewportSize(size);
  console.log(
    'Read ahead, cold keys, currency, click, bottom-row draft, resize and held arrows passed.',
  );

  await open('people-narrow');
  await press('ArrowRight');
  assert.equal(await focused.count(), 0);
  await press('ArrowUp', 'ArrowDown', 'Shift+Enter');
  await at(0);
  await scroller.evaluate((element) => {
    element.scrollTop = 6 * 33;
  });
  await press('x');
  assert.equal(await ticked.count(), 0);
  await paint();
  assert.equal(await focused.count(), 0);
  await press('ArrowDown');
  await at(6);
  await press('Escape');
  await scroller.evaluate((element) => {
    element.scrollTop = 0;
  });
  await press('ArrowDown', 'x');
  await rows.first().locator('[aria-checked="true"]').waitFor();
  await press('x');
  assert.equal(await ticked.count(), 0);
  await press('x', 'ArrowDown', 'ArrowDown', 'Shift+KeyX');
  assert.equal(await ticked.count(), 3);
  await press(
    'Escape',
    'ArrowDown',
    'Enter',
    'ArrowRight',
    'ArrowRight',
    'ArrowDown',
    'ArrowUp',
  );
  await at(0, 2);
  const id = await rows.first().getAttribute('data-scope-list-row');
  await scroller.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await focused.waitFor({ state: 'detached' });
  await press('x', 'q', 'Delete');
  await press('ArrowDown');
  await focused.waitFor();
  assert.equal(
    await focused.evaluate((element) => element.style.top),
    await scroller.evaluate(
      (element) => `${(Math.floor(element.scrollTop / 33) + 1) * 33}px`,
    ),
  );
  await press('Escape');
  await scroller.evaluate((element) => {
    element.scrollTop = 0;
  });
  await page.locator(`[data-scope-list-row="${id}"]`).waitFor();
  await press('ArrowDown', 'Enter', 'ArrowRight', 'ArrowRight');
  await at(0, 2);
  await waitForRead();
  await press('Control+c', 'Meta+c', 'F2', 'Home');
  await press('Enter');
  await editor.waitFor();
  await press('Shift+Tab');
  await at(0, 1);
  assert.deepEqual(updates, []);
  await press('ArrowRight', 'Enter');
  await editor.selectText();
  await page.keyboard.type('xerox');
  await editor.waitFor();
  assert.equal(await editor.inputValue(), 'xerox');
  reads.length = 0;
  await press('Tab');
  assert.equal(await ticked.count(), 0);
  await at(1, 0);
  await rows.first().getByText('xerox', { exact: true }).waitFor();
  await press('ArrowLeft');
  await press('Delete', 'Backspace', 'Enter');
  assert.equal(await editor.inputValue(), 'xerox');
  await editor.selectText();
  await press('Shift+KeyX');
  await editor.waitFor();
  assert.equal(await editor.inputValue(), 'X');
  reads.length = 0;
  await press('Enter');
  assert.equal(await ticked.count(), 0);
  await at(1, 2);
  await rows.first().getByText('X', { exact: true }).waitFor();
  await press('ArrowUp', 'Enter');
  await editor.fill('');
  await press('Escape');
  await rows
    .first()
    .getByText('X', { exact: true })
    .waitFor({ state: 'detached' });
  assert.deepEqual(
    updates.map(({ idToUpdate, input }) => [idToUpdate, input.jobTitle]),
    ['xerox', 'X', ''].map((value) => [id, value]),
  );
  await press('Escape');
  await at(0);
  await press('Escape');
  assert.equal(await focused.count(), 0);
  await rows.first().locator(':scope > div').nth(2).click();
  await editor.waitFor();
  await press('Escape');
  await at(0, 2);

  reads.length = 0;
  await change({ jobTitle: 'Tavilo' });
  await focused.getByText('Tavilo', { exact: true }).waitFor();
  await waitForRead();
  await press('Enter');
  await editor.waitFor();
  assert.equal(await editor.inputValue(), 'Tavilo');
  const { createPerson } = await graphql(
    'mutation { createPerson(data: {name:{firstName:"Nuvella"}, jobTitle:"Designer", position:-9500}) {id} }',
  );
  await poll();
  await page.locator(`[data-scope-list-row="${createPerson.id}"]`).waitFor();
  await at(1, 2);
  await press('Shift+Tab');
  await at(1, 1);
  await graphql('mutation ($id: UUID!) { deletePerson(id:$id) {id} }', { id });
  await poll();
  await focused.waitFor({ state: 'detached' });
  await press('x', 'q');
  assert.equal(await ticked.count(), 0);
  await focusColumn('people', 6);
  for (const key of ['q', 'Enter', 'Backspace', 'Delete']) {
    await press(key);
    await paint();
    await at(0, 6);
  }
  assert.equal(
    await page.getByTestId('editable-cell-edit-mode-container').count(),
    0,
  );
  assert.equal(updates.length, 3);
  await press('Escape');
  await at(0);
  const first = await rows.first().getAttribute('data-scope-list-row');
  for (const keys of [['Enter', 'Enter'], ['Control+Enter'], ['Meta+Enter']]) {
    await press(...keys);
    await page.waitForURL((url) =>
      url.searchParams.get('panel')?.endsWith(first),
    );
    await page.getByRole('button', { name: 'Close side panel' }).waitFor();
    await paint();
    await press('Escape');
    await page.waitForURL((url) => !url.searchParams.has('panel'));
    if (!(await focused.count())) await press('ArrowDown');
    await at(0);
  }
  updates.length = 0;
  await focusColumn('projects-a', 3);
  await page.evaluate(() =>
    document.body.appendChild(document.createElement('button')).focus(),
  );
  await press('Enter');
  await checkNoEdit();

  await focusColumn('people-narrow', 2);
  await rows.nth(1).evaluate((row) => {
    const link = document.createElement('a');
    link.href = '#';
    row.appendChild(link).focus();
  });
  await press('Delete');
  await checkNoEdit();
  await focusColumn('people-narrow', 2);
  await page.evaluate(() => {
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Dead',
        code: 'Quote',
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  await checkNoEdit();

  await at(0, 2);
  await scroller.evaluate((element) => {
    element.style.zoom = '1.25';
    element.scrollTop = 34;
  });
  await press('Delete');
  await checkNoEdit();

  await duringRead(
    () => focusColumn('people-narrow', 2),
    async () => {
      await press('a');
      await scroller.evaluate((element) => {
        element.scrollTop = 6 * 33;
      });
      await press('b');
    },
  );
  await press('Enter');
  await checkNoEdit();

  const checkCancelled = async () => {
    await checkNoEdit();
    assert.equal(await focused.count(), 0);
    assert.equal(await ticked.count(), 0);
  };
  const scroll = async (top) => {
    await scroller.evaluate((element, value) => {
      element.scrollTop = value;
    }, top);
    await paint();
  };

  await focusColumn('people-narrow', 2);
  await scroller.evaluate((element) => {
    element.style.width = '500px';
    element.firstElementChild.style.width = '900px';
    for (const row of element.firstElementChild.children)
      row.firstElementChild.style.width = '540px';
    element.scrollLeft = 240;
  });
  await press('Delete');
  await checkCancelled();

  for (const key of ['Delete', 'x']) {
    await focusColumn('people-narrow', 2);
    if (key === 'x') await press('Escape');
    await press(...Array(9).fill('ArrowDown'));
    await waitForRead();
    await scroller.evaluate((element) => {
      element.style.height = '330px';
      // Headless Chromium uses overlay scrollbars. Reserve a real scrollbar's 15 px.
      Object.defineProperty(element, 'clientHeight', { value: 315 });
      element.scrollTop = 8;
    });
    await press(key);
    await checkCancelled();
  }

  for (const top of [6 * 33, 60 * 33]) {
    await focusColumn('people-narrow', 2);
    await press('Enter');
    await editor.fill('a');
    await scroll(top);
    await press('b', 'Enter');
    await checkCancelled();
  }

  await focusColumn('people-narrow', 2);
  await press('Enter');
  await editor.fill('a');
  await press('Control+k');
  const close = page.getByRole('button', { name: 'Close side panel' });
  await close.waitFor();
  await close.focus();
  await press('Tab');
  await checkCancelled();

  await duringRead(
    () => focusColumn('people-narrow', 2),
    async () => {
      await press('a', 'b');
      await scroll(6 * 33);
      await focused.waitFor({ state: 'detached' });
      await scroll(0);
      await press('Backspace');
    },
  );
  await checkCancelled();

  await focusColumn('people-narrow', 2);
  await press(...Array(8).fill('ArrowDown'));
  await at(8, 2);
  await waitForRead();
  await press('Enter');
  await editor.fill('a');
  await scroller.evaluate((element) => {
    element.style.height = '180px';
  });
  await checkCancelled();

  await press(
    'ArrowDown',
    'Enter',
    'ArrowRight',
    'ArrowRight',
    ...Array(25).fill('ArrowDown'),
  );
  assert.equal(
    await focused.evaluate(
      (element) => element.closest('[data-scope-list-row]').style.top,
    ),
    `${26 * 33}px`,
  );
  assert.ok(
    await scroller.evaluate(
      (element) =>
        element.scrollTop > 0 &&
        element.querySelector('[data-scope-focus]').getBoundingClientRect()
          .bottom <=
          element.getBoundingClientRect().top + element.clientHeight,
    ),
  );

  await open('people-narrow');
  await rows.first().locator(':scope > div').nth(2).click();
  await editor.fill('Tavilo');
  await page.evaluate(() =>
    document.body.appendChild(document.createElement('button')).focus(),
  );
  await press('Tab');
  await checkCancelled();

  await focusColumn('people-narrow', 2);
  await press('ArrowDown');
  const moved = await rows.nth(1).getAttribute('data-scope-list-row');
  await page.route('**/scope/api/records.find', async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    if (route.request().postDataJSON().deletedSince)
      data.deleted = Array(2000).fill(moved);
    else if (data.rows[1]?.id === moved)
      data.rows.splice(40, 0, ...data.rows.splice(1, 1));
    await route.fulfill({ response, json: data });
  });
  await poll();
  await page.waitForFunction(
    (id) =>
      document.querySelectorAll('[data-scope-list-row]')[1]?.dataset
        .scopeListRow !== id,
    moved,
  );
  await checkCancelled();
  await page.unroute('**/scope/api/records.find');

  for (const action of ['Enter', 'click']) {
    await duringRead(
      () => focusColumn('projects-b', 1),
      async () => {
        const record = await firstId();
        await press('q', 'Delete', 'Backspace');
        assert.equal(await editing.count(), 0);
        if (action === 'click') await focused.click();
        else await press(action);
        await page.waitForURL((url) =>
          url.searchParams.get('panel')?.endsWith(record),
        );
      },
    );
    assert.equal(await editing.count(), 0);
    assert.deepEqual(updates, []);
  }

  await focusColumn('people-narrow', 2);
  const target = await rows.first().getAttribute('data-scope-list-row');
  await press('Enter');
  await editor.fill('ab');
  {
    const { createPerson } = await graphql(
      'mutation { createPerson(data: {name:{firstName:"Nuvoro"}, position:-9600}) {id} }',
    );
    await poll();
    await page.locator(`[data-scope-list-row="${createPerson.id}"]`).waitFor();
    await at(1, 2);
    await press('Backspace');
  }
  assert.deepEqual(updates, []);
  await editor.waitFor();
  assert.equal(await editor.inputValue(), 'a');
  await press('Enter');
  await rows.nth(1).getByText('a', { exact: true }).waitFor();
  assert.deepEqual(updates, [{ idToUpdate: target, input: { jobTitle: 'a' } }]);
  updates.length = 0;

  for (const view of ['people-narrow', 'companies']) {
    await focusColumn(view, 2);
    await press('Enter');
    await editing.waitFor();
    if (view === 'companies')
      await page.locator('[data-dropdown-search]').waitFor();
    // A poll past the deleted-id cap forces a reload. A reload past ten pages hands the view to the table.
    await page.route('**/scope/api/records.find', (route) =>
      route.fulfill({
        json: {
          rows: [],
          asOf: new Date().toISOString(),
          ...(route.request().postDataJSON().deletedSince
            ? { deleted: Array(2000).fill(target) }
            : { next: { id: target } }),
        },
      }),
    );
    await poll();
    await page.locator('[data-testid^="row-id-"]').first().waitFor();
    assert.equal(await editing.count(), 0);
    await page.waitForFunction(() => document.activeElement === document.body);
    await paint();
    await press('ArrowDown');
    await page
      .locator('[data-testid^="row-id-"][data-focused="true"]')
      .waitFor();
    await page.unroute('**/scope/api/records.find');
  }
  console.log(
    'Control focus, hidden cells, delayed reads, Backspace after insertion, dead keys and table fallback passed.',
  );

  for (const [view, column] of [
    ['projects-a', 5],
    ['projects-b', 3],
  ]) {
    await focusColumn(view, column);
    await press('q');
    await checkNoEdit();
    await press('Enter');
    await editing.waitFor();
    assert.deepEqual(updates, []);
  }
  await page.close();
  console.log(
    'Keyboard navigation, ticks, edits, read-only cells, poll, reload, removal, Date and Array editors, and opening Rich Text in the record passed.',
  );
};
