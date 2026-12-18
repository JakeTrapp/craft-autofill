<?php

declare(strict_types=1);

namespace jtdev\craftautofill\console\controllers;

use craft\console\Controller;
use craft\helpers\Console;
use jtdev\craftautofill\AutofillPlugin;
use yii\console\ExitCode;

/** Applies workflow files from config/autofill/workflows. `php craft up` runs this automatically. */
class WorkflowsController extends Controller
{
    /** Applies config/autofill/workflows/*.yaml and releases workflows whose file was deleted. */
    public function actionSync(): int
    {
        return self::report(AutofillPlugin::getInstance()->getWorkflowConfigService()->sync(), $this);
    }

    /**
     * Prints a sync result. Invalid files fail the command so a deploy surfaces them.
     *
     * @param array{applied: list<string>, adopted: list<string>, unchanged: list<string>, replaced: list<string>, released: list<string>, errors: array<string, string>, warnings: list<string>} $result
     */
    public static function report(array $result, \yii\console\Controller $out): int
    {
        $labels = ['applied' => 'Updated', 'adopted' => 'Adopted', 'replaced' => 'Created (replacing an edited workflow)', 'unchanged' => 'Unchanged', 'released' => 'Returned to normal editing (file deleted)'];
        $any = false;
        foreach ($labels as $key => $label) {
            if ($result[$key] === []) continue;
            $any = true;
            $out->stdout(sprintf("Autofill workflows — %s: %s\n", $label, implode(', ', $result[$key])));
        }
        foreach ($result['warnings'] as $warning) {
            $out->stdout("Autofill workflows — $warning\n", Console::FG_YELLOW);
        }
        foreach ($result['errors'] as $file => $error) {
            $out->stderr("Autofill workflows — $file: $error The workflow keeps its last applied definition.\n", Console::FG_RED);
        }
        if (!$any && $result['errors'] === []) {
            $out->stdout("Autofill workflows — no workflow config files.\n");
        }
        return $result['errors'] === [] ? ExitCode::OK : ExitCode::UNSPECIFIED_ERROR;
    }
}
