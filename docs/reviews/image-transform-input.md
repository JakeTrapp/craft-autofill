# Review: send a named image transform instead of the original

## Summary

Image file inputs in a workflow can now send one of the site's named image transforms (for example a 400px PNG or WebP) to the AI instead of the original file, the original file stays the default, and this now works and has been checked with real files in an isolated copy of the dev site.

## Changed

- **Workflow editor.** When "Include file content" is ticked on an Assets field or on the asset's own file (as context or as an output's asset context), a new **Image version** dropdown appears. It lists "Original file" plus every named image transform. Help text under it explains the size limits, which files are sent unchanged, and that ungenerated transforms are created during the run.
- **Saved transform deleted later.** The dropdown keeps showing it as "handle (missing)" instead of quietly showing "Original file". Saving then fails with: *Row 1 uses the image transform "x", which doesn't exist. Choose another transform or "Original file".*
- **Runs.** With a transform chosen, the AI receives the transform's bytes, with the transform's own filename extension and MIME type (for example `photo.webp`, `image/webp`). The 10 MiB per-file and 20 MiB combined limits apply to the transformed file. Transforms Craft has already generated are reused. Missing ones are generated during the run. This works whether or not the volume's transform filesystem has public URLs.
- **Errors.** If the transform no longer exists, or generating or reading it fails, the run fails with an error naming the asset and the transform. It never falls back to the original. Examples:
  - *The image transform "nope" chosen for asset "beach-self-portrait.jpg" no longer exists. Choose another transform or "Original file" in the workflow.*
  - *Could not create the "Thumb" image transform for asset "beach-self-portrait.jpg".* (The underlying Craft error goes to the Craft log as a warning.)
- **Files the transform can't apply to** are sent unchanged, exactly as before. That covers PDFs, text and JSON, and image formats this server's image driver can't process. SVGs and GIFs follow Craft's own `transformSvgs` / `transformGifs` settings, which default to on, so by default an SVG is rasterised by the transform. This is the same rule Craft uses when it decides whether a transformed asset URL is really transformed.
- **MCP.** `autofill_workflow_create`/`update` accept `options.assets.transform` (a handle, or `null` for the original file). `autofill_fields_list` now returns an `imageTransforms` list, and workflow descriptions return the saved `transform`. Unknown handles fail validation on save, the same as in the editor.
- **No change for existing workflows.** The `transform` key is only stored when a transform is picked. Choosing "Original file" removes it.
- README and CHANGELOG (Unreleased) have a short entry.

## Risks

- **`dist/` is a real Vite build.** Rebuilt with `npm ci && npm run build` in `src/web/assets/cp/frontend` (review fix pass, Jake allowed the install). The CSS output is unchanged; the JS bundle is the build of the current `.vue` source. The control-panel checks below were rerun on this bundle.
- **Cost of uncached transforms during a run.** A transform that hasn't been generated is generated synchronously inside `collect()`:
  - *Queue job time.* Each uncached image adds decode, resize and encode time (often under a second; several seconds for large PNG or HEIC files with Imagick) to the queue job. If another request is already generating the same transform, Craft waits up to 30 seconds for it.
  - *Request timeout.* Most runs go through the queue. Any path that collects inputs inside a web request inherits the same delay and could reach PHP's `max_execution_time` on very large images.
  - *Bulk runs.* A bulk run over many assets generates one transform per asset (up to 20 files per field per item) the first time. That costs CPU and memory on the queue worker. Later runs reuse the files.
  - *Disk.* Generated files stay in the volume's transform filesystem (for example `_handle/…`), like any transform Craft makes for templates. Autofill doesn't clean them up. Craft's own transform clearing does.
