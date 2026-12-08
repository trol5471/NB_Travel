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
  if (await page.getByRole('button', { name: 'Open menu' }).isVisible().catch(() => false)) {
    await page.getByRole('button', { name: 'Open menu' }).click();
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
  await page.getByRole('textbox', { name: 'Search a city, provider, or route' }).fill('Bathurst');
  await page.getByRole('textbox', { name: 'Search a city, provider, or route' }).press('Enter');
  await expect(page.locator('.provider-card')).toHaveCount(2);

  await page.goto('/');
  await page.getByRole('button', { name: /Fredericton/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Transportation directory' })).toBeVisible();
  await expect(page.locator('.provider-card')).toHaveCount(2);
  await expect(page.locator('.provider-card')).toContainText(['Fredericton Transit', 'Maritime Bus']);

  await page.getByRole('combobox', { name: 'City or service area' }).selectOption('');
  await page.getByRole('combobox', { name: 'Transportation type' }).selectOption('Rail');
  await expect(page.locator('.provider-card')).toHaveCount(1);
  await expect(page.locator('.provider-card')).toContainText('VIA Rail Canada');

  await page.getByRole('combobox', { name: 'Transportation type' }).selectOption('');
  await page.getByRole('checkbox', { name: 'Student fares available' }).check();
  await expect(page.locator('.provider-card')).toHaveCount(3);
  await page.getByRole('textbox', { name: 'Search providers or service areas' }).fill('Maritime Bus');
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

test('fare comparison filters products and sorts prices', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'Compare fares');
  await page.getByRole('combobox', { name: 'Fare product' }).selectOption('pass');
  await page.getByRole('combobox', { name: 'Passenger' }).selectOption('adult');
  await page.getByRole('combobox', { name: 'Transportation type' }).selectOption('Local bus');
  await expect(page.locator('.fare-card').first()).toContainText('$73.00');
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('high');
  await expect(page.locator('.fare-card').first()).toContainText('$85.00');

  await page.getByRole('combobox', { name: 'Fare product' }).selectOption('single');
  await page.getByRole('combobox', { name: 'Passenger' }).selectOption('student');
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('low');
  await expect(page.locator('.fare-card')).toHaveCount(3);
  await expect(page.locator('.fare-card').first()).toContainText('$3.00');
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
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.locator('.main-nav').getByRole('button', { name: 'FR' }).click();
  } else {
    await page.getByRole('button', { name: 'Switch language' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Guide des tarifs étudiants' })).toBeVisible();
  await navigate(page, 'Répertoire');
  await expect(page.getByRole('heading', { name: 'Répertoire des transports' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
