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
  await press('ArrowDown', 'ArrowUp', 'x');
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
  await at(1, 2);
  await press('ArrowUp');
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
  await page.evaluate(() => {
    document.activeElement.blur();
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

  await focusColumn('people-narrow', 2);
  await press('Enter');
  await editor.waitFor();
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
  await paint();
  await press('ArrowDown');
  await page.locator('[data-testid^="row-id-"][data-focused="true"]').waitFor();
  await page.unroute('**/scope/api/records.find');
  console.log(
    'Control focus, hidden cells, delayed reads, Backspace after insertion, dead keys and table fallback passed.',
  );

  for (const [view, column] of [
    ['projects-a', 5],
    ['projects-b', 1],
    ['projects-b', 3],
  ]) {
    await focusColumn(view, column);
    await press('q');
    await editing.waitFor();
    assert.deepEqual(updates, []);
  }
  await page.close();
  console.log(
    'Keyboard navigation, ticks, edits, read-only cells, poll, reload, removal and Date, Rich Text and Array editors passed.',
  );
};
