# Release Notes for Autofill

## Unreleased

### Changed

- Saved workflows now run directly instead of being converted to an Autofill field first. Prompts, permissions and results are unchanged. Custom PHP that calls the workflow runtime, prompt, normalizer or asset input services must pass a `Workflow` instead of an `AutofillField`. `WorkflowService::asField()` was removed, `WorkflowRuntimeService::resolve()` returns `[$workflow, $element]`, `definitionForActor()` moved to `WorkflowRuntimeService`, and `EntryTypeFieldResolverService::resolveForAutofillField()` is now `resolveForWorkflow()`. Use `WorkflowService::resolveForField()` to get a field’s workflow.
- Field adapters now own how their field type is checked, reviewed, compared and saved. Custom adapters can extend `AbstractFieldAdapter` to change those steps. Adapters that only implement `FieldAdapterInterface` keep working without changes.

### Fixed

- On narrow screens, the field being reviewed no longer sits under Craft’s Save bar.
- Workflows migrated from old Autofill fields that still store a field’s own UID now run, review and save on that field. If the field is in the layout more than once, the reference is ambiguous and is refused: select the field again in the workflow.
- Help tips in the plugin and field settings now close with Esc, are announced as buttons, and have a larger click target.
- Run buttons in the entry sidebar keep keyboard focus while a run is in progress, and screen readers hear each run state once.
- Help tips in the workflow editor stay open until both the pointer and keyboard focus have left them.
- Removing a field in the workflow editor, or choosing a workflow in Bulk Autofill, no longer loses keyboard focus.
- Improved text contrast, focus outlines and field labels in the control panel to meet WCAG 2.2 AA.
- Outputs that are turned off are now marked “Disabled” in the workflow editor.

## 2.6.0 - 2026-12-20

### Added

- Workflows can be saved to `config/autofill/workflows/<handle>.yaml` and deployed with `php craft up`. Deployed workflows are read-only until their file is removed. Added the `autofill/workflows/sync` command.
- Added the `relatedCandidateLimit` config setting (default `1000`), which caps the candidate titles sent for Tags, Categories and Entries outputs. Set it to `0` for no limit.

### Changed

- The Suggestion Review has a new design. It highlights what each suggestion changes, lets you edit a suggestion in place with the field’s own control, and adds a Side by side view. Custom code that targets `data-autofill-review-*` or `autofill-review-modal` should use `data-rk-*` and `rk-modal`.
- “Top N” is now “Most popular”, and it fills any remaining places with other eligible titles.
- Tag, category and entry candidate lists load much faster and use far less memory on large sites.
- A context field the user can’t access is now left out of the run instead of stopping it.

### Fixed

- Fixed runs failing when a context field was hidden by a content-based field layout condition.

## 2.5.2 - 2026-12-15

### Fixed

- Fixed an issue that prevented editors with limited permissions from generating or applying suggestions for Entries, Categories, and Tags fields they already had access to.

## 2.5.1 - 2026-12-13

### Changed

