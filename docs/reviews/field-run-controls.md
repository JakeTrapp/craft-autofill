# Field run controls: state button, refresh and X (issue #3)

## Summary
Autofill's in-entry field now has one compact control row: a state button, a refresh icon attached to it and an X. The row stays inside narrow fields instead of spilling into the sidebar (issue #3), and meets WCAG 2.2 AA.

## Changed
- "Review results", "Regenerate" and "Dismiss run" are now one blue Review results button with a count badge, an attached refresh icon and an X. The label shortens with "…" before any icon is pushed out.
- The main button carries every state: Autofill → Queued… → Generating… → Review results (N) → "N fields applied" beside it, or Try again after a failure. The only extra line is for errors (long ones behind Details), the background-save warning and permission notes.
- "Additional instructions" has a visible label, and so does Built Prompt Preview in test mode.
- Busy buttons keep keyboard focus. Every state change is read out through one live status line.
- New this pass: when the user can't start a run (`canStart` false), the main button now looks disabled (dimmed, not-allowed cursor, no hover change). Craft only styles the `.disabled` class, so before this the `aria-disabled` button looked clickable. See `after-unavailable-desktop.png`.
- Only `input.twig` and `runtime.js.twig` change under `src`. The sidebar launcher looks and works as before.

## Risks
- The JTDevelop dev site has no Autofill field on any entry type yet. To see the row there, you have to add one (steps under Preview).
- Clicking Autofill on the dev site runs that site's configured AI model, which may be a real provider. The idle row, the label and the disabled look can be checked without clicking. Every run state was exercised on the isolated testbench, which uses the fixture provider.
- Announcements were checked by inspecting the live region. No screen reader was run.
- The whole-page axe scan flags some of Craft's own controls outside this field (date inputs, the trial banner link, a code editor input). The field itself has 0 violations.

## Verify
- [ ] Compare `after-ready-240.png` with `before-ready-240.png` → at a 240px field the label truncates ("Review re…") while the badge, refresh and X stay visible. Before, "Regenerate" and "Dismiss run" were cut off.
- [ ] Open `after-ready-phone.png` (390px) → the Additional instructions label is shown, and blue Review results with a 1 badge, the refresh icon and the X all sit on one row.
- [ ] Open `after-unavailable-desktop.png` → the Autofill button is dimmed when the user can't start a run.
- [ ] In the preview, after adding the field (steps below): open a Blog entry → under the field you see an "Additional instructions" label and box, then the Autofill button. Press Tab to reach the button; Craft's focus ring shows.

## Preview
Hub preview: [/admin](https://devbox.tail9f2cf6.ts.net:9605/admin) (port 9605, standard `bin/preview start autofill/field-run-controls`, this branch's plugin on the shared JTDevelop dev database). `/admin/login` loads Craft's sign-in page; the "Complete the Update" screen is gone. The hub's `preview gc` stops previews for tasks that aren't parked, so if the link is down, run `bin/preview start autofill/field-run-controls` again.

Adding a field to the dev site so you can see the row:
1. Autofill → Workflows. If no workflow exists for the Blog entry type, choose New workflow, pick the Blog entry type, add one output field with a short instruction, and save.
2. Settings → Fields → New field. Type: Autofill. Choose that workflow and save.
3. Settings → Entry types → Blog. Add the new field to the field layout and save.
4. Open any Blog entry. The field shows the new row.

These steps change the shared dev site's project config (`~/code/jtdevelop/.devbox/project`, which git ignores) and its database. I haven't made them.

| View | Before | After |
| --- | --- | --- |
| Phone, 390px | [Before](field-run-controls/before-ready-phone.png) | [After](field-run-controls/after-ready-phone.png) |
| Desktop, 1280px | [Before](field-run-controls/before-ready-desktop.png) | [After](field-run-controls/after-ready-desktop.png) |
| Field, 240px | [Before](field-run-controls/before-ready-240.png) | [After](field-run-controls/after-ready-240.png) |

Every state (idle, queued, running, ready, failed, completed, background-saved) at a 240px field, a 640px field, phone and desktop is committed in `field-run-controls/`. This pass regenerated the phone and desktop shots on the testbench.

## Tests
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
