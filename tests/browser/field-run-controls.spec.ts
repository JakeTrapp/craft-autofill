// In-entry Autofill field run controls: one state button, a refresh segment and an X, at narrow and wide widths.
// Uses the fixture provider only. Set AUTOFILL_EVIDENCE_DIR to also write review screenshots there.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

type BrowserFixture = {
  username: string;
  password: string;
  entryTypeId: number;
  entryTypeUid: string;
  editorPath: string;
  targetFieldHandle: string;
};

const fixture = (): BrowserFixture => {
  const file = process.env.AUTOFILL_BROWSER_FIXTURE;
  if (!file || !fs.existsSync(file)) throw new Error('Set AUTOFILL_BROWSER_FIXTURE to the browser seed JSON.');
  return JSON.parse(fs.readFileSync(file, 'utf8')) as BrowserFixture;
};
const evidenceDir = process.env.AUTOFILL_EVIDENCE_DIR ?? '';
const suffix = Date.now().toString(36);
const workflowHandle = `field-run-controls-${suffix}`;
const fieldHandle = `editorialAssist${suffix}`;
const fieldName = 'Editorial assist';
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const failedSentence = 'The fixture provider did not respond in time.';

test.describe.configure({ mode: 'serial' });

async function login(page: Page) {
  const data = fixture();
  await page.goto('/admin/login');
  await page.getByLabel('Username or Email').first().fill(data.username);
  await page.getByLabel('Password', { exact: true }).first().fill(data.password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/admin\/login(?:\/|$)/);
}

const fieldRuntime = (page: Page) => page.locator(`[data-autofill-runtime]:not(.autofill-runtime--sidebar)[data-autofill-config*='"workflowHandle":"${workflowHandle}"']`);
const fieldWrapper = (page: Page) => page.locator(`.field[id$="-field"]:has([data-autofill-config*='"workflowHandle":"${workflowHandle}"'])`).last();

async function setFieldWidth(page: Page, width: number | null) {
  await fieldRuntime(page).evaluate((root, width) => {
    const field = root.closest('.field[id$="-field"]') as HTMLElement;
    field.style.width = width ? `${width}px` : '';
    field.style.maxWidth = width ? 'none' : '';
  }, width);
}

// Nothing in the row may leave the field: every visible control sits inside the field box, and the row never wraps.
async function expectRowFits(page: Page) {
  const result = await fieldRuntime(page).evaluate(root => {
    const field = (root.closest('.field[id$="-field"]') as HTMLElement).getBoundingClientRect();
    const row = root.querySelector('[data-autofill-run-row]') as HTMLElement;
    const visible = [...row.querySelectorAll<HTMLElement>('button, [data-autofill-run-note]')].filter(node => node.offsetParent !== null);
    const tops = new Set(visible.filter(node => node.tagName === 'BUTTON').map(node => Math.round(node.getBoundingClientRect().top)));
    return {
      overflow: row.scrollWidth - row.clientWidth,
      outside: visible.filter(node => { const box = node.getBoundingClientRect(); return box.left < field.left - 0.5 || box.right > field.right + 0.5; }).map(node => node.outerHTML.slice(0, 80)),
      lines: tops.size,
      smallTargets: visible.filter(node => node.tagName === 'BUTTON').filter(node => { const box = node.getBoundingClientRect(); return box.width < 24 || box.height < 24; }).length,
    };
  });
  expect(result.overflow).toBeLessThanOrEqual(1);
  expect(result.outside).toEqual([]);
  expect(result.lines).toBe(1);
  expect(result.smallTargets).toBe(0);
}

async function evidence(page: Page, name: string, label: string) {
  await expectRowFits(page);
  if (label === 'desktop') {
    for (const width of [240, 640]) {
      if (width === 640) await page.setViewportSize({ width: 1440, height: 900 });
      await setFieldWidth(page, width);
      await expectRowFits(page);
      if (evidenceDir) {
        await fieldWrapper(page).scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        const box = (await fieldWrapper(page).boundingBox())!;
        await page.screenshot({ path: path.join(evidenceDir, `after-${name}-${width}.png`), clip: { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 12), width: width + 140, height: box.height + 24 }, animations: 'disabled' });
      }
      await setFieldWidth(page, null);
      if (width === 640) await page.setViewportSize({ width: 1280, height: 900 });
    }
  }
  if (evidenceDir) {
    await fieldWrapper(page).evaluate(node => node.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(evidenceDir, `after-${name}-${label}.png`), animations: 'disabled' });
  }
}

