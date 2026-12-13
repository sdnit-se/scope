import assert from 'node:assert/strict';

export const checkSorts = async ({ context, metadata, origin, views }) => {
  const page = await context.newPage();
  await page.route('**/*', (route) =>
    route.request().url().startsWith(origin) ? route.continue() : route.abort(),
  );
  const { getViews } = await metadata(
    '{ getViews { id viewFields { position fieldMetadataId } } }',
  );
  const view = (key) => views.find((item) => item.key === key);
  const addSort = async (key, position, subFieldName) => {
    const { viewId } = view(key);
    const { fieldMetadataId } = getViews
      .find(({ id }) => id === viewId)
      .viewFields.find((field) => field.position === position);
    await metadata(
      'mutation ($input: CreateViewSortInput!) { createViewSort(input: $input) { id } }',
      { input: { viewId, fieldMetadataId, direction: 'ASC', subFieldName } },
    );
  };
  const open = async (key) => {
    const { plural, viewId } = view(key);
    await page.goto(`${origin}/objects/${plural}?viewId=${viewId}&list=scope`);
  };
  const projects = 'projects-sum';
  await addSort(projects, 0);
  await open(projects);
  const first = page.locator('[data-scope-list-row]').first();
  const firstId = () => first.getAttribute('data-scope-list-row');
  const ascending = await firstId();
  await page.locator('[data-scope-list-header]').getByText('Name').click();
  const descending = await firstId();
  assert.notEqual(descending, ascending);
  const saved = page.waitForResponse((response) =>
    /mutation (Create|Update)ViewSort/.test(response.request().postData()),
  );
  await page.getByText('Update view', { exact: true }).click();
  assert.equal((await (await saved).json()).errors, undefined);
  await page.reload();
  assert.equal(await firstId(), descending);

  await addSort(projects, 1);
  await addSort('people', 0, 'lastName');
  for (const key of [projects, 'people']) {
    await open(key);
    await page.getByTestId('editable-cell-display-mode').first().waitFor();
    assert.equal(await first.count(), 0);
  }
  await page.close();
};
