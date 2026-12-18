# Autofill

Autofill brings AI into Craft CMS, configured around the way your team works. Create workflows for your entries and assets, give them the right context, and let editors generate field suggestions with a click.

Think of each workflow as a skill that teaches AI how to fill out a specific entry type or asset.

You decide what each workflow reads, which fields it can fill, and what needs review. Editors stay in Craft and keep control of the content they publish.

## Built for your content

A workflow is a reusable set of instructions for a specific entry type or asset volume. Choose the fields Autofill should fill, add instructions for each one, and give the model context from existing content. Shared instructions keep guidance consistent, while optional per-run instructions let editors add details for the task at hand.

Choose which fields and asset details to send as context. Autofill can also use supported image and document files from existing Craft assets when the model supports them. An image input can send one of your named image transforms instead of the original file, such as a smaller WebP, so large photos fit the size limits and cost less to send. Context fields are read-only. A context field hidden by a condition on the entry’s content, such as one that only shows once another field has content, is still sent with its saved value. A context field the editor can’t see because of a user condition is left out, and the run goes ahead without it. To suggest alt text or a caption for an asset, create a workflow for that asset volume.

[Learn about workflows and launchers](https://www.jtdevelop.com/development/plugins/autofill#autofill-fields) · [See asset inputs and outputs](https://www.jtdevelop.com/development/plugins/autofill#asset-inputs) · [View supported fields](https://www.jtdevelop.com/development/plugins/autofill#supported-fields)

## Review on your terms

Give editors a workflow in the entry or asset sidebar, an Autofill field in the content layout, or both. They can run it with a click and keep working while Craft's queue handles generation.

When suggestions are ready, editors can review them on the original content, edit supported values, and accept or reject each suggestion. Choose which outputs require review and which eligible outputs can apply automatically. Closing a review leaves undecided suggestions on the entry for later, and takes the run out of the inbox.

[See how editors use Autofill](https://www.jtdevelop.com/development/plugins/autofill#editor-workflow)

## Do more with bulk

Autofill Pro runs a workflow across multiple entries or assets, helping teams fill in missing content or update a collection without opening each item to start a run. The inbox brings results together and takes reviewers back to the original content to make their decisions.

[Explore bulk Autofill](https://www.jtdevelop.com/development/plugins/autofill#bulk-autofill)

## Share with the right people

New workflows are private by default. Share a workflow with users who have the appropriate Autofill and Craft permissions. Separate permissions control who can create, edit, run, and review workflows and configure automatic application.

Lite includes one saved workflow, background generation, and single-item review. Pro adds multiple workflows, bulk generation, a review inbox, and additional supported field types.

[Permissions and sharing](https://www.jtdevelop.com/development/plugins/autofill#permissions) · [Compare Lite and Pro](https://www.jtdevelop.com/development/plugins/autofill#lite-vs-pro-edition)

## Set up with your AI agent

AI agents such as Claude, ChatGPT and Cursor can set up and run Autofill through Craft’s MCP server.

[Set up AI agents](https://www.jtdevelop.com/development/plugins/autofill#ai-agents-mcp)

## Get started

Autofill requires Craft CMS 5.12.1 or later, PHP 8.2 or later, an enabled AI model, and a working Craft queue. It supports OpenAI, Anthropic, DeepSeek, and Google Gemini model configurations.

Install Autofill from the Craft Plugin Store, or run:

```bash
composer require jt-dev/craft-autofill
./craft plugin/install autofill
```

### Request limits

AI requests time out after 30 seconds by default. To change this, raise the output token limit or adjust how editor runs are processed, copy [`src/config.php`](src/config.php) to `config/autofill.php` in your project:

```php
return [
    'requestTimeout' => 90,     // seconds, 5–600
    'maxOutputTokens' => 16000, // null uses the provider default
    'queuePriority' => 5,       // editor runs' queue priority, 1–1024; null uses Craft's default
    'runEditorRunsImmediately' => true, // false processes editor runs only through the queue
    'relatedCandidateLimit' => 1000, // most candidate titles per Tags, Categories or Entries output; 0 = no limit
];
```

### Relation candidates

Tags, Categories and Entries outputs send the model a list of candidate titles to choose from. **Most popular** sends the titles used most often in that field (25 by default), then fills any remaining places with other eligible titles alphabetically. **All** sends eligible titles alphabetically. Both follow the field’s sources, selection conditions, site and permissions, and both stop at `relatedCandidateLimit` titles (default 1000). When All reaches the limit, the prompt says the list is limited.

```php
return [
    'relatedCandidateLimit' => 2500, // larger lists for sites with many tags
    // 'relatedCandidateLimit' => 0, // no limit: All sends every eligible title
];
```

A value that isn’t a whole number of 0 or more is reported when you save a workflow or run it. Saving a workflow with a Most popular count above the limit is rejected; a count saved before the limit was lowered still runs, capped at the limit. The field’s own “Max relations” setting is separate and still limits how many items are selected.

Large lists make each request bigger, slower and more expensive. The workflow editor warns when an output’s candidate titles could use about a quarter or more of the selected model’s context window. It knows the published windows of common OpenAI, Anthropic, DeepSeek and Gemini model families. For other model IDs it shows no warning; if a request is then too large, the run fails with the provider’s error and you can lower the limit or use Most popular.

### Workflows in config files

On a development environment (`devMode` on, `allowAdminChanges` on), administrators can choose **Save to config** from a workflow’s action menu. Autofill writes the workflow to `config/autofill/workflows/<handle>.yaml` and makes it read-only in the control panel. Commit the file and deploy it the way you deploy project config. `php craft up` applies every workflow file after migrations and project config:

```yaml
version: 1
handle: blog-summary
name: 'Blog summary'
scope: entry
entryType: article          # assets use "volume: images"
model: 'Long-form writer'   # optional; omit to use the site’s default model
visibility: public
actionButtonLabel: ''
showUserPromptInput: true
showOnSidebar: false
globalPrompt: |-
  Write for readers who skim.
  Keep it under 60 words.
outputs:
  - field: summary
    prompt: 'Summarize the article.'
    requiresApproval: true
context:
  - field: title
    enabled: true
```

Files use handles, never IDs, UIDs or credentials, so they work on any site with the same entry type, volume, field and model names. A valid file is authoritative:

- A workflow with the same handle is updated in place, keeping its ID, owner, runs and automations. A workflow that isn’t managed by a file yet is adopted if it does the same work. If it was changed on that environment, it’s renamed to `<handle>-replaced`, archived with its runs, and the file’s version takes the handle; automations for the same entry type or volume move to it.
- Deploying the same file again changes nothing. `php craft autofill/workflows/sync` runs the same step on its own.
- An invalid file (bad YAML, unknown settings, a missing entry type, field or model) is reported by `php craft up`, which then exits with an error. The workflow keeps its last applied version and stays read-only.
- Deleting the file returns the workflow to normal editing on the next `php craft up`, with its current definition and history. To roll back a deploy, restore the previous file and run `php craft up` again.

Managed workflows can still be viewed and run with the usual permissions. Editing, archiving and deleting are refused everywhere, including the AI agent tools.

[Read the documentation](https://www.jtdevelop.com/development/plugins/autofill) for setup and examples. Updating an existing installation? See the [upgrade notes](UPGRADING.md).
