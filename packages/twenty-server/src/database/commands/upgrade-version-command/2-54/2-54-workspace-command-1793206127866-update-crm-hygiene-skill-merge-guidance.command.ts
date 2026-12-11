import { Command } from 'nest-commander';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';

// Does nothing now that skills are gone; production's upgrade ledger still names it.
@RegisteredWorkspaceCommand('2.54.0', 1793206127866)
@Command({
  name: 'upgrade:2-54:update-crm-hygiene-skill-merge-guidance',
  description:
    'Update the crm-hygiene skill so it merges duplicates with merge_many_* instead of saying there is no merge tool',
})
export class UpdateCrmHygieneSkillMergeGuidanceCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace(): Promise<void> {}
}
