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