- **Private transform filesystems use a copy of Craft's steps.** Craft's `getTransformUrl()` refuses filesystems without public URLs before checking its cache. For those, `TransformFileLocator::ensureWithoutUrl()` repeats the same index, staleness, in-progress and generation steps. Generation mirrors Craft's private `generateTransform()` using only non-deprecated protected methods meant for transformer subclasses: `getSimilarTransformIndex()` (copy an identical existing transform) and `generateTransformedImage()` (render it, firing `EVENT_TRANSFORM_IMAGE`). The deprecated `procureTransformedImage()` is no longer used. If Craft changes these internals, the run fails with the clear "Could not create" error, never a fallback. Public-URL filesystems still go through Craft's own `getTransformUrl()`.
- **Third-party transformers.** Transforms that use a transformer other than Craft's built-in `ImageTransformer` (for example imgix-style URL-only services) can't be read without HTTP, so the run fails with "its image transformer doesn't store files Autofill can read". Asset URL event overrides (`EVENT_BEFORE_DEFINE_URL`) are bypassed by design: Autofill reads the file, not a URL.
- **Deduplication is per version.** Each version of an asset is sent once per run: the original is keyed by asset id (exactly as before), a transform by asset id plus handle. Two rows asking for the original and a transform of the same image now send both; the same version twice is still sent once. When a transform doesn't apply (a PDF or text file), the unchanged file is still sent only once.
- **Change detection unchanged.** Changing the transform setting doesn't count as a content change for automations or staleness, on purpose. It would otherwise retrigger content-based automations across every item.
- **WebP depends on the server's image driver.** The devbox PHP image has GD without WebP, so a WebP transform fails there with the clear "Could not create" error (checked). PNG/JPG transforms were used to check format changes. Production servers with Imagick or WebP-enabled GD are unaffected.
- **Checked in an isolated clone, not the shared dev site.** Real-file checks ran against a throwaway copy of the dev database with temporary filesystems, using the branch code. The shared dev site was not changed (checked: no `af*` volumes, transforms or workflows there afterwards).

## Verify

