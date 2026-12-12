import assert from 'node:assert/strict';

// Only the table searches the hidden address. A server-side "all" would delete the third company too.
export const checkSelection = async ({ context, graphql, origin, views }) => {
  const view = views.find(({ key }) => key === 'companies-narrow');
  const { createCompanies } = await graphql(
    'mutation ($data: [CompanyCreateInput!]!) { createCompanies(data: $data) { id name } }',
    {
      data: [
        { name: 'Quavela One' },
        { name: 'Quavela Two' },
        { name: 'Zelmora', address: { addressCity: 'Quavela' } },
      ],
    },
  );
  const companyCount = async () =>
    (await graphql('{ companies(first: 1) { totalCount } }')).companies
      .totalCount;
  const before = await companyCount();
  const page = await context.newPage();
  await page.route('**/*', (route) =>
    route.request().url().startsWith(origin) ? route.continue() : route.abort(),
  );
  const search = async (mode) => {
    await page.goto(
      `${origin}/objects/companies?viewId=${view.viewId}&list=${mode}`,
    );
    const selector =
      mode === 'table' ? '[data-testid^="row-id-"]' : '[data-scope-list-row]';
    await page.locator(selector).first().waitFor();
    const input = page.getByPlaceholder('Search', { exact: true });
    await input.fill('Quavela');
    // The screenshots freeze the clock, so blur to flush the search debounce.
    await input.blur();
  };
  // The view bar's count, next to the view's name
  const viewCount = (count) =>
    page.getByText(`· ${count}`, { exact: true }).waitFor();
  await search('table');
  await page.waitForFunction(
    () => document.querySelectorAll('[data-testid^="row-id-"]').length === 3,
  );
  await viewCount(3);
  for (const { id } of createCompanies) {
    await page.getByTestId(`row-id-${id}`).waitFor();
  }
  await search('scope');
  const rows = page.locator('[data-scope-list-row]');
  await rows.nth(2).waitFor({ state: 'detached' });
  await rows.filter({ hasText: 'Quavela One' }).waitFor();
  assert.equal(await rows.count(), 2);
  assert.equal(await rows.filter({ hasText: 'Quavela Two' }).count(), 1);
  // The list counts the rows it shows, not the server's matches
  await viewCount(2);
  await page.getByText('Select', { exact: true }).click();
  await page.getByLabel('Select all rows').click();
  await page.getByText('2 selected', { exact: true }).waitFor();
  assert.equal(await rows.locator('[aria-checked="true"]').count(), 2);
  await page.getByTestId('page-header-side-panel-button').click();
  await page.getByText('Delete Companies', { exact: true }).click();
  await rows.first().waitFor({ state: 'detached', timeout: 4500 });
  await page
    .getByText('2 selected', { exact: true })
    .waitFor({ state: 'detached' });
  await viewCount(0);
  const { companies } = await graphql(
    'query ($filter: CompanyFilterInput!) { companies(filter: $filter) { edges { node { name } } } }',
    { filter: { id: { in: createCompanies.map(({ id }) => id) } } },
  );
  assert.equal(await companyCount(), before - 2);
  assert.deepEqual(
    companies.edges.map(({ node }) => node.name),
    ['Zelmora'],
  );
  console.log(
    'Table found and counted three, list counted, ticked and deleted two. The hidden match survived.',
  );
  const panel = views.find(({ key }) => key === 'people-narrow');
  const panelPath = `/objects/people?viewId=${panel.viewId}&list=scope`;
  const firstRow = async (object) => {
    const response = await page.waitForResponse(
      (response) =>
        response.url().endsWith('/scope/api/records.find') &&
        response.request().postDataJSON().object === object,
    );
    const { rows } = await response.json();
    return page.locator(`[data-scope-list-row="${rows[0].id}"]`);
  };
  const [company, person] = await Promise.all([
    firstRow('company'),
    firstRow('person'),
    page.goto(
      `${origin}/objects/companies?viewId=${view.viewId}&list=scope&panel=${encodeURIComponent(panelPath)}`,
    ),
  ]);
  await company.waitFor();
  await person.waitFor();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('x');
  await person.locator('[aria-checked="true"]').waitFor();
  assert.equal(await company.locator('[aria-checked="true"]').count(), 0);
  await page.keyboard.press('x');
  await person.locator('[aria-checked="true"]').waitFor({ state: 'detached' });
  await person.locator(':scope > div').nth(2).click();
  const editor = page.getByPlaceholder('Job Title', { exact: true });
  await editor.waitFor();
  await editor.press('Escape');
  await editor.waitFor({ state: 'detached' });
  await page.keyboard.press('Control+a');
  await person.locator('[aria-checked="true"]').waitFor();
  assert.equal(await company.locator('[aria-checked="true"]').count(), 0);
  console.log(
    'After a side-panel edit, Select All ticked only the panel list.',
  );
  await page.close();
};
