# Field run controls: state button, refresh and X (issue #3)

## Summary
Autofill's in-entry field now shows one state button with an attached refresh icon and an X, all kept on one row inside narrow fields (issue #3).

## Changed
- "Review results", "Regenerate" and "Dismiss run" are now one blue Review results button with a count, an attached refresh icon and an X. The row never spills into the sidebar.
- "Additional instructions" now has a visible label, and long errors expand through Details.
- Busy buttons keep keyboard focus, and every state change is read out through one live status line.

## Risks
- **Preview blocked:** the hub preview (`https://devbox.tail9f2cf6.ts.net:9605/`, standard recipe on the shared JTDevelop dev database) shows Craft's "Complete the Update" screen. The dev database is still on Craft 5.12.5 / CKEditor 5.11.0 / Autofill schema 2.3.1, but the JTDevelop checkout needs 5.12.6 / 5.11.2 / 2.3.2. Main needs the same update; this branch only changes two templates. I was not permitted to run `php craft up` on the shared database. To clear it: `docker exec preview-autofill--field-run-controls php craft up --interactive=0`.
- The JTDevelop dev site has no Autofill field on any entry type, so the field can only be seen there after one is added. The isolated testbench (fixture provider) is where the changed flow was exercised.
- Announcements were checked by inspecting the live region; no screen reader was run. The whole-page axe scan flags Craft's own controls outside this field.

## Verify
- [ ] Compare `after-ready-240.png` with `before-ready-240.png` → at a 240px field, the label truncates ("Review re…") while the badge, refresh and X stay visible. Before, "Regenerate" and "Dismiss run" were cut off.
- [ ] Phone (390px) after screenshot → Additional instructions label, blue Review results with a 1 badge, refresh and X all sit on one row.
- [ ] Once the dev site is updated: add an Autofill field to an entry type, open an entry, choose Autofill, then close the review → you see blue Review results, refresh and X; press X → the run is dismissed and focus returns to the Autofill button.