1. Rerun the isolated checks: `~/.local/state/agent-runner/reports/a56e555d305946469b38b6f26e0da3f3/verify-kit/run-all.sh`. It needs about a minute. Expect `27 passed, 0 failed` (last run on `2639b6a`: all passed), `PASS default output identical`, four `ERRORS []` lines, and a final `0` for the shared dev DB. It never calls an AI provider.
2. Optional, by hand in the branch preview: add a named transform under Settings → Assets → Image Transforms (this changes the shared dev site's project config). Then open an asset workflow, add **This asset's file** as context, open the row's **Advanced** section, and check the **Image version** dropdown lists it.

## Preview

- Branch preview (Tailscale only): https://devbox.tail9f2cf6.ts.net:9603/admin/autofill/workflows/new. It loads this worktree directly, so it runs the current branch code. It shares the JTDevelop dev database, which has no named image transforms yet, so the dropdown only lists "Original file" there.
- The isolated clone used for the real-file checks runs at http://127.0.0.1:4777/admin while `run-all.sh` is up (devbox only, throwaway login). It's stopped after each check run.

## Tests

No tests were added to the repository and no test suite was run (Jake's constraint). No AI calls were made. The build pass ran the checks in the first table; the fix pass ran one-off verification scripts kept outside the repo (second table). Build-pass checks:

| Check | Result |
|---|---|
| PHPStan level 4 (repo config) using the existing Craft 5.12.3 vendor tree from another local worktree, mounted read-only into the local `php:8.2-cli-bookworm` image, on HEAD (`3c69b46`) and on the branch | 108 errors on both, identical lists. All are pre-existing. No new errors. |
| ECS (Craft CMS 4 set) on every changed PHP file, base vs branch | `TransformFileLocator`, `AgentApi`, `AutofillTools`: no errors. `AssetInputService`, `WorkflowService`, `WorkflowsController`: 1 pre-existing one-line-`if` style issue each, same as on HEAD, none in new lines. |
| `node --check` on the patched `dist/autofill-cp.js` (superseded: `dist/` is now a real build) | OK |
| Headless Chromium (existing Playwright browser binary) loading the patched bundle with fixture options and a local fake fields endpoint | Context and output dropdowns render. The saved handle is selected. A deleted handle shows as "gone (missing)". Choosing "Original file" removes the key and the missing option. Help text is shown under both dropdowns. |
| `git diff 3c69b46 -- src/services/assets/AssetInputService.php` removed lines | None. The original-file branch is untouched, and the new code runs only when `transform` is non-empty. |
| Read-only script in the branch preview container (Craft 5.12.3, real asset 526): missing transform | Fails with: *The image transform "nope" chosen for asset "beach-self-portrait.jpg" no longer exists…* |
| Same: transform using `FallbackTransformer` (in-memory only) | Fails with: *Could not create the "AF fallback transformer" image transform for asset "beach-self-portrait.jpg": its image transformer doesn't store files Autofill can read.* |
| Same: `includeContents=false` (prompt preview / bulk preflight) with a missing transform | No files and no error, metadata unchanged. The transform is only resolved when files are sent. |
| Same: `saveWorkflow()` with unknown handle in context and an array in an output row | Returns false, nothing written, errors: *Row 1 uses the image transform "nope", which doesn't exist…* and *The image transform must be a transform handle.* |
| Same: MCP `AgentApi::cleanAssets` | Trims and keeps a handle, drops `null`, rejects a non-string. |
| Same: transform index rows matching `_af%` after the script | 0 (nothing written). |


### Isolated real-file checks (fix pass, revision with commit `113de9c`)

Setup: `run-all.sh` (in `~/.local/state/agent-runner/reports/a56e555d305946469b38b6f26e0da3f3/verify-kit`) copies the dev database with a read-only `mysqldump` into a throwaway MySQL container on its own Docker network, which has no route to the shared database. It then runs the branch plugin in the existing `jtdevelop-devbox-php:local` image (Craft 5.12.3, GD) with temporary Local filesystems: two source filesystems, one transform filesystem with public URLs and one without. It saves four named transforms (`afPng` 300px PNG, `afJpg` 400px JPG, `afBigPng` 2400px PNG, `afWebp` 300px WebP) and uploads a 1600×1200 JPEG, an 11.5 MB noise PNG, a text file, and a JPEG whose stored file is then corrupted. The checks call `AssetInputService::collect()` directly, so nothing reaches an AI provider. Nothing was installed: it uses the existing PHP image, `mysql:8.4` image, and an existing Playwright copy plus browser binary.

| Check | Result |
|---|---|
| Default path (no transform) on photo, 1 file | Original stored bytes, `photo.jpg`, `image/jpeg`, 273,840 bytes. Temp copy removed. `transform: null` gives the same result. ✔ |
| Default path, base `3c69b46` vs branch: 5 assets × 3 option sets (sha256 of each file, filename, MIME, metadata, errors) | Identical JSON output. ✔ |
| `afPng` on the public-URL transform filesystem | `photo.png`, `image/png`, 300×225, 83,859 bytes, equal to the file Craft stored under `_afPng/…`. Index row `fileExists=1`. ✔ |
| Second run | Reused: the file wasn't rewritten. 0.060 s first run, 0.002 s second. ✔ |
| `afPng` on the transform filesystem **without** public URLs | Generated, stored and sent (`photo.png`, `image/png`). Reused on the next run. Regenerated once when the file was deleted but the index still listed it. ✔ The same check on the pre-fix commit `a00f74f` fails with *Could not create the "AF small PNG" image transform for asset "photo.jpg".*, which confirms the reviewer's finding. |
| 11.5 MB PNG, original | *Asset "huge-noise.png" exceeds the 10 MiB per-file input limit.* (unchanged) ✔ |
| Same PNG with `afJpg` | Sent as `huge-noise.jpg`, `image/jpeg`, 15,199 bytes, so the limit uses the transformed size. ✔ |
| Same PNG with `afBigPng` (transform over 10 MiB) | Per-file limit error. ✔ |
| Combined limit with 20 MiB − 1,000 bytes already used | *Configured asset files exceed the 20 MiB combined input limit.* With exactly the transform's size left, it passes. ✔ |
| Text file with `afPng` | Sent unchanged (`notes.txt`, `text/plain`, original bytes). ✔ |
| Corrupted JPEG with `afPng` | *Could not create the "AF small PNG" image transform for asset "broken.jpg".* No fallback. ✔ |
| `afWebp` on this GD-without-WebP server | *Could not create the "AF WebP" image transform for asset "photo.jpg".* ✔ |
| `saveWorkflow()`: valid handle, then the same workflow re-saved without it, then unknown `nope` | Stored `"transform":"afPng"` and reloaded. Then no `transform` key. Then rejected with *Row 1 uses the image transform "nope", which doesn't exist…* ✔ |
| Transform deleted after saving | Run fails: *The image transform "afPng" chosen for asset "photo.jpg" no longer exists…* ✔ |
| Real control panel (served hand-patched `dist/`, headless Chromium): new asset workflow → This asset's file → Advanced | **Image version** lists Original file + the 4 transforms, with the help text. Choosing "AF small PNG" and saving stores `"transform":"afPng"`. ✔ |
| Reload, then switch to "Original file" and save | Reload shows "AF small PNG". After saving, the stored row has no `transform` key and the dropdown shows "Original file". ✔ |
| Stored handle changed to a deleted one (`afGone`), reload, save | Dropdown shows "afGone (missing)". Save is rejected with the "doesn't exist" error shown on the page. ✔ No browser console errors in any flow. |
| Shared dev DB afterwards | 0 `af*` volumes, transforms or workflows. ✔ |
| PHPStan level 4 on branch vs base, after the fix | 108 vs 108, identical lists. ✔ |
| ECS on `TransformFileLocator.php` and `AssetInputService.php` | New code clean. Only the pre-existing one-line-`if` issue in `AssetInputService`. ✔ |

### Fresh rerun on the current branch (`2639b6a`, fix pass 2)

`run-all.sh` was rerun unchanged against the current HEAD `2639b6a` (exit 0, log at `~/.local/state/agent-runner/reports/682e701ddad54315bcbd864adae49351/run-all-2639b6a.log`): `23 passed, 0 failed`, `PASS default output identical (12 files, sha256 compared)`, all four control-panel flows with `ERRORS []` and the expected stored rows, and `0` `af*` rows in the shared dev DB afterwards. The kit is a one-off verification procedure kept outside the repository; it adds no tests to the project and makes no AI calls. A reviewer runs it with that one command; it starts its own throwaway containers, so nothing needs to be running first.

Superseded by the review fix pass below. Originally not run: a Vite build of the `.vue` source. `vue`, `@vue/compiler-sfc`, `@vitejs/plugin-vue` and `@verbb/plugin-kit-vue` don't exist anywhere on this machine or in the npm cache (searched the whole disk and `~/.npm/_cacache`), so the build needs `npm ci` from the network, which is installing; see Risks.

### Review fix pass (with Jake)

- Replaced the deprecated `procureTransformedImage()` call with Craft's non-deprecated subclass methods (see Risks).
- Dedup now keys transforms by asset id plus handle (see Risks); the original-file key is unchanged.
- Ran `npm ci && npm run build` and committed the real `dist/` bundle.
- `run-all.sh` rerun on the result: `27 passed, 0 failed` (four new dedup checks: original + transform sends both, same transform twice sends one, original twice sends one, text file with original + transform sends one), `PASS default output identical (12 files, sha256 compared)`, all four control-panel flows `ERRORS []` on the built bundle, `0` `af*` rows in the shared dev DB. Private-filesystem generate, reuse and regenerate checks pass on the new generation code.
- PHPStan: 108 errors, the same pre-existing list, none in `AssetInputService` or `TransformFileLocator`. ECS: new code clean; only the pre-existing one-line-`if` style in `AssetInputService`.

## Implementation notes

- `src/services/assets/AssetInputService.php`: `collectAssets()` reads `assets.transform`. When it's set and the file would be sent, `transformedFile()` does the following:
  - looks the transform up by handle (missing → error);
  - skips files the transform doesn't apply to (`transformApplies()`, which mirrors Craft's `Asset::_url()` rules);
  - asks the transform's configured transformer (it must be Craft's `ImageTransformer`) to `getTransformUrl(…, immediately: true)` when the transform filesystem has URLs. That generates the transform or reuses a cached one, waits for in-flight generation, and updates the transform index. Without URLs it calls `TransformFileLocator::ensureWithoutUrl()`, which does the same steps without building a URL;
  - finds the file through Craft's own protected path helpers (`TransformFileLocator`);
  - checks the size with `getFileSize()` before reading and again on the bytes read;
  - reads through the transform filesystem, and detects the MIME type from the bytes (falling back to the extension).

  If a remote filesystem's index says the file exists but it's gone, the index is marked missing and Craft regenerates it once. No temp files are created on this path.
- `src/services/assets/TransformFileLocator.php`: tiny `ImageTransformer` subclass, never registered as a transformer. It exposes Craft's protected path helpers and, for filesystems without URLs, `ensureWithoutUrl()`. Both are called on the configured transformer instance.
- `src/services/workflows/WorkflowService.php`: validation of `assets.transform` (string or null, existing handle).
- `src/controllers/WorkflowsController.php`, `src/templates/cp/workflows/edit.twig`: pass `imageTransforms` to the editor.
- `src/web/assets/cp/frontend/src/WorkflowApp.vue` (+ built `dist/`): the dropdown, the missing-handle option, and removing the key for "Original file".
- `src/services/agents/AgentApi.php`, `src/mcp/AutofillTools.php`: MCP accepts, validates and describes `transform`, and lists `imageTransforms`.
