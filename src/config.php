<?php

/**
 * Autofill config file
 *
 * Copy this file to your project's `config/` folder as `autofill.php` to change these settings.
 * Values here aren't shown in the control panel. Like other Craft config files, the array can be
 * keyed by environment.
 */

return [
    // Seconds to wait for one AI provider response (5–600). Reasoning models may need 60–120.
    // Queue jobs are given enough time for a generation request and one repair request.
    'requestTimeout' => 30,

    // Output token limit sent to every provider (256–200000). Null uses each provider's default
    // (Anthropic: 8192). Raise this if responses are reported as cut off.
    'maxOutputTokens' => null,

    // Queue priority for runs an editor starts or regenerates from an entry or asset (1–1024, lower runs
    // sooner). The default, 5, puts them ahead of Blitz's cache refresh jobs (10) and Craft's default (1024).
    // Null uses Craft's default. Bulk, automation and agent runs always use Craft's default.
    // Priority only orders waiting jobs: a job a queue worker has already started still finishes first.
    'queuePriority' => 5,

    // Process a single run started or regenerated from an entry or asset editor right away, in the
    // editor's web request, instead of waiting behind other Craft queue work. The queued job stays as
    // the fallback and finishes the run if that request stops (for example at max_execution_time).
    // Bulk and automation runs always use the queue. Set to false to use only the queue.
    'runEditorRunsImmediately' => true,

    // Most candidate titles a Tags, Categories or Entries output sends to the model, in both Most popular
    // and All mode. The default is 1000. Set 0 to remove this ceiling: All then sends every eligible title
    // and Most popular sends any count an editor chooses. Each output's own Most popular count (25 by
    // default) still applies. Larger lists make every request bigger and slower. The field's own
    // "Max relations" setting is separate and still limits how many items are selected.
    'relatedCandidateLimit' => 1000,
];
