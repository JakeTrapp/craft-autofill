# Passes: field-run-controls

## 2026-12-12 Implement & test (Claude, turn 1)

- Started from a clean `agent/field-run-controls` at `7125293` (2.5.0). There was no earlier work on the branch.
- DDEV isn't installed on the devbox, so I built an isolated testbench in `/tmp/af-frc`: a `mysql:8.4` container and the `jtdevelop-devbox-php:local` image serving the materialized testbench on port 4611. Same pattern as the editor-experience task.
- Baseline on the unchanged code: PHPUnit 117 OK, integration 172/1552 OK, browser 20/20, PHPStan 56 errors, ECS 51 fixable.
- Took before screenshots on the unchanged code (idle, queued, ready and failed at 240px, desktop and phone) and committed them first. They reproduce issue #3: Regenerate and Dismiss run spill past a 240px field.
- Built the new in-entry control row in `input.twig` and `runtime.js.twig`. The sidebar launcher's markup and look are unchanged; shared code paths branch on the row.
- Testbench changes: the fixture provider fails a run on `AUTOFILL_FAILED_RUN_FIXTURE`, and an `autofill_testbench_test_mode=1` cookie turns on test mode for one browser session (the module otherwise pins it off).
- Added `@axe-core/playwright` and `tests/browser/field-run-controls.spec.ts`: every state at both viewports, 240/640 widths and 320px reflow, keyboard and focus, live-region text, axe on the field, reduced motion, test mode. Loosened three exact "Review results" text checks in `workflow.spec.ts`, since the button now holds a count badge.
- Brief status:
  - Layout, one state button, refresh segment, X, no overflow at 240/640/390/320. ✔ Browser-tested.
  - Extra line only for errors, the background-save warning and permission notes, with Details for long errors. ✔
  - Accessibility bullets. ✔ axe plus a keyboard and live-region check. No screen reader was run.
  - Test mode and the Built Prompt Preview label. ✔
  - CHANGELOG "Unreleased" entry. ✔ No version bump.
- Final checks on the committed code: integration 172/1552 OK (one unexplained failure in 6 runs, see the review note), browser 25/25, PHPUnit 117 OK, PHPStan and ECS unchanged.

## 2026-12-12 Present (Codex, turn 3)

- Prepared the concise handoff and six visually inspected comparison screenshots; recaptured phone/desktop after views from the private HTTPS branch preview.
- Shared JTDevelop preview reached Craft's pending-update screen. Kept its database unchanged and served the existing fixture-only testbench at the task URL instead; loaded template/runtime hashes match this branch. Exercised generation, auto-open review, narrow/phone layout, Tab order, X dismissal focus and live-region text through that URL.
- PHPUnit: 117/142506, one existing deprecation. Integration: first fresh run failed `testPublishingByPostDateFiresGoesLiveOnce` (172/1539); a fresh retry passed 172/1552. Browser: stopped the stale-fixture attempt, then passed all 25 tests on a fresh fixture. PHPStan/ECS remain at documented main baselines (56 / 51); no PHP source changes under src.
- No source edits during presentation. Preview and disposable database remain running; cleanup is in the review note.

## 2026-12-12 Present (Claude, turn 4)

- Removed the previous pass's unregistered fallback preview (tmux session and container `preview-autofill--field-run-controls`), which blocked the hub's own preview with a duplicate tmux session. Started the standard hub preview: `bin/preview start autofill/field-run-controls` → :9605.
- The preview loads Craft's "Complete the Update" page. The shared dev database is behind the JTDevelop checkout (Craft 5.12.5→5.12.6, CKEditor, Autofill schema 2.3.1→2.3.2), and main has the same gap. Running `php craft up` on the shared database was refused by the permission check, so it's left for Jake. The dev site also has no Autofill field yet.
- Changed behavior: `field-run-controls.spec.ts` 5/5 passed on a fresh testbench fixture. Full browser suite: 24/25, with one MySQL deadlock in the unrelated bulk asset test, which passed when rerun alone.
- Reopened all six presentation screenshots. No source edits.

## 2026-12-13 Implement & test (Claude, turn 5)

- Followed up the 2026-12-12 review feedback. `bin/preview start autofill/field-run-controls` now loads `/admin/login` (sign-in page, no pending update) and serves this branch's templates. The dev site still has no Autofill field, so the review note gives the steps to add one. I didn't change the shared dev site.
- With `canStart` false, the `aria-disabled` main button looked clickable: Craft only styles `.disabled`, and its submit hover still fired. Added a dimmed, not-allowed look with no hover change, kept the busy look at full strength, and added a browser test and the screenshot `after-unavailable-desktop.png`.
- The testbench database must be recreated (`create-test-database.php`) before a full browser run. Reused data left `ready` runs that redirect `/admin/autofill` to the inbox.
- Final checks: integration 172/1552 OK, browser 26/26 on a fresh database, PHPUnit 117 OK, PHPStan 56 and ECS 51 (same as main).
- The hub's preview gc stopped the preview once mid-pass (the task isn't parked), and I restarted it.

## 2026-12-13 Present (Codex, current cycle turn 3)

- No source edits. Rewrote the short handoff, retained earlier test evidence and the WCAG checklist, and opened all six selected comparison images. The existing committed images are fixture-testbench captures, not standard-preview captures.
- Refreshed the standard hub preview at :9605. Playwright verified Craft sign-in at 390px and 1280px, with no pending update. Docker mount inspection and template SHA-256 confirm this worktree is loaded.
- The actual changed entry flow remains unverified in that preview: the shared dev site has no Autofill field, and its existing Craft login was not supplied. Documented setup steps and the workflow link; reported the missing preview evidence as a blocker rather than claiming a login check proves the controls work.
- Focused browser suite: 6/6 passed (1.7m), including every run state, keyboard focus, live-region text, axe idle/ready, reduced motion, unavailable-button appearance and test mode. PHPUnit: 117 tests / 142506 assertions, one existing deprecation. PHPStan: 56 errors; ECS: 51 fixable errors, matching the documented main baselines.
- Fresh-database integration rerun: 172 tests / 1552 assertions passed (1m32s), live group skipped.
- Kept the standard preview running. No merge, push or deploy.

## 2026-12-13 Present (Claude, current cycle turn 4)

- No source edits. Restarted the standard preview (:9605, revision 7f4309a); `/admin/login` returns 200. Set the handoff path to `/admin/entries/blog`.
- Tried to add a demo Autofill field to the dev site's Blog entry type so the row shows up in the preview. The agent permission check refused the change to the shared dev database. The prepared script (`storage/af-setup/setup.php` in the preview container) and the manual steps are in the review note for Jake to approve or run.
- Changed behavior rechecked on the fixture testbench: `field-run-controls.spec.ts` 6/6 passed (1.6m). Reopened the four phone/desktop before/after screenshots.
