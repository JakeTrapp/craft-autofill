// WCAG 2.2 AA checks for Autofill's own control panel pages, help tips and sidebar launcher.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';

type BrowserFixture = { username: string; password: string; entryTypeUid: string; editorPath: string; managerUsername: string; managerPassword: string; protectedWorkflowHandle: string };
const fixture = () => JSON.parse(fs.readFileSync(process.env.AUTOFILL_BROWSER_FIXTURE!, 'utf8')) as BrowserFixture;

async function login(page: Page, data: Pick<BrowserFixture, 'username' | 'password'> = fixture()) {
  await page.goto('/admin/login');
  await page.getByLabel('Username or Email').first().fill(data.username);
  await page.getByLabel('Password', { exact: true }).first().fill(data.password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/admin\/login(?:\/|$)/);
}

test('Autofill pages have no axe violations of their own', async ({ page }) => {
  test.setTimeout(90000);
  await login(page);
  for (const path of ['settings/plugins/autofill', 'autofill/workflows', 'autofill/workflows/new', 'autofill/automations/new', 'autofill/inbox', 'autofill/bulk', 'autofill/logs']) {
    await page.goto(`/admin/${path}`);
    // Craft's shared admin table is out of Autofill's hands.
    const results = await new AxeBuilder({ page }).include('#main').exclude('.vue-admin-tablepane').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map(item => `${item.id}: ${item.nodes.map(node => node.target.join(' ')).join(', ')}`), path).toEqual([]);
  }
});

test('settings help tips show focus and close with Esc', async ({ page }) => {
  await login(page);
  await page.goto('/admin/settings/plugins/autofill');
  const tip = page.locator('[data-autofill-help-tip]').first();
  const trigger = tip.getByRole('button', { name: 'More information' });
  const bubble = tip.getByRole('tooltip');
  await page.getByRole('link', { name: 'overview and getting started guide' }).focus();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(trigger).not.toHaveCSS('box-shadow', 'none');
  await expect(bubble).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(bubble).toBeHidden();
  await trigger.blur();
  await trigger.hover();
  await expect(bubble).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(bubble).toBeHidden();
  const box = (await trigger.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
});

test('workflow editor help tips stay open while either focus or the pointer remains', async ({ page }) => {
  await login(page);
  await page.goto('/admin/autofill/workflows/new');
  const tip = page.locator('pk-tooltip').first();
  const trigger = tip.getByRole('button');
  const isOpen = () => tip.evaluate((element: HTMLElement & { open: boolean }) => element.open);
  // Longer than the close delay and exit animation, so a tip that is closing has closed.
  const settle = () => page.waitForTimeout(600);
  await page.mouse.move(2, 2);
  await trigger.focus();
  await expect.poll(isOpen).toBe(true);
  await trigger.hover();
  await settle();
  await page.mouse.move(2, 2);
  await settle();
  await expect(trigger).toBeFocused();
  expect(await isOpen()).toBe(true);
  await trigger.hover();
  await page.keyboard.press('Tab');
  await settle();
  await expect(trigger).not.toBeFocused();
  expect(await isOpen()).toBe(true);
  await page.mouse.move(2, 2);
  await expect.poll(isOpen).toBe(false);
  await trigger.focus();
  await expect.poll(isOpen).toBe(true);
  await page.keyboard.press('Tab');
  await expect.poll(isOpen).toBe(false);
});

test('removing the last editable output moves focus to Add when the rest are locked', async ({ page }) => {
  const data = fixture();
  await login(page, { username: data.managerUsername, password: data.managerPassword });
  await page.goto(`/admin/autofill/workflows/edit/${data.protectedWorkflowHandle}`);
  const outputs = page.locator('#workflow-outputs');
  const remove = outputs.locator('.af-remove-field');
  await expect(remove).toHaveCount(2);
  await expect(remove.first()).toBeDisabled();
  await remove.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(remove).toHaveCount(1);
  await expect(outputs.getByRole('button', { name: 'Add', exact: true })).toBeFocused();
});

test('the sidebar launcher keeps focus and announces each run state once', async ({ page }) => {
  test.setTimeout(60000);
  const data = fixture();
  const handle = `a11y-sidebar-${Date.now().toString(36)}`;
  await login(page);
  await page.goto('/admin/autofill/workflows/new');
  await page.getByLabel('Name', { exact: true }).fill('Accessible sidebar');
  await page.locator('.af-settings-disclosure > summary').click();
  await page.getByLabel('Handle', { exact: true }).fill(handle);
  await page.getByRole('combobox', { name: 'Entry type' }).selectOption(data.entryTypeUid);
  await page.locator('#workflow-outputs').getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('dialog', { name: 'Add output field' }).getByRole('button').filter({ has: page.getByRole('heading', { name: /^Browser generated summary/ }) }).click();
  await page.locator('#workflow-outputs .af-output').last().getByRole('textbox', { name: 'Instructions', exact: true }).fill('Write a summary.');
  await page.getByRole('checkbox', { name: 'Show this workflow in the entry sidebar' }).press('Space');
  await page.locator('#header').getByRole('button', { name: 'Save workflow' }).click();
  await expect(page.getByText('Workflow saved.', { exact: true })).toBeVisible();

  // Mocked runs: each status answers several polls, so a repeated announcement would show up.
  let run: Record<string, unknown> | null = null;
  await page.route(url => /workflow-run(\/|%2F)(current|start|status|process)/.test(url.href), route => route.fulfill({ json: { success: true, run } }));
  await page.goto(data.editorPath);
  const runtime = page.locator(`.autofill-runtime--sidebar[data-autofill-config*='"workflowHandle":"${handle}"']`);
  await expect(runtime).toBeVisible();
  await runtime.locator('[data-autofill-live]').evaluate(live => {
    const spoken: string[] = [];
    (window as unknown as { spoken: string[] }).spoken = spoken;
    new MutationObserver(() => { if (live.textContent) spoken.push(live.textContent); }).observe(live, { childList: true });
  });
  const generate = runtime.locator('[data-autofill-generate]');
  run = { id: 1, status: 'running', canCancel: true, suggestions: [] };
  await generate.focus();
  await page.keyboard.press('Enter');
  await expect(generate).toHaveText('Running…');
  await page.waitForTimeout(4500);
  await expect(generate).toBeFocused();
  run = { ...run, status: 'failed', error: 'No response.' };
  await expect(runtime.locator('[data-autofill-sidebar-state]')).toHaveText('No response.');
  expect(await page.evaluate(() => (window as unknown as { spoken: string[] }).spoken)).toEqual(['Generating results', 'Autofill failed. No response.']);
});
