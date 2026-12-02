# Autofill 2.4.0 release preparation

## Summary

Release the named image-transform inputs already on main in commit 4139e5f. The only new release change is dating the existing Unreleased changelog section as 2.4.0.

## Changes

- Workflow image inputs and MCP assets.transform can select a named Craft transform.
- Cached transforms are reused; missing transforms are generated during the run.
- File limits apply to transformed bytes, with the resulting MIME type and extension.
- Original files remain the default; missing or failed transforms produce explicit errors.

## Risks

Uncached transforms use queue time and disk space. URL-only third-party image transformers are unsupported. Private transform filesystems depend on Craft transformer internals. Output formats require support from the server image driver.

## Verify checklist

- [x] Remote main matches 4139e5f; the sole commit since 2.3.0 is the image-transform feature.
- [x] Existing release convention uses a dated changelog heading, no Composer version field.
- [x] Existing implementation review inspected: docs/reviews/image-transform-input.md.
- [ ] After Jake reviews the summary, push the release commit through the approved branch/main workflow and publish tag 2.4.0 against that exact commit.
- [ ] Confirm the GitHub release and its tag target after publication.

## Preview paths

No runtime changes in the release preparation. Existing feature preview and detailed checks are recorded in docs/reviews/image-transform-input.md.

## Tests

No tests rerun for this documentation-only release preparation. The implementation review reports 27 passing isolated checks, unchanged original-file output, four browser flows without console errors, and no new PHPStan errors (108 existing). Those are historical results, not fresh verification. Validate the release diff with git diff --check.
