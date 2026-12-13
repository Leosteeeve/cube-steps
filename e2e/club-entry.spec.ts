import { dismissTutorialForTest } from './helpers/tutorial';
import { test, expect } from '@playwright/test';

test('the club header opens the current solve method and all five lesson choices fit phones', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('club/');
  await dismissTutorialForTest(page);
  const solve = page
    .getByRole('banner')
    .getByRole('link', { name: 'Solve your cube', exact: true });
  await expect(solve).toHaveAttribute('href', '#/solve');
  await page.getByRole('link', { name: 'Learn Roux', exact: true }).click();
  const methods = page.getByRole('navigation', { name: 'Teaching method' });
  await expect(methods.getByRole('link')).toHaveCount(5);
  expect(await methods.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
    true,
  );
  await expect(solve).toHaveAttribute('href', '#/solve/roux');
  await solve.click();
  await expect(page).toHaveURL(/#\/solve\/roux$/);
  await expect(solve).toHaveAttribute('aria-current', 'page');
  await expect(page.getByLabel('Scramble sequence')).toBeVisible();
});

test('grouped navigation preserves Timer and Moves destinations through browser Back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('club/');
  await dismissTutorialForTest(page);
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const practice = nav.getByRole('button', { name: 'Practice', exact: true });
  await practice.click();
  await nav.getByRole('link', { name: 'Timer', exact: true }).click();
  await expect(page).toHaveURL(/#\/timer$/);
  await expect(practice).toHaveAttribute('aria-expanded', 'false');
  await practice.click();
  await nav.getByRole('link', { name: 'Moves', exact: true }).click();
  await expect(page).toHaveURL(/#\/moves$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/timer$/);
  await expect(practice).toHaveAttribute('aria-expanded', 'false');
  await nav.getByRole('button', { name: 'Labs', exact: true }).click();
  await expect(nav.getByRole('link', { name: 'CFOP Lab', exact: true })).toHaveAttribute(
    'href',
    '#/lab',
  );
});
test('club homepage fits phones and desktop with clear learning actions', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const width of [1280, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('club/');
    await dismissTutorialForTest(page);
    await expect(page.getByRole('heading', { name: 'Pick up a cube.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Find my starting point' })).toHaveAttribute(
      'href',
      '#/find-your-route',
    );
    await expect(page.getByRole('heading', { name: 'Start where you are.' })).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Start with the basics', exact: true }),
    ).toHaveAttribute('href', '#/learn/notation');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const start = page.getByRole('link', { name: 'Find my starting point' });
    await start.focus();
    await expect(start).toBeFocused();
    await page.screenshot({
      path: `test-results/club-home-${width}-${info.project.name}.png`,
      fullPage: true,
    });
  }
  expect(errors).toEqual([]);
});
test('club home and deep lesson reload preserve their entry and shared player', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('club/');
  await dismissTutorialForTest(page);
  await expect(page.getByRole('link', { name: 'Webb Cubing Club home' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-edition', 'club');
  await page.goto('club/#/learn/white-cross');
  await expect(page.getByRole('button', { name: 'Next move', exact: true })).toBeEnabled();
  await page.locator('twisty-player').evaluate(async (p: any) => {
    const vantages = await p.experimentalCurrentVantages();
    await Promise.all(
      [...vantages].map(
        (v) =>
          new Promise<void>((resolve) => {
            v.experimentalNextRenderFinishedCallback(resolve);
            v.scheduleRender();
          }),
      ),
    );
  });
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Build the white cross', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next move', exact: true })).toBeEnabled();
  await page.locator('twisty-player').evaluate(async (p: any) => {
    const vantages = await p.experimentalCurrentVantages();
    await Promise.all(
      [...vantages].map(
        (v) =>
          new Promise<void>((resolve) => {
            v.experimentalNextRenderFinishedCallback(resolve);
            v.scheduleRender();
          }),
      ),
    );
  });
  await expect(page).toHaveURL(/\/club\/#\/learn\/white-cross$/);
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-edition', 'global');
  await expect(page.getByRole('heading', { name: 'Meet your cube', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
