import { Command } from 'nest-commander';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';

// Does nothing now that AI chat is gone; production's upgrade ledger still names it.
@RegisteredWorkspaceCommand('2.54.0', 1793350721809)
@Command({
  name: 'upgrade:2-54:add-chat-mention-resolution',
  description: 'Track resolved chat mentions',
})
export class AddChatMentionResolutionCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace(): Promise<void> {}
}