- The Autofill field’s buttons are now one compact, accessible row that no longer overflows in narrow fields. ([#3](https://github.com/JakeTrapp/craft-autofill/issues/3))

## 2.5.0 - 2026-12-11

> [!IMPORTANT]
> This update adds a database migration. Users or groups that already have Run or Review ticked but not “Access Autofill” can now use Autofill on entries and assets, and users with “Run workflows” can review their own results even without “Review and apply results”. Before, those permissions did nothing on their own. Review your user groups if that isn’t what you want.

### Added

- Added the `runEditorRunsImmediately` config setting (default `true`). Set it to `false` in `config/autofill.php` to process editor runs only through the queue.
- Added the `queuePriority` config setting to change the queue priority of editor runs. Defaults to 5; `null` uses Craft’s default.

### Changed

- When an editor starts or regenerates a run from an entry or asset and stays on the page, the review opens by itself as soon as the results are ready, as it does when opening a run from the inbox. Runs that finish after a reload or from another page still wait behind the “Review results” button.
- Runs started or regenerated from an entry or asset editor are now processed right away in the editor’s own request, so results no longer wait behind other queue work. The queued job remains as the fallback and finishes the run if that request stops. Bulk and automation runs still use the queue.
- Editor runs that do go through the queue are now queued ahead of other waiting jobs, such as Blitz cache refreshes. Bulk, automation and agent runs keep Craft’s default priority.
- A queued run job that finds its run already being processed now checks again later instead of stopping, so an interrupted run is finished by the queue rather than waiting to be marked as failed.
- Once someone who can review a run opens and closes its review, the run leaves the inbox, the badge and notifications. Fields that weren’t accepted or rejected stay reviewable on the entry or asset.
- “Run workflows”, “Review and apply results” and “Review other users’ results from shared workflows” now work on entries and assets without “Access Autofill”. Editors can see and run the workflows that apply to an entry or asset, and review results there, without getting the Autofill section. “Run workflows” on its own now also lets editors review and apply the results of their own runs. Craft’s content permissions and workflow sharing still apply.
- “View own workflows” and “View other users’ shared workflows” now only control the workflow pages in the Autofill section, not which launchers appear on entries and assets.
- Reviewers without “Access Autofill” get the “Autofill results are ready to review” notice on other control panel pages, with a link that opens the review on the entry or asset.
- The permission screen now groups Autofill’s permissions into “On entries and assets” and “Section”, with clearer labels. Permission handles are unchanged, so saved user and group permissions keep working.
- The Autofill section (inbox, workflows, bulk, automations, previews, logs) and all MCP tools still require “Access Autofill”.

## 2.4.0 - 2026-12-02

### Added

- Adds an Image version option to workflow inputs and MCP tools, allowing named Craft image transforms to be sent to AI. Existing workflows continue sending original files.

## 2.3.0 - 2026-11-20

### Added

- Added Automations (Autofill Pro). An automation runs a workflow on a schedule, when entries or assets are created, saved, go live or change status, or when chosen fields change. Its results wait in the inbox like any other run.
- “Goes live” and “Changes status” also fire when an entry publishes or expires by date, without anyone saving it.
- Schedule times keep their wall-clock time through daylight saving changes. A time in the hour skipped in spring runs an hour later that day.
- Automations can be narrowed with Craft’s condition builder and limited to chosen sites. Items whose context fields haven’t changed since the automation last ran on them are skipped.
- Added the `autofill/automations/tick` console command. Run it every minute with cron for exact schedule timing; without it, scheduled automations are checked after control panel and queue requests.
- Added the “Manage own automations” and “Manage other users’ automations” permissions.
- The inbox can be filtered to one automation, and shows which automation started each run.

## 2.2.0 - 2026-11-11

### Changed

- Autofill now requires Craft CMS 5.12.1 or later.

### Added

- Added tools for Craft’s built-in MCP server, so AI agents can learn Autofill, find fields, create and update workflows, preview prompts, run workflows and read their results. Agents work as the signed-in user, within Autofill’s permissions and edition limits.
- Every output an agent creates requires review. Agents can’t add, change or remove outputs that apply automatically, and can’t accept, reject or dismiss results; they can only cancel runs that haven’t finished.
- Added the “Let AI agents apply automatic outputs” setting (`allowAgentAutomaticOutputs`), off by default. While it’s off, runs an agent starts hold outputs set to apply automatically for review too.

## 2.1.1 - 2026-11-10

### Security

- Rich text in the review dialog is now sanitized with an allow-list, so AI-written HTML can’t run scripts, load frames or use unsafe links when it’s shown for editing.
- Icon suggestions only accept Craft’s built-in icon names.

## 2.1.0 - 2026-11-09

### Added

- Added the `requestTimeout` and `maxOutputTokens` config settings, which can be set in `config/autofill.php`. Requests time out after 30 seconds by default.

### Changed

- The review dialog shows how many suggestions were applied and how many already matched saved values. Queued runs show that they are waiting for the Craft queue.
- Model prompts identify output fields by their unique IDs so fields with the same label can be distinguished.
- Provider timeouts now come from the `requestTimeout` setting instead of Craft’s Guzzle settings, and timeout errors explain how to raise the limit.
- Anthropic requests allow up to 8,192 output tokens by default, up from 4,096.
- Bulk Autofill prepares runs in a queue job, so large selections no longer depend on the request time limit. Items that can’t start appear under Failed in the Inbox.
- Notification badges show “10+” instead of counting every ready run, which keeps control panel pages fast after large batches.
- Applying a suggestion validates the changed field and updates the search index.
- API keys must be stored as environment variable references, such as `$OPENAI_API_KEY`. Existing literal keys keep working, but plugin settings can’t be saved until they are moved to `.env`.
- Archived workflows no longer count toward the Autofill Lite workflow limit. Autofill Lite can’t restore archived workflows.
- Unexpected server errors are logged and replaced with a general message instead of showing internal details.
- Uninstalling Autofill removes its workflows, runs and request logs.

### Fixed

- Fixed workflows reading, showing, or applying suggestions to custom fields on tabs that are hidden from the current user.
- Fixed automatic suggestions for Assets fields overwriting edits to selections beyond the configured AI input limit.
- Fixed Date suggestions accepting values outside configured bounds and relationship suggestions accepting fewer than the required number of selections.
- Fixed “Only fill empty fields” handling for existing values, including zero and false, when current values are excluded from the prompt.
- Fixed asset metadata replacing the output field’s current value in prompts for asset workflows.
- Fixed SEOmatic prompts, settings, and review showing disabled sections, and preserved existing SEO metadata outside the suggested patch.
- Fixed runs staying “Running” forever after a queue worker timed out or stopped, which blocked new runs and workflow edits. Runs that stop responding are now marked as failed. Runs queued for more than 24 hours without starting are also marked as failed.
- Fixed regenerated runs sometimes staying queued when Craft uses a non-database queue driver.
- Fixed responses that hit the output token limit failing with a parse error instead of saying they were cut off.
- Fixed Autofill Lite blocking new workflows after the only workflow was archived.
- Fixed the legacy field-based apply endpoint skipping the review permission and “Only fill empty fields” setting.
- Fixed runs for permanently deleted content remaining in the Inbox.

## 2.0.0 - 2026-11-07

### Added

- Added a workflow editor in the control panel for configuring entry types and asset volumes. Workflows have separate context and output fields, field-specific instructions, optional editor input, model overrides, and per-field review and overwrite settings.
- Added sidebar launchers for entries and assets. Multiple matching workflows can appear in the sidebar, and an Autofill field can launch a workflow inline by its handle.
- Added Anthropic, DeepSeek, and Google Gemini as model providers alongside OpenAI.
- Added support for Assets fields as context and output in both Lite and Pro. Context can include selected metadata and supported files, with a configurable asset count. Asset workflows can suggest titles, alt text, and supported custom field values.
- Added workflow ownership and sharing. New workflows are private by default, and separate permissions govern creating, editing, running, reviewing, and configuring automatic application.
- Added background runs with saved status and review results in both editions. Pending suggestions reopen on the original entry, draft, or asset, and editors can accept or reject each field separately.
- Added the Pro Inbox with status filters, in-app notifications for results ready to review, and navigation to the next item from the content editor.
- Added run regeneration and dismissal with retained history. Workflows with run history can be archived, and authorized reviewers can still access pending results.

### Changed

- Moved generation settings out of Autofill fields and into saved workflows. Existing fields are migrated to reference workflows by handle. Lite allows one saved workflow per installation, including archived workflows.
- Changed Pro Bulk Autofill to run a selected workflow across entries or assets. The bulk screen previews context, outputs, and review settings before a run. Outputs that require review stay pending.
- Updated the workflow list, Inbox, and request logs to use Craft's native tables. Request logs support search, sorting, pagination, and expandable request details.
- Saved pending editor changes before starting generation so workflows read current content. Runs stay on the original draft and site.
- Added checks for content changes before applying automatic outputs. Results that already match saved values are skipped, and a run with no remaining changes completes without opening review.
- Restricted request logs to administrators. File contents and temporary access links are excluded from logs, and access to workflow fields and asset metadata is checked before use.

### Fixed

- Prevented missing, null, or empty suggestions from clearing existing field values. Invalid suggestions get one repair attempt per run using validation feedback. Valid suggestions remain available even when another field fails.
- Validated editor corrections before saving and kept invalid suggestions visible for review. Editors can correct invalid suggestions where the field supports editing.
- Kept valid Categories, Tags, and Entries selections when the model also returns unavailable or ambiguous titles. Skipped titles are recorded in the request log.
- Fixed date-only values shifting across time zones. Post Date and Expiration Date suggestions without an offset now use Craft's time zone, and edited dates include a time zone.
- Fixed country-name lookup, currency rounding during conversion, and PHP errors when API key environment variables are missing. Tightened validation for numeric limits, text limits, options, and structured field values.
- Recovered from temporary Craft security token failures during generation and review. Status checks resume, and unsaved review edits stay available to retry.

### Upgrading from 1.0.x

- Existing field configurations migrate to shared, administrator-managed workflows. Check the Craft queue and grant editors the Autofill permissions they need after upgrading.
- Bulk runs require an active initiating user. Use `--user` for CLI runs and `--confirm-automatic=1` for batches that can apply outputs automatically. Existing field and entry arguments still work with migrated workflows.
- PHP callers should update how they interpret bulk results. `queue()` returns a saved Autofill run ID in `jobId`, and `run()` can report success while suggestions still await review.

[Upgrade guide](https://www.jtdevelop.com/development/plugins/autofill#upgrade-guide) · [Autofill documentation](https://www.jtdevelop.com/development/plugins/autofill)

## 1.0.7 - 2026-07-27
- Fixed a bug that cut off plain text fields value
- Fixed change log

## 1.0.6 - 2026-07-07
- Improved the review modal to stay positioned near the active field, flip above fields near the bottom of the viewport, keep the active field highlighted during review, and attempt to open the sidebar/details panel when reviewing sidebar fields.
- Improved the review spotlight so it restores when scrolling the active field off-screen and back into view, and better highlights the field.
- Improved the review modal by removing the separate Reject button, moving Close to the right, and refreshing the entry when closed.

## 1.0.5 - 2026-07-01
- Fixed a bug where closing the Autofill modal wouldn't clear suggestions, because next/prev buttons weren't scoped to specific modals.
- Added a "Force Use Current Values" setting for related entries, merging selected values and suggestions together.

## 1.0.4 - 2026-06-30
- Added a helper method for checking whether a specific Autofill field and entry were already successfully completed.

## 1.0.3 - 2026-06-30
- Added a CP page to run Autofill in bulk, using Craft's queue system and extendable from other plugins.
- Added a CP page showing AI calls.

## 1.0.2 - 2026-06-29
- Fixed Autofill field targeting when a field's label or handle is overridden within an entry type field layout.
- Fixed frontend runtime conflicts so multiple Autofill fields can work independently on the same entry edit page.
- Added entry type compatibility validation so Autofill fields can only be added to the exact entry type they're configured for, with a clear field layout error message.

## 1.0.1 - 2026-06-16
- Changed the Free edition name to Lite throughout the plugin and documentation.

## 1.0.0 - 2026-06-15
- Initial release.
