<?php

declare(strict_types=1);

namespace jtdev\craftautofill\migrations;

use craft\db\Migration;
use jtdev\craftautofill\records\WorkflowRunRecord;

/** Records when a run's review was opened and closed, so it can leave the inbox while its fields stay on the entry. */
class m261210_000000_run_review_seen extends Migration
{
    public function safeUp(): bool
    {
        $table = WorkflowRunRecord::tableName();
        if (!$this->db->columnExists($table, 'reviewSeenAt')) {
            $this->addColumn($table, 'reviewSeenAt', $this->dateTime()->after('generationCompletedAt'));
        }
        return true;
    }

    public function safeDown(): bool
    {
        $table = WorkflowRunRecord::tableName();
        if ($this->db->columnExists($table, 'reviewSeenAt')) {
            $this->dropColumn($table, 'reviewSeenAt');
        }
        return true;
    }
}
