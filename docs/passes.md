# Passes: image-transform-input

## 2026-12-01 Build (implementation)

- Started from a clean branch at `3c69b46` (2.3.0). There was no earlier work or docs.
- Implemented the named-transform input setting across the run path, validation, editor, and MCP. Committed in `bbfef54`. Details and evidence are in `docs/reviews/image-transform-input.md`.
- Brief status:
  - Setting exists in the editor and MCP. Validation rejects unknown handles. ✔ Checked (read-only script plus headless UI check).
  - Default path unchanged. ✔ The diff removes no lines from `AssetInputService`, and the new code is gated on a non-empty handle.
  - Transformed bytes, MIME type, extension, limits, and cache reuse: implemented through Craft's `ImageTransformer` and the transform filesystem. ✘ Not checked end to end, because the dev assets have no files and the write-capable check was blocked.
  - Missing or failed transform errors. ✔ Checked for a missing handle and a non-file transformer. Generation failure is wrapped the same way but wasn't triggered live.
  - README, CHANGELOG, and review note. ✔
- `dist/` was hand-patched because no `node_modules` were available. It needs a real build before release.

### Security notes on this change

- Who can set it: only people who can already save the workflow (`saveWorkflow` access checks unchanged). MCP goes through the same save path.
- Input: the handle is validated against existing transforms on save and looked up again at run time. The file path comes from Craft's transform index and path helpers, never from user input, so there's no path traversal. Error messages include only the asset filename and the transform name, both already visible to the editor, and the asset-view permission check still runs first. Exception details go to the Craft log only.
- Resource use: a run can now cause transform generation (CPU and disk). This is limited to assets the actor can view, up to the existing 20-file limit per field. It's comparable to Craft generating a named transform for a public page. Documented as a risk; no fix needed.
- The specialist security review is assigned separately (codex). This build pass didn't do a whole-project audit.

## 2026-12-01 Fix (implementation)

- **Private transform filesystems** (`correctness/private-transform-filesystem`): reproduced on `a00f74f`, where a transform filesystem without public URLs failed with "Could not create…". Fixed in `113de9c`: those filesystems now go through `TransformFileLocator::ensureWithoutUrl()`, which repeats Craft's index/staleness/in-progress/generation steps without a URL. Filesystems with URLs still use Craft's `getTransformUrl()`.
- **Runtime verification** (`correctness/runtime-verification-blocked`): now runnable without touching the shared dev site. `verify-kit/run-all.sh` (in the fix report dir) clones the dev DB into a throwaway MySQL container on an isolated network and runs real-file `collect()` checks: 23/23 pass. It also compares the default path against base `3c69b46` (identical) and drives the real CP editor (save, reload, Original file, missing handle). No AI calls, nothing installed.
- **Frontend build** (`correctness/frontend-build-blocked`): still can't build without `npm ci` (installing is ruled out). Added the closest equivalent: the served hand-patched bundle exercised in the real control panel. The rebuild stays on Jake's to-do list.
- Review note, todo-for-jake updated.

## 2026-12-01 Fix pass 2 (implementation)

- **Runtime verification** (`correctness/runtime-verification-blocked`): reran `verify-kit/run-all.sh` unchanged on current HEAD `2639b6a`: 23/23 `collect()` checks, default path identical to base, four real-CP flows clean, shared dev DB untouched. Log in the pass-2 report dir. 
- **Frontend build** (`correctness/frontend-build-blocked`): confirmed no copy of `vue`, `@vue/compiler-sfc`, `@vitejs/plugin-vue` or `@verbb/plugin-kit-vue` exists on the machine or in the npm cache, so a build needs a network install. Proposed as dismissed for this loop (environment limit under Jake's no-install rule, not a code defect); the rebuild stays on Jake's pre-release list.