async function axeField(page: Page, name: string) {
  const fieldId = await fieldWrapper(page).getAttribute('id');
  const results = await new AxeBuilder({ page }).include(`#${fieldId}`).withTags(wcagTags).analyze();
  expect(results.violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target.join(' ')).join(', ')}`), `axe ${name}`).toEqual([]);
  const page_ = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  fs.mkdirSync('tests/browser/artifacts', { recursive: true });
  fs.writeFileSync(`tests/browser/artifacts/axe-${name}.json`, JSON.stringify({
    field: { violations: results.violations.length, passes: results.passes.length },
    page: page_.violations.map(violation => ({ id: violation.id, impact: violation.impact, targets: violation.nodes.map(node => node.target.join(' ')) })),
  }, null, 2));
  // Anything axe reports elsewhere on Craft's page must not involve the Autofill field.
  for (const violation of page_.violations) {
    for (const node of violation.nodes) expect(node.target.join(' '), violation.id).not.toContain(fieldHandle);
  }
}

test('set up an in-entry Autofill field', async ({ page }) => {
  test.setTimeout(120000);
  const data = fixture();
  await login(page);
  await page.goto('/admin/autofill/workflows/new');
  await page.getByLabel('Name', { exact: true }).fill(fieldName);
  await page.locator('.af-settings-disclosure > summary').click();
  await page.getByLabel('Handle', { exact: true }).fill(workflowHandle);
  await page.getByRole('combobox', { name: 'Entry type' }).selectOption(data.entryTypeUid);
  const outputs = page.locator('#workflow-outputs');
  await outputs.getByRole('button', { name: 'Add', exact: true }).click();
  const picker = page.getByRole('dialog', { name: 'Add output field' });
  await picker.getByRole('searchbox', { name: 'Search fields' }).fill('Browser generated summary');
  await picker.getByRole('button').filter({ has: page.getByRole('heading', { name: /^Browser generated summary/ }) }).click();
  await outputs.locator('.af-output').last().getByRole('textbox', { name: 'Instructions', exact: true }).fill('Write a one-line summary.');
  await page.locator('#header').getByRole('button', { name: 'Save workflow' }).click();
  await expect(page.getByText('Workflow saved.', { exact: true })).toBeVisible();

  const fieldType = encodeURIComponent('jtdev\\craftautofill\\fields\\AutofillField');
  await page.goto(`/admin/settings/fields/new?type=${fieldType}`);
  await page.getByRole('textbox', { name: /^Name/ }).fill(fieldName);
  await page.getByRole('textbox', { name: /^Handle/ }).fill(fieldHandle);
  await page.getByRole('combobox', { name: 'Workflow' }).fill(workflowHandle);
  await page.locator('button[type="submit"].submit').first().click();
  await expect(page.getByText(fieldName, { exact: true }).first()).toBeVisible();
  await page.goto(`/admin/settings/entry-types/${data.entryTypeId}`);
  await page.locator('.fld-tab .fld-add-btn').first().click();
  await page.locator('.fld-field-library .search input').first().fill(fieldName);
  await page.locator(`.fld-field-library [data-default-handle="${fieldHandle}"]`).click();
  await expect(page.locator(`.fld-tabcontent [data-default-handle="${fieldHandle}"]`)).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.locator('button[type="submit"].submit').first().click();
  await expect(page).toHaveURL(/\/admin\/settings\/entry-types/);
});

for (const [label, width, height] of [['desktop', 1280, 900], ['phone', 390, 844]] as const) {
  test(`field run controls carry each run state (${label})`, async ({ page }) => {
    test.setTimeout(180000);
    const data = fixture();
    await page.setViewportSize({ width, height });
    await login(page);
    page.on('dialog', dialog => dialog.accept());
    // Hold the queue and the immediate request to keep a run waiting; optionally rewrite run payloads
    // to show states the fixture provider finishes too quickly to see (running, background-saved, applied).
    let hold = false;
    let mutate: ((run: any) => any) | null = null;
    let refuseStatus = false;
    await page.route(url => /queue(?:\/|%2F)run|workflow-run(?:\/|%2F)(?:process|status|start|current|regenerate)/.test(url.toString()), async route => {
      const url = route.request().url();
      if (hold && /queue(?:\/|%2F)run|workflow-run(?:\/|%2F)process/.test(url)) return route.abort();
      if (refuseStatus && /workflow-run(?:\/|%2F)status/.test(url)) return route.fulfill({ json: { success: false, error: 'Craft could not check this run right now.' } });
      if (!mutate || /queue(?:\/|%2F)run/.test(url)) return route.continue();
      const response = await route.fetch();
      const json = await response.json();
      if (json?.run) json.run = mutate(json.run);
      return route.fulfill({ response, json });
    });
    const releaseQueue = async () => {
      hold = false;
      await page.evaluate(() => (window as any).Craft.sendActionRequest('POST', 'queue/run'));
    };

    // A changed target value makes the next run produce a reviewable result. The original value is put back at the end.
    await page.goto(data.editorPath);
    await page.waitForLoadState('networkidle');
    const originalTarget = await page.locator(`[name="fields[${data.targetFieldHandle}]"]`).first().inputValue();
    await page.locator(`[name="fields[${data.targetFieldHandle}]"]`).first().fill(`Changed before run controls (${label} ${suffix})`);
    await page.keyboard.press('ControlOrMeta+s');
    await expect(page.getByText(/(Entry|Changes) saved/).first()).toBeVisible();
    await page.goto(data.editorPath);
    await page.waitForLoadState('networkidle');

    const root = fieldRuntime(page);
    const main = root.locator('[data-autofill-generate]');
    const refresh = root.locator('[data-autofill-regenerate]');
    const dismiss = root.locator('[data-autofill-cancel]');
    const live = root.locator('[data-autofill-live]');
    const line = root.locator('[data-autofill-run-status]');
    const note = root.locator('[data-autofill-run-note]');
    const modal = page.locator('[data-autofill-review-modal]:not([hidden])');
    const closeReview = async () => {
      await expect(modal).toHaveJSProperty('open', true, { timeout: 30000 });
      const reloaded = page.waitForEvent('framenavigated', { predicate: frame => frame === page.mainFrame() });
      await modal.locator('[data-autofill-close]').click();
      await reloaded;
      await page.waitForLoadState('networkidle');
    };

    // Idle: the instructions box has a real label, the button carries the action, no run controls yet.
    await expect(root.getByRole('textbox', { name: 'Additional instructions' })).toBeVisible();
    await expect(main).toHaveAccessibleName(`Autofill for ${fieldName}`);
    await expect(main).toHaveAttribute('data-autofill-look', 'start');
    await expect(main).toHaveClass(/\bsubmit\b/);
    await expect(refresh).toBeHidden();
    await expect(dismiss).toBeHidden();
    await expect(live).toHaveAttribute('role', 'status');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).not.toHaveAttribute('hidden');
    await expect(line).toBeHidden();
    await axeField(page, `idle-${label}`);
    await evidence(page, 'idle', label);

    // Queued: started from the keyboard; the busy button keeps focus and ignores further presses.
    hold = true;
    await main.focus();
    const started = page.waitForResponse(response => /workflow-run(?:\/|%2F)start/.test(response.url()));
    await page.keyboard.press('Enter');
    await started;
    await expect(main).toHaveText(/Queued…/);
    await expect(main).toHaveAttribute('data-autofill-look', 'busy');
    await expect(main).toHaveAttribute('aria-disabled', 'true');
    await expect(main).not.toHaveAttribute('disabled');
    await expect(main).toBeFocused();
    await expect(main).toHaveAccessibleName(`Queued, waiting to generate results for ${fieldName}`);
    await expect(live).toHaveText('Waiting for the Craft queue');
    await expect(dismiss).toBeVisible();
    await expect(dismiss).toHaveAccessibleName('Dismiss run');
    await expect(dismiss).toHaveAttribute('title', 'Dismiss run');
    await expect(refresh).toBeHidden();
    let extraStarts = 0;
    const countStarts = (request: import('@playwright/test').Request) => { if (/workflow-run(?:\/|%2F)start/.test(request.url())) extraStarts++; };
    page.on('request', countStarts);
    await page.keyboard.press('Enter');
    await main.click({ force: true });
    await page.waitForTimeout(300);
    expect(extraStarts).toBe(0);
    page.off('request', countStarts);
    await expect(main).toBeFocused();
    await evidence(page, 'queued', label);

    // A refused status check offers "Check status" on the same button, enabled, with the error on the extra line.
    refuseStatus = true;
    await expect(main).toHaveText(/Check status/, { timeout: 10000 });
    await expect(main).not.toHaveAttribute('aria-disabled', 'true');
    await expect(main).toHaveAccessibleName(`Check status for ${fieldName}`);
    await expect(main).toBeFocused();
    await expect(line).toHaveText('Craft could not check this run right now.');
    await expect(line).toHaveClass(/is-error/);
    await expect(live).toHaveText('Craft could not check this run right now.');
    refuseStatus = false;
    await page.keyboard.press('Enter');
    await expect(main).toHaveText(/Queued…/);
    await expect(line).toBeHidden();

    // Running: shown as the run payload reports it.
    mutate = run => ({ ...run, status: run.status === 'queued' ? 'running' : run.status });
    await expect(main).toHaveText(/Generating…/, { timeout: 10000 });
    await expect(main).toHaveAccessibleName(`Generating results for ${fieldName}`);
    await expect(live).toHaveText('Generating results');
    await evidence(page, 'running', label);
    mutate = null;

    // Ready: the review opens by itself; afterwards the button turns blue with a count and the refresh segment.
    await releaseQueue();
    await closeReview();
    await expect(main).toHaveText(/Review results/);
    await expect(main).toHaveAttribute('data-autofill-look', 'review');
    await expect(main).not.toHaveClass(/\bsubmit\b/);
    await expect(root.locator('[data-autofill-badge]')).toHaveText('1');
    await expect(main).toHaveAccessibleName(`Review results, 1 pending, for ${fieldName}`);
    await expect(refresh).toBeVisible();
    await expect(refresh).toHaveAccessibleName('Regenerate results');
    await expect(dismiss).toBeVisible();
    await axeField(page, `ready-${label}`);
    await evidence(page, 'ready', label);

    // Keyboard order runs main → refresh → X, each with a visible focus ring.
    await main.focus();
    for (const control of [main, refresh, dismiss]) {
      if (control !== main) await page.keyboard.press('Tab');
      await expect(control).toBeFocused();
      const ring = await control.evaluate(node => getComputedStyle(node).boxShadow);
      expect(ring, 'focus ring').not.toBe('none');
    }

    // Refresh from the keyboard: it disappears while the run waits, so focus moves to the main button.
    hold = true;
    await refresh.focus();
    await page.keyboard.press('Enter');
    await expect(main).toHaveText(/Queued…/);
    await expect(refresh).toBeHidden();
    await expect(main).toBeFocused();
    await releaseQueue();
    await expect(live).toHaveText('1 field ready to review', { timeout: 30000 });
    await closeReview();
    await expect(main).toHaveText(/Review results/);

    // Background-saved: an automatic output is saved while this editor has unsaved changes. Regenerate through the
    // API and reload, so the run finishes by polling (no automatic review) with the payload marking one output automatic.
    hold = true;
    const config = JSON.parse((await root.getAttribute('data-autofill-config')) ?? '{}');
    await page.evaluate(async ({ workflowHandle, elementId, siteId }) => {
      const craft = (window as any).Craft;
      const current = await craft.sendActionRequest('POST', 'autofill/workflow-run/current', { data: { workflowHandle, elementId, siteId } });
      const response = await craft.sendActionRequest('POST', 'autofill/workflow-run/regenerate', { data: { runId: current.data.run.id } });
      if (!response.data.success) throw new Error(response.data.error);
    }, { workflowHandle, elementId: Number(config.elementId), siteId: Number(config.siteId) });
    await page.goto(data.editorPath);
    await page.waitForLoadState('networkidle');
    await expect(main).toHaveText(/Queued…/);
    const saveDraft = (url: URL) => /elements(?:\/|%2F)save-draft/.test(url.toString());
    await page.route(saveDraft, route => route.abort());
    await page.locator(`[name="fields[${data.targetFieldHandle}]"]`).first().fill(`Unsaved edit during run (${label})`);
    mutate = run => run.status === 'ready' ? {
      ...run,
      suggestions: [
        ...(run.suggestions || []),
        { ...(run.suggestions?.[0] || {}), index: 99, fieldName: 'Browser automatic output', state: 'applied', applicationMode: 'automatic' },
      ],
    } : run;
    await releaseQueue();
    await expect(line).toContainText('1 field(s) saved in the background. This editor has unsaved changes; reload when ready', { timeout: 30000 });
    await expect(line).not.toHaveClass(/is-error/);
    await expect(live).toContainText('saved in the background');
    await expect(main).toHaveText(/Review results/);
    await expect(modal).toHaveCount(0);
    await evidence(page, 'background-saved', label);
    mutate = null;
    await page.unroute(saveDraft);

    // Dismiss from the keyboard: X disappears, focus returns to the main button, and the change is announced.
    await page.goto(data.editorPath);
    await page.waitForLoadState('networkidle');
    await expect(main).toHaveText(/Review results/);
    await dismiss.focus();
    await page.keyboard.press('Enter');
    await expect(main).toHaveText(/^\s*Autofill\s*$/);
    await expect(dismiss).toBeHidden();
    await expect(main).toBeFocused();
    await expect(live).toHaveText('Run dismissed. Applied values were kept.');

    // Failed: "Try again" with one short error line and the full error behind Details.
    await root.locator('[data-autofill-user-prompt]').fill('AUTOFILL_FAILED_RUN_FIXTURE');
    await main.click();
    await releaseQueue();
    await expect(main).toHaveText(/Try again/, { timeout: 30000 });
    await expect(main).toHaveAttribute('data-autofill-look', 'retry');
    await expect(main).toHaveClass(/\bsubmit\b/);
    await expect(main).toHaveAccessibleName(`Try again for ${fieldName}`);
    await expect(dismiss).toBeVisible();
    await expect(refresh).toBeHidden();
    await expect(line).toHaveClass(/is-error/);
    await expect(line).toContainText(failedSentence);
    const details = line.locator('details');
    await expect(details.locator('summary')).toHaveText('Details');
    await expect(live).toContainText(`Autofill failed. ${failedSentence}`);
    await evidence(page, 'failed', label);
    await details.locator('summary').click();
    await expect(details.locator('p')).toContainText('instead of stretching the field');
    await expectRowFits(page);
    await dismiss.click();
    await expect(main).toHaveText(/^\s*Autofill\s*$/);
    await root.locator('[data-autofill-user-prompt]').fill('');

    // Completed with applied fields: back to the action label with a green check and the count on the row.
    mutate = run => ['ready', 'completed'].includes(run.status)
      ? { ...run, status: 'completed', canCancel: false, canRegenerate: false, suggestions: (run.suggestions || []).map((item: any) => ({ ...item, state: 'applied', applicationMode: 'manual' })).concat([{ ...(run.suggestions?.[0] || {}), index: 98, state: 'applied', applicationMode: 'manual' }]) }
      : run;
    await main.click();
    await releaseQueue();
    await expect(note).toBeVisible({ timeout: 30000 });
    await expect(note).toHaveText('2 fields applied');
    await expect(note).toHaveClass(/is-success/);
    await expect(main).toHaveText(/^\s*Autofill\s*$/);
    await expect(dismiss).toBeHidden();
    await expect(live).toHaveText('2 fields applied');
    await expect(line).toBeHidden();
    await evidence(page, 'completed', label);
    mutate = null;

    // Completed with nothing to change (real fixture run): the existing completion text sits beside the button.
    await main.click();
    await releaseQueue();
    await closeReview();
    await main.click();
    await expect(modal).toHaveJSProperty('open', true);
    // Accepting the last suggestion reloads the editor. Wait for the new document before starting another run.
    const accepted = page.waitForEvent('framenavigated', { predicate: frame => frame === page.mainFrame() });
    await modal.locator('[data-autofill-accept]').click();
    await accepted;
    await page.waitForLoadState('networkidle');
    await main.click();
    await releaseQueue();
    await expect(note).toHaveText('Suggestions already match the saved fields.', { timeout: 30000 });
    await expect(note).not.toHaveClass(/is-success/);
    await expectRowFits(page);

    // Reflow: no horizontal scrolling from the field at a 320px-wide viewport.
    if (label === 'phone') {
      await page.setViewportSize({ width: 320, height: 700 });
      await expectRowFits(page);
      const field = await fieldWrapper(page).boundingBox();
      expect(field!.x + field!.width).toBeLessThanOrEqual(320);
      const scroll = await fieldWrapper(page).evaluate(node => node.scrollWidth - node.clientWidth);
      expect(scroll).toBeLessThanOrEqual(1);
    }

    // Leave the shared fixture entry as it was for the other browser tests: no open runs, original summary value.
    await page.setViewportSize({ width, height });
    await page.evaluate(async ({ workflowHandle, elementId, siteId }) => {
      const craft = (window as any).Craft;
      for (let attempt = 0; attempt < 10; attempt++) {
        const current = await craft.sendActionRequest('POST', 'autofill/workflow-run/current', { data: { workflowHandle, elementId, siteId } });
        if (!current.data.run) return;
        await craft.sendActionRequest('POST', 'autofill/workflow-run/cancel', { data: { runId: current.data.run.id } });
      }
    }, { workflowHandle, elementId: Number(config.elementId), siteId: Number(config.siteId) });
    await page.goto(data.editorPath);
    await page.waitForLoadState('networkidle');
    await page.locator(`[name="fields[${data.targetFieldHandle}]"]`).first().fill(originalTarget);
    await page.keyboard.press('ControlOrMeta+s');
    await expect(page.getByText(/(Entry|Changes) saved/).first()).toBeVisible();
  });
}

test('the busy spinner stops for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await login(page);
  await page.goto(fixture().editorPath);
  // Let the initial current-run request set the button state before forcing the busy look.
  await page.waitForLoadState('networkidle');
  const main = fieldRuntime(page).locator('[data-autofill-generate]');
  await main.evaluate(node => { node.dataset.autofillLook = 'busy'; });
  const spinner = main.locator('[data-autofill-icon="busy"]');
  await expect(spinner).toBeVisible();
  expect(await spinner.evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await spinner.evaluate(node => getComputedStyle(node).animationName)).toBe('autofillSpin');
});

// canStart false leaves the main button focusable with aria-disabled. Craft only styles .disabled, so the row must
// give it a disabled look itself (dimmed, no hover change); the busy look stays at full strength for contrast.
test('an unavailable main button looks disabled', async ({ page }) => {
  await login(page);
  await page.goto(fixture().editorPath);
  await page.waitForLoadState('networkidle');
  const main = fieldRuntime(page).locator('[data-autofill-generate]');
  const look = () => main.evaluate(node => { const style = getComputedStyle(node); return { opacity: style.opacity, cursor: style.cursor, background: style.backgroundColor }; });
  const enabled = await look();
  expect(enabled.opacity).toBe('1');
  await main.evaluate(node => node.setAttribute('aria-disabled', 'true'));
  const unavailable = await look();
  expect(unavailable.opacity).toBe('0.5');
  expect(unavailable.cursor).toBe('not-allowed');
  await main.hover();
  expect((await look()).background).toBe(unavailable.background);
  if (evidenceDir) {
    await fieldWrapper(page).evaluate(node => node.scrollIntoView({ block: 'center' }));
    await page.mouse.move(0, 0);
    const box = (await fieldWrapper(page).boundingBox())!;
    await page.screenshot({ path: path.join(evidenceDir, 'after-unavailable-desktop.png'), clip: { x: Math.max(0, box.x - 16), y: Math.max(0, box.y - 12), width: box.width + 32, height: box.height + 24 }, animations: 'disabled' });
  }
  await main.evaluate(node => { node.dataset.autofillLook = 'busy'; });
  expect((await look()).opacity).toBe('1');
});

test('test mode keeps prompt preview and manual parsing with the new row', async ({ page }) => {
  await login(page);
  // The testbench pins test mode off; this testbench-only cookie turns it on for this browser session.
  const setTestMode = async (on: boolean) => {
    if (on) await page.context().addCookies([{ name: 'autofill_testbench_test_mode', value: '1', url: page.url() }]);
    else await page.context().clearCookies({ name: 'autofill_testbench_test_mode' });
  };
  await setTestMode(true);
  try {
    await page.goto(fixture().editorPath);
    const root = fieldRuntime(page);
    const main = root.locator('[data-autofill-generate]');
    // Test mode renders the same row; the label stays the workflow's action label.
    expect(JSON.parse((await root.getAttribute('data-autofill-config')) ?? '{}').testMode).toBe(true);
    const actionLabel = (await main.locator('[data-autofill-label]').textContent())?.trim();
    await expect(main).toHaveAccessibleName(`${actionLabel} for ${fieldName}`);
    const preview = root.getByLabel('Built Prompt Preview');
    await expect(preview).toBeVisible();
    await expect(root.getByLabel('Test Response Input')).toBeVisible();
    await expect(root.getByRole('button', { name: 'Parse + Start Review' })).toBeVisible();
    await main.click();
    await expect(preview).not.toHaveValue('', { timeout: 15000 });
    await expect(main).not.toHaveAttribute('aria-disabled', 'true');
    await expectRowFits(page);
  } finally {
    await setTestMode(false);
  }
});
