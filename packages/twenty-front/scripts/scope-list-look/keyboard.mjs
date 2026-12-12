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
  await open('people-narrow');
  await press('ArrowRight');
  assert.equal(await focused.count(), 0);
  await press('ArrowUp', 'ArrowDown', 'Shift+Enter');
  await at(0);
  const scroller = rows.first().locator('../..');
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
  await press('Control+c', 'Meta+c', 'F2', 'Home');
  await press('Enter');
  await editor.waitFor();
  await press('Shift+Tab');
  await at(0, 1);
  assert.deepEqual(updates, []);
  await press('ArrowRight');
  await page.keyboard.type('xerox');
  await editor.waitFor();
  assert.equal(await editor.inputValue(), 'xerox');
  await press('Tab');
  assert.equal(await ticked.count(), 0);
  await at(1, 0);
  await rows.first().getByText('xerox', { exact: true }).waitFor();
  await press('ArrowLeft', 'Delete');
  await rows
    .first()
    .getByText('xerox', { exact: true })
    .waitFor({ state: 'detached' });
  await press('Shift+KeyX');
  await editor.waitFor();
  assert.equal(await editor.inputValue(), 'X');
  await press('Enter');
  assert.equal(await ticked.count(), 0);
  await at(1, 2);
  await rows.first().getByText('X', { exact: true }).waitFor();
  await press('ArrowUp', 'Backspace');
  await rows
    .first()
    .getByText('X', { exact: true })
    .waitFor({ state: 'detached' });
  assert.deepEqual(
    updates.map(({ idToUpdate, input }) => [idToUpdate, input.jobTitle]),
    ['xerox', '', 'X', ''].map((value) => [id, value]),
  );
  await press('Escape');
  await at(0);
  await press('Escape');
  assert.equal(await focused.count(), 0);
  await rows.first().locator(':scope > div').nth(2).click();
  await editor.waitFor();
  await press('Escape');
  await at(0, 2);

  const poll = () =>
    page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const update = async (jobTitle) => {
    await graphql(
      'mutation ($id: UUID!, $data: PersonUpdateInput!) { updatePerson(id:$id,data:$data) { id } }',
      { id, data: { jobTitle } },
    );
    await poll();
    await focused.getByText(jobTitle, { exact: true }).waitFor();
  };
  await update('Tavilo');
  await press('Enter');
  await editor.waitFor();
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
  await open('people');
  await press('ArrowDown', 'Enter', ...Array(6).fill('ArrowRight'));
  await at(0, 6);
  for (const key of ['q', 'Enter', 'Backspace', 'Delete']) {
    await Promise.all([
      page.waitForResponse((response) =>
        response.request().postData()?.includes('query FindOnePerson'),
      ),
      press(key),
    ]);
    await paint();
    await at(0, 6);
  }
  assert.equal(
    await page.getByTestId('editable-cell-edit-mode-container').count(),
    0,
  );
  assert.equal(updates.length, 4);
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
  const focusColumn = async (view, column) => {
    await open(view);
    await press('ArrowDown', 'Enter', ...Array(column).fill('ArrowRight'));
    await at(0, column);
  };
  const editing = page.getByTestId('editable-cell-edit-mode-container');
  const reads = [];
  let hold;
  await page.route('**/graphql', async (route) => {
    if (/query FindOne(Person|Project)/.test(route.request().postData())) {
      reads.push(route.request());
      await hold?.promise;
    }
    await route.fallback();
  });

  const finishReads = async () => {
    await Promise.all(reads.splice(0).map((request) => request.response()));
    await paint();
  };
  const checkNoEdit = async () => {
    await paint();
    await finishReads();
    assert.deepEqual(updates, []);
    assert.equal(await editing.count(), 0);
  };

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

  const typeDuringRead = async (whileReading) => {
    hold = Promise.withResolvers();
    const reading = page.waitForRequest((request) =>
      request.postData()?.includes('query FindOnePerson'),
    );
    await press('a');
    await reading;
    await whileReading();
    hold.resolve();
    hold = undefined;
    await finishReads();
  };
  await focusColumn('people-narrow', 2);
  await typeDuringRead(async () => {
    await scroller.evaluate((element) => {
      element.scrollTop = 6 * 33;
    });
    await press('b');
  });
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
    await press('a');
    await editor.waitFor();
    await scroll(top);
    await press('b', 'Enter');
    await checkCancelled();
  }

  await focusColumn('people-narrow', 2);
  await press('a');
  await editor.waitFor();
  await press('Control+k');
  const close = page.getByRole('button', { name: 'Close side panel' });
  await close.waitFor();
  await close.focus();
  await press('Tab');
  await checkCancelled();

  await focusColumn('people-narrow', 2);
  await typeDuringRead(async () => {
    await press('b');
    await scroll(6 * 33);
    await scroll(0);
    await press('Backspace');
  });
  await checkCancelled();

  await focusColumn('people-narrow', 2);
  await press(...Array(8).fill('ArrowDown'));
  await at(8, 2);
  await press('a');
  await editor.waitFor();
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
    await focusColumn('projects-b', 1);
    const record = await rows.first().getAttribute('data-scope-list-row');
    await press('q', 'Delete', 'Backspace');
    await checkNoEdit();
    if (action === 'click') await focused.click();
    else await press(action);
    await page.waitForURL((url) =>
      url.searchParams.get('panel')?.endsWith(record),
    );
    assert.equal(await editing.count(), 0);
    assert.deepEqual(updates, []);
  }

  await focusColumn('people-narrow', 2);
  const target = await rows.first().getAttribute('data-scope-list-row');
  await typeDuringRead(async () => {
    await press('b');
    const { createPerson } = await graphql(
      'mutation { createPerson(data: {name:{firstName:"Nuvoro"}, position:-9600}) {id} }',
    );
    await poll();
    await page.locator(`[data-scope-list-row="${createPerson.id}"]`).waitFor();
    await at(1, 2);
    await press('Backspace');
  });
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
    await editing.waitFor();
    assert.deepEqual(updates, []);
  }
  await page.close();
  console.log(
    'Keyboard navigation, ticks, edits, read-only cells, poll, reload, removal, Date and Array editors, and opening Rich Text in the record passed.',
  );
};