## Preview
Hub preview: [/admin/autofill](https://devbox.tail9f2cf6.ts.net:9605/admin/autofill) (port 9605, running this branch's worktree). It is currently blocked by the dev site's pending update (see Risks). Stop it with `bin/preview stop autofill/field-run-controls`.

The fallback fixture preview from the previous pass (port 9604, not registered with the hub) clashed with the hub's tmux session name, so I removed it. The isolated testbench (`af-frc-web` on 127.0.0.1:4611, `af-frc-db`) is still running for tests. Clean it up with `docker rm -f af-frc-web af-frc-db && docker network rm af-frc-net`.

| View | Before | After |
| --- | --- | --- |
| Phone, 390px | [Before](field-run-controls/before-ready-phone.png) | [After](field-run-controls/after-ready-phone.png) |
| Desktop, 1280px | [Before](field-run-controls/before-ready-desktop.png) | [After](field-run-controls/after-ready-desktop.png) |
| Field, 240px | [Before](field-run-controls/before-ready-240.png) | [After](field-run-controls/after-ready-240.png) |

All six images were opened and checked in this pass. Every state (idle, queued, running, ready, failed, completed, background-saved) at 240px, 640px, phone and desktop is committed in `field-run-controls/`.

## Tests
Presentation pass 2 (Claude), 2026-12-12. No source changes and no real AI providers called.

- `bash /tmp/af-frc/prepare.sh && bash /tmp/af-frc/start.sh && AUTOFILL_BROWSER_FIXTURE=/tmp/af-frc/fixture.json npx playwright test --config=/tmp/af-frc/playwright.config.ts tests/browser/field-run-controls.spec.ts`: 5/5 passed in 1.5m. Covers every row state on desktop and phone, the 240/640/320 widths, keyboard focus, live-region text, axe on the field, reduced motion and test mode.
- Same config, full suite on a fresh fixture: 24 passed. 1 failed: `workflow.spec.ts:457` bulk asset generation, on a MySQL deadlock (1213) in the stale-run sweep, which is code this branch doesn't touch. Rerun alone on a fresh fixture: passed.
- `bin/preview start autofill/field-run-controls`: up on :9605 at 7cee027. `/admin/login` returns Craft's "Complete the Update" page (pending dev database migrations, see Risks).

Earlier pass (Codex, turn 3):
Presentation pass, 2026-12-12. No source changes; no real AI providers called. DDEV is unavailable; checks use the existing isolated Docker testbench.

- `docker run --rm --user 1000:1000 -v /home/jake-trapp/code/.worktrees/autofill--field-run-controls:/app:ro -w /app jtdevelop-devbox-php:local php vendor/bin/phpunit --do-not-cache-result`: 117 tests, 142506 assertions; one existing deprecation.
- `/tmp/af-frc/tb php bin/create-test-database.php && /tmp/af-frc/tb php vendor/bin/codecept run integration --skip-group live`: Fresh retry passed: 172 tests, 1552 assertions. Prior fresh run failed testPublishingByPostDateFiresGoesLiveOnce (172 tests, 1539 assertions); retained in history.
- `bash /tmp/af-frc/prepare.sh && bash /tmp/af-frc/start.sh && AUTOFILL_BROWSER_FIXTURE=/tmp/af-frc/fixture.json npx playwright test --config=/tmp/af-frc/playwright.config.ts`: Fresh fixture: all 25 passed in 4.2m, including states, axe, focus, reduced motion, test mode, sidebar and background saves. Earlier stale-fixture run was stopped after two failures.
- `docker run --rm --user 1000:1000 -v /home/jake-trapp/code/.worktrees/autofill--field-run-controls:/app:ro -w /app jtdevelop-devbox-php:local php vendor/bin/phpstan analyse --no-progress`: Exit 1: 56 errors, matching the documented main baseline; PHP source under src is unchanged.
- `docker run --rm --user 1000:1000 -v /home/jake-trapp/code/.worktrees/autofill--field-run-controls:/app:ro -w /app jtdevelop-devbox-php:local php vendor/bin/ecs check --no-progress-bar`: Exit 1: 51 fixable errors, matching the documented main baseline.
- `node /tmp/af-frc/present.mjs`: Passed through private HTTPS URL: fixture generation, automatic review, ready refresh/X, no row overflow at 1280/390, Tab order, X dismissal focus and live-region text. Captured current after screenshots.
- `docker exec preview-autofill--field-run-controls sha256sum /app/src/templates/fields/autofill/input.twig /app/src/templates/fields/autofill/assets/input/runtime.js.twig`: Loaded template/runtime hashes match the worktree: 7b44b6da… and 9268b6d7….

Verification history: the first browser attempt reused old fixture data and failed the expected review count and asset flow; it was stopped, then all 25 tests passed after a fresh database and fixture seed. The first fresh integration run failed `AutomationTest::testPublishingByPostDateFiresGoesLiveOnce` at line 1029 (expected one pending entry, received three); a fresh retry passed. This is consistent with the previously recorded intermittent 172-test/1539-assertion failure, but its cause is not established. PHP under `src` is identical to main. The implementation pass had five passing integration runs and one unexplained failure; the prior review also passed integration and PHPUnit with no actionable findings.

The ready button's accessible name is “Review results, N pending, for {workflow}” to preserve its visible text order for axe's label-in-name rule. Failed runs retry from the main button; refresh is attached only to ready results. Sidebar regeneration is retained and browser-tested. The instructions textarea uses three rows and remains resizable.

Preview operations: this fallback uses the existing task URL with container `preview-autofill--field-run-controls`, a same-named tmux log session, and `/tmp/af-frc/runtime`. Restart the fallback with `bash /tmp/af-frc/start-preview.sh`; retain the HTTPS proxy to `127.0.0.1:4604`. The standard hub recipe uses the shared JTDevelop site and would return to its pending-update screen. Cleanup after review: `tailscale serve --https=9604 off`, stop the named tmux session, then `docker rm -f preview-autofill--field-run-controls af-frc-web af-frc-db` and `docker network rm af-frc-net`. No cleanup has been run.

### WCAG 2.2 AA checklist (how each item was checked)

| Requirement | Result | How |
|---|---|---|
| Textarea has an accessible name | Pass | Visible `<label for>` "Additional instructions"; test finds it with `getByRole('textbox', { name: 'Additional instructions' })` |
| Busy button keeps focus | Pass | Keyboard-only: Enter starts the run, button becomes `aria-disabled="true"` (no `disabled`), stays focused; Enter and click while busy send no extra start request |
| Focus moves when refresh/X disappear | Pass | Keyboard-only: Enter on refresh → queued, refresh hidden, main focused; Enter on X → idle, X hidden, main focused |
| State changes announced | Pass | One persistent `role="status" aria-live="polite"` element (never `hidden`); inspected text per state: "Waiting for the Craft queue", "Generating results", "1 field ready to review", "2 fields applied", "Autofill failed. …", "Run dismissed. Applied values were kept.", background-saved text, Check status error. The initial state on page load isn't announced. No screen reader was run; this is a live-region inspection. |
| Accessible names | Pass | `toHaveAccessibleName`: "Autofill for Editorial assist", "Queued, waiting to generate results for …", "Generating results for …", "Review results, 1 pending, for …", "Try again for …", "Check status for …"; refresh "Regenerate results"; X "Dismiss run" (title too). Icons and badge are `aria-hidden` |
| Visible focus ring | Pass | Craft's own `:focus-visible` box-shadow ring is kept; the test checks it's present on main, refresh and X; the focused button is raised so its neighbour doesn't cover the ring |
| Contrast | Pass | axe `color-contrast` passes in the idle and ready states. Computed: white on blue-600 5.17:1, white on red-600 4.83:1, busy text 6.4:1, busy border (gray-400) about 3.6:1, X icon 5.88:1, error text 5.07:1, success note 5.47:1, badge 8.72:1 |
| Targets ≥ 24×24 | Pass | All row buttons are 32×32 or larger; checked by the test in every state |
| Reduced motion | Pass | Spinner animation is `none` under `prefers-reduced-motion: reduce` (emulated in the test) |
| Not colour alone | Pass | Every state changes the label text and icon, not just the colour |
| Reflow at 320px, no overflow at 240/640/390 | Pass | Every state checks that the row doesn't overflow or wrap and that each control sits inside the field, at 240px and 640px fields and at 1280 and 390 viewports; plus a 320px viewport |
| axe WCAG 2.2 AA (`wcag2a/2aa/21a/21aa/22aa`) | Pass for the field | `@axe-core/playwright` scoped to the field: 0 violations, idle and ready, desktop and phone. The whole-page scan reports only Craft's own controls (post/expiry date inputs, the trial banner link, a code-editor input); the test asserts none of them touch the Autofill field |
