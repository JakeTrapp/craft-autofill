# Field run controls: state button, refresh and X (issue #3)

## Summary
Autofill keeps Review results, refresh and dismiss together inside narrow entry fields.

## Changed
- One button shows the run state; ready results have a count badge and attached refresh icon.
- The X stays clickable at narrow widths, and the instructions box has a visible label.
- Keyboard focus stays on the controls as runs start or are dismissed.

## Risks
The standard preview loads sign-in, but its entry control row remains unverified: the dev site needs an Autofill field and the existing Craft login. Screenshots below show the isolated fixture testbench, not that preview.

## Verify
- [ ] Compare the phone and desktop screenshots below → Review results, refresh and X share one compact row.
- [ ] Compare the 240px screenshots → refresh and X stay inside the field while the label shortens.
- [ ] After adding the dev-site field below, open its Blog entry and Tab to Autofill → the instructions label and focus ring are visible. Do not generate against a real provider for this check.

## Preview
[Open Autofill workflows](https://devbox.tail9f2cf6.ts.net:9605/admin/autofill/workflows), then sign in with the existing JTDevelop Craft login. This is the standard private preview of `agent/field-run-controls`; its login page was browser-checked at 390px and 1280px. The entry-field flow has **not** been checked through this URL.

To show the field on the dev site:
1. Autofill → Workflows: create or choose a Blog workflow with an output field.
2. Settings → Fields → New field: choose Autofill and that workflow.
3. Settings → Entry types → Blog: add the field to the layout and save.
4. Open a Blog entry to inspect the row without generating.

These setup steps were not performed. No entry deep link is available yet. The fixture-only browser suite exercises the controls without calling real AI providers.

| View | Before | After |
| --- | --- | --- |
| Phone, 390px | [Before](field-run-controls/before-ready-phone.png) | [After](field-run-controls/after-ready-phone.png) |
| Desktop, 1280px | [Before](field-run-controls/before-ready-desktop.png) | [After](field-run-controls/after-ready-desktop.png) |
| Field, 240px | [Before](field-run-controls/before-ready-240.png) | [After](field-run-controls/after-ready-240.png) |

All six images were opened and visually inspected this pass. They compare the same Editorial assist field on fixture entries; surrounding fixture content differs. All seven run states at 240px and 640px are also committed in this directory. The after images are testbench captures and still need counterparts from the standard private preview.

Keep the preview running for review. Refresh with `~/code/hub/bin/preview start autofill/field-run-controls`; cleanup with `~/code/hub/bin/preview stop autofill/field-run-controls`. The existing disposable fixture server remains on localhost:4611; it does not replace the standard preview.

## Tests
Presentation pass, 2026-12-13 (Codex): source unchanged. `git diff --check main...HEAD` passed. Standard `bin/preview start autofill/field-run-controls` succeeded; `node /tmp/af-frc/check-preview.mjs` loaded the real Craft sign-in page (HTTP 200) at 390px and 1280px without the pending-update screen. Container mount inspection and SHA-256 verified the loaded input template matches this worktree. This establishes preview startup and code identity, not the changed entry flow. No existing dev-site login was available in the supplied setup.

- `docker run --rm --user 1000:1000 --tmpfs /tmp -v "$PWD:/app:ro" -w /app jtdevelop-devbox-php:local php vendor/bin/phpunit --do-not-cache-result`: 117 tests, 142506 assertions; one existing deprecation.
- Same Docker wrapper, `php vendor/bin/phpstan analyse --no-progress --memory-limit=1G`: exit 1, 56 errors (same documented main baseline).
- Same Docker wrapper, `php vendor/bin/ecs check --no-progress-bar`: exit 1, 51 fixable errors (same documented main baseline).
- `AUTOFILL_BROWSER_FIXTURE=/tmp/af-frc/fixture.json npx playwright test --config=/tmp/af-frc/playwright.config.ts tests/browser/field-run-controls.spec.ts`: 6/6 passed (1.7m), including every state, keyboard focus, live regions, idle/ready axe, disabled appearance, reduced motion and test mode. Executed against the fixture provider at localhost:4611, not the standard preview.
- `/tmp/af-frc/tb php bin/create-test-database.php && /tmp/af-frc/tb php vendor/bin/codecept run integration --skip-group live`: 172 tests / 1552 assertions passed on a fresh disposable database (1m32s).
- Six selected screenshots opened and inspected; existing files reused unchanged. Standard-preview after captures remain missing.

Implement pass, 2026-12-13 (Claude). DDEV isn't installed on the devbox, so the checks ran on an isolated Docker testbench (`af-frc-db` MySQL 8.4 and `af-frc-web` on 127.0.0.1:4611) with the fixture provider. No real AI providers were called.

- `/tmp/af-frc/tb php bin/create-test-database.php && /tmp/af-frc/tb php vendor/bin/codecept run integration --skip-group live`: OK, 172 tests, 1552 assertions.
- Same fresh database, then `bash /tmp/af-frc/prepare.sh && bash /tmp/af-frc/start.sh && AUTOFILL_BROWSER_FIXTURE=/tmp/af-frc/fixture.json npx playwright test --config=/tmp/af-frc/playwright.config.ts`: 26/26 passed (4.3m). This includes `field-run-controls.spec.ts`: every state at desktop and phone, 240/640/320 widths, keyboard focus, live-region text, axe on the field, reduced motion, the new disabled-look test and test mode. It also covers the sidebar regenerate test.
- `field-run-controls.spec.ts` alone with `AUTOFILL_EVIDENCE_DIR` set: 6/6 passed. Regenerated the screenshots.
- `php vendor/bin/phpunit --do-not-cache-result`: OK, 117 tests, 142506 assertions, plus one deprecation that main also has.
- `php vendor/bin/phpstan analyse --no-progress`: 56 errors. `php vendor/bin/ecs check --no-progress-bar`: 51 fixable. Main has the same counts, and no PHP under `src` changes.
- `bin/preview start autofill/field-run-controls` → `/admin/login` returns 200 "Sign In - JT Development". The plugin template's sha256 in the container matches the worktree.

Notes on flakes:
- **Bulk asset deadlock:** `workflow.spec.ts` "bulk asset generation" sometimes hits a MySQL 1213 deadlock in the stale-run sweep. This branch doesn't touch that code. It passed in the final run.
- **Stale runs:** reusing the testbench database without `create-test-database.php` piles up old `ready` runs. `/admin/autofill` then redirects to the inbox, and "sidebar stays expanded" fails. That happened once this pass; it passed on the fresh database.
- **Integration flake:** `AutomationTest::testPublishingByPostDateFiresGoesLiveOnce` failed once in earlier passes. Its cause isn't known. It passed here.

### WCAG 2.2 AA checklist (how each item was checked)

| Requirement | Result | How |
|---|---|---|
| Textarea has an accessible name | Pass | A visible `<label for>` reads "Additional instructions". The test finds the box with `getByRole('textbox', { name: 'Additional instructions' })` |
| Busy button keeps focus | Pass | Keyboard-only: Enter starts the run; the button gets `aria-disabled="true"` (not `disabled`) and stays focused. Enter or a click while busy sends no extra start request |
| Unavailable button looks disabled | Pass | With `aria-disabled` outside the busy look: opacity 0.5, not-allowed cursor, and the background doesn't change on hover. The busy look keeps full opacity (browser test) |
| Focus moves when refresh/X disappear | Pass | Keyboard-only: Enter on refresh → queued, refresh hidden, focus on the main button. Enter on X → idle, X hidden, focus on the main button |
| State changes announced | Pass | One persistent `role="status" aria-live="polite"` element (never `hidden`). Its text was inspected in each state: "Waiting for the Craft queue", "Generating results", "1 field ready to review", "2 fields applied", the error, dismissal, background-save and Check status. Live-region inspection only; no screen reader |
| Accessible names | Pass | Checked with `toHaveAccessibleName`: "Autofill for …", "Generating results for …", "Review results, 1 pending, for …", "Try again for …", "Check status for …". Refresh is "Regenerate results" and X is "Dismiss run". Icons and the badge are `aria-hidden` |
| Visible focus ring | Pass | Craft's `:focus-visible` ring stays on the main button, refresh and X; the test checks for it |
| Contrast | Pass | axe `color-contrast` passes idle and ready. Busy text 6.4:1, busy border about 3.6:1, X icon 5.88:1, error text 5.07:1 |
| Targets ≥ 24×24 | Pass | All row buttons are at least 32×32, checked in every state |
| Reduced motion | Pass | The spinner's animation is `none` under emulated `prefers-reduced-motion: reduce` |
| Not colour alone | Pass | Every state changes the label and the icon, not just the colour |
| Reflow at 320px | Pass | No row overflow or wrap at 240 and 640px fields, 1280 and 390 viewports, or a 320px viewport |
| axe WCAG 2.2 AA | Pass for the field | `@axe-core/playwright` scoped to the field: 0 violations, idle and ready, desktop and phone |
