import { expect, test, type Page } from '@playwright/test';

const runtimeErrors = new WeakMap<Page, Error[]>();

test.beforeEach(async ({ page }) => {
  runtimeErrors.set(page, []);
  page.on('pageerror', error => runtimeErrors.get(page)?.push(error));
});

test.afterEach(async ({ page }) => {
  expect(runtimeErrors.get(page), 'browser runtime errors').toEqual([]);
});

async function navigate(page: Page, label: string) {
  const menuButton = page.getByRole('button', { name: /Open menu|Ouvrir le menu/ });
  if (await menuButton.isVisible().catch(() => false)) {
    await menuButton.click();
  }
  await page.locator('.main-nav').getByRole('button', { name: label, exact: true }).click();
}

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content, `page overflowed: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(dimensions.viewport);
}

test('home search, city shortcuts, and directory filters work', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Your next ride starts here.' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByRole('combobox', { name: 'Search a city, provider, or route' }).fill('Bathurst');
  await page.getByRole('combobox', { name: 'Search a city, provider, or route' }).press('Enter');
  await expect(page.locator('.provider-card')).toHaveCount(1);

  await page.goto('/');
  await page.getByRole('button', { name: /Fredericton/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Transportation directory' })).toBeVisible();
  await expect(page.locator('.provider-card')).toHaveCount(4);
  await expect(page.locator('.provider-card')).toContainText(['Fredericton Transit', 'Maritime Bus']);

  await page.getByRole('combobox', { name: 'City or service area' }).selectOption('');
  await page.getByRole('combobox', { name: 'Transportation type' }).selectOption('Rail');
  await expect(page.locator('.provider-card')).toHaveCount(1);
  await expect(page.locator('.provider-card')).toContainText('VIA Rail Canada');

  await page.getByRole('combobox', { name: 'Transportation type' }).selectOption('');
  await page.getByRole('checkbox', { name: 'Student fares available' }).check();
  await expect(page.locator('.provider-card')).toHaveCount(3);
  await page.getByRole('combobox', { name: 'Search providers or service areas' }).fill('Maritime Bus');
  await expect(page.locator('.provider-card')).toHaveCount(0);
  await expect(page.getByText('No providers found.')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('provider details and official links are available', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'Directory');
  await page.getByRole('button', { name: 'Provider details' }).first().click();
  await expect(page.getByRole('heading', { name: 'Codiac Transpo' })).toBeVisible();
  await expect(page.locator('.detail-panel')).toContainText('30-day pass');
  await expect(page.locator('.detail-heading a')).toHaveAttribute('href', /codiactranspo\.ca/);
  await expectNoHorizontalOverflow(page);
});

test('regional and service-category browsing narrows coverage', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'Directory');
  await expect(page.getByRole('combobox', { name: 'Region' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Region' }).selectOption('acadian-peninsula');
  await expect(page.locator('.provider-card')).toContainText(['Déplacement Péninsule', 'Flexi Mobilité Rurale']);
  await page.getByRole('combobox', { name: 'Service category' }).selectOption('community-transport');
  await expect(page.locator('.provider-card').filter({ hasText: 'Déplacement Péninsule' })).toHaveCount(1);
  await page.getByRole('combobox', { name: 'City or service area' }).selectOption({ label: 'Caraquet' });
  await expect(page.locator('.coverage-pill.regional')).toHaveCount(2);
  await expect(page.locator('.coverage-pill.regional').first()).toContainText('Regional listing; confirm local service');
  await expectNoHorizontalOverflow(page);
});

test('Can I Get There finds a documented rail route and swaps locations', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'Can I Get There?');
  await page.getByRole('combobox', { name: 'From' }).fill('Moncton');
  await page.getByRole('combobox', { name: 'To' }).fill('Campbellton');
  await page.getByRole('button', { name: 'Swap origin and destination' }).click();
  await expect(page.getByRole('combobox', { name: 'From' })).toHaveValue('Campbellton');
  await expect(page.getByRole('combobox', { name: 'To' })).toHaveValue('Moncton');
  await page.getByLabel('Travel date').fill('2027-01-15');
  await page.getByRole('button', { name: 'Find options' }).click();
  await expect(page.locator('.journey-card')).toContainText('Documented route');
  await expect(page.locator('.journey-card')).toContainText('VIA Rail Canada');
  await expect(page.locator('.journey-card')).toContainText('The Ocean');
  await expect(page.locator('.journey-notice')).toContainText('not checked here');
  await expect(page.locator('.journey-card .journey-links a').last()).toHaveAttribute('href', /viarail\.ca/);
  await expectNoHorizontalOverflow(page);
});

test('journey search separates possible service-area matches from no results', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'Can I Get There?');
  await page.getByRole('combobox', { name: 'From' }).fill('Moncton');
  await page.getByRole('combobox', { name: 'To' }).fill('Dieppe');
  await page.getByRole('button', { name: 'Find options' }).click();
  await expect(page.locator('.journey-card').filter({ hasText: 'Codiac Transpo' })).toContainText('Possible option');
  await expect(page.locator('.journey-card').filter({ hasText: 'Urban/Rural Rides' })).toContainText('Unverified information');

  await page.getByRole('combobox', { name: 'From' }).fill('Caraquet');
  await page.getByRole('combobox', { name: 'To' }).fill('Grand Manan');
  await page.getByRole('button', { name: 'Find options' }).click();
  await expect(page.locator('.journey-card')).toHaveCount(0);
  await expect(page.getByText('No transportation options found for these locations in the current directory.')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('fare comparison filters products and sorts prices', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'Compare fares');
  await page.getByRole('combobox', { name: 'Fare product' }).selectOption('pass');
  await page.getByRole('combobox', { name: 'Passenger' }).selectOption('adult');
  await page.getByRole('combobox', { name: 'Transportation type' }).selectOption('Local bus');
  await expect(page.locator('.fare-card').first()).toContainText('$73.00');
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('high');
  await expect(page.locator('.fare-card').first()).toContainText('$132.95');

  await page.getByRole('combobox', { name: 'Fare product' }).selectOption('single');
  await page.getByRole('combobox', { name: 'Passenger' }).selectOption('student');
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('low');
  await expect(page.locator('.fare-card')).toHaveCount(5);
  await expect(page.locator('.fare-card').first()).toContainText('$0.00');
  await page.getByRole('combobox', { name: 'Transportation type' }).selectOption('Rail');
  await expect(page.locator('.fare-card')).toHaveCount(0);
  await expect(page.getByText('No fares match those filters.')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('calculator recomputes estimates and reset restores defaults', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'Cost calculator');
  await expect(page.locator('.metric').nth(0)).toContainText('$120.00');
  await expect(page.locator('.metric').nth(1)).toContainText('$73.00');
  await expect(page.locator('.metric').nth(2)).toContainText('$47.00');
  await expect(page.locator('.metric').nth(4)).toContainText('25 rides');
  await page.getByRole('spinbutton', { name: 'One-way rides per week' }).fill('5');
  await page.getByRole('button', { name: 'Your monthly estimate' }).click();
  await expect(page.locator('.metric').nth(0)).toContainText('$60.00');
  await expect(page.locator('.metric').nth(2)).toContainText('$13.00');
  await expect(page.locator('.metric').nth(3)).toContainText('$720.00');
  await page.getByRole('button', { name: 'Reset calculator' }).click();
  await expect(page.getByRole('spinbutton', { name: 'One-way rides per week' })).toHaveValue('10');
  await expectNoHorizontalOverflow(page);
});

test('student fare details and bilingual navigation work', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'Student fares');
  await expect(page.getByRole('heading', { name: 'Student fare guide' })).toBeVisible();
  await expect(page.locator('.student-card').filter({ hasText: 'Fredericton Transit' })).toContainText('$60.00');
  await expect(page.locator('.student-card').filter({ hasText: 'Maritime Bus' })).toContainText('No student fare details verified');

  if (page.viewportSize()!.width <= 700) {
    await page.getByRole('button', { name: /Open menu|Ouvrir le menu/ }).click();
    await page.locator('.main-nav').getByRole('button', { name: 'FR' }).click();
  } else {
    await page.getByRole('button', { name: 'Switch language' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Guide des tarifs étudiants' })).toBeVisible();
  await navigate(page, 'Répertoire');
  await expect(page.getByRole('heading', { name: 'Répertoire des transports' })).toBeVisible();
  await navigate(page, 'Puis-je m’y rendre?');
  await page.getByRole('combobox', { name: 'Départ' }).fill('Campbellton');
  await page.getByRole('combobox', { name: 'Destination' }).fill('Moncton');
  await page.getByRole('button', { name: 'Trouver des options' }).click();
  await expect(page.locator('.journey-card')).toContainText('Trajet documenté');
  await expectNoHorizontalOverflow(page);
});
