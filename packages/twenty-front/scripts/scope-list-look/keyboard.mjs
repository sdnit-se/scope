import assert from 'node:assert/strict';

export const checkKeyboard = async ({ context, graphql, origin, views }) => {
  const page = await context.newPage();
  const updates = [];
  await page.route('**/*', (route) => {
    const request = route.request();
    if (request.postData()?.includes('mutation UpdateOnePerson')) {
      updates.push(request.postDataJSON().variables);
    }
    return request.url().startsWith(origin) ? route.continue() : route.abort();
  });
  const rows = page.locator('[data-scope-list-row]');
  const open = async (key) => {
    const { viewId } = views.find((view) => view.key === key);
    await page.goto(`${origin}/objects/people?viewId=${viewId}&list=scope`);
    await rows.first().waitFor();
  };
  const press = async (...keys) => {
    for (const key of keys) await page.keyboard.press(key);
  };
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
    'mutation { createPerson(data: {name:{firstName:"Nuvella"}, position:-9500}) {id} }',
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
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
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
  await page.close();
  console.log(
    'Keyboard navigation, ticks, edits, read-only cells, poll, reload and removal passed.',
  );
};
