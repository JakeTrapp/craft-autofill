# Field run controls: state button, refresh and X (issue #3)

## Summary
The Autofill field on entries and assets now has one compact control row that never spills into the sidebar: the main button shows the run state, Regenerate is a refresh icon attached to it, and Dismiss run is an X beside it, built to WCAG 2.2 AA.

## Changed
- One row: the button reads Autofill → Queued… → Generating… → Review results (blue, with a count) → Try again on failure; a refresh segment sits on the ready button and an X dismisses any open run. At a 240px field the label shortens with an ellipsis; refresh and X stay visible. Fixes Rob's report in issue #3.
- The instructions box has a visible "Additional instructions" label. The only extra text line is now a failed run's error (long errors behind Details), the background-saved warning, or a permission note. A completed run shows "N fields applied" with a green check beside the button.
- Screen readers hear each state change through one persistent live region; the busy button stays focusable (aria-disabled) and focus returns to the main button when refresh or X disappears. Test mode's "Built Prompt Preview" label is now tied to its box.

## Risks
- In the field, Regenerate now appears only for ready results (as in the mockup). A failed run retries with the main "Try again" button, which starts a fresh run with the current instructions, as the old main button did; the old separate Regenerate on failed runs is gone. The sidebar launcher keeps its Regenerate on failed runs.
- Accessible name for ready is "Review results, N pending, for {workflow}" rather than "Review N results for {workflow}": axe's label-in-name rule (WCAG 2.5.3) needs the visible text "Review results" plus the badge number in that order.
- The instructions box is now 3 rows tall (was 5), to match the mockup's tight spacing. It still resizes.
- `/docs/` is gitignored on main since 7593cf1, so this note and the screenshots are force-added on the task branch. Drop `docs/` when merging if it should stay out of the repository.
- The integration suite failed once (172 tests, 1539 assertions, 1 failure) in one of six runs on this branch and passed the other five, including four reruns in a row and the final run. The failing run's output was cut to its summary line, so the test name wasn't captured. This change touches no PHP that the suite exercises, so I think it's a timing flake (the suite has wall-clock queue timing checks), but that is not proven.

## Verify
- [ ] Open an entry with an Autofill field in a narrow (25%) layout column and click Autofill: the button spins "Queued…"/"Generating…", then turns blue "Review results 1" with a refresh icon and an X, all inside the field.
- [ ] Press Tab from the button: focus goes button → refresh → X with a visible ring; press Enter on X, and focus lands back on the Autofill button.
- [ ] Compare `docs/reviews/field-run-controls/before-ready-240.png` with `after-ready-240.png`.

## Preview
No Tailscale preview was started this turn. The isolated testbench used for the checks runs locally on the devbox at http://127.0.0.1:4611/admin (fixture provider, sign in with the browser fixture admin from `/tmp/af-frc/fixture.json`). Containers: `af-frc-web`, `af-frc-db`, network `af-frc-net`; remove them with `docker rm -f af-frc-web af-frc-db && docker network rm af-frc-net` when the task is done. Screenshots of every state are in `docs/reviews/field-run-controls/`: `after-<state>-240.png`, `-640.png`, `-desktop.png` (1280) and `-phone.png` (390) for idle, queued, running, ready, failed, completed and background-saved; `before-<state>-{240,desktop,phone}.png` for idle, queued, ready and failed on the base code.

## Tests
Run on 2026-12-12 against an isolated MySQL 8.4 + PHP 8.4 container testbench (DDEV isn't installed on the devbox). Fixture provider only; no real AI calls.

- `vendor/bin/phpunit` (in `jtdevelop-devbox-php:local`): 117 tests, 142506 assertions, OK, 1 existing deprecation. Same as main.
- `vendor/bin/codecept run integration --skip-group live` on a freshly created `db_test`: OK, 172 tests, 1552 assertions, in 5 of 6 runs, including the final run on the committed code. The one failing run is described under Risks. Main gave the same 172/1552 before the change.
- `npx playwright test` (all of `tests/browser`, fresh `db_test`, Craft served by `php -S` in a container on port 4611): 25 passed on the final code. That's the 20 existing tests plus 5 new ones in `tests/browser/field-run-controls.spec.ts`.
- `phpstan analyse`: 56 errors, same as main. `ecs check`: 51 fixable, same as main. No PHP source changed.
- `git diff --check`: clean.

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
