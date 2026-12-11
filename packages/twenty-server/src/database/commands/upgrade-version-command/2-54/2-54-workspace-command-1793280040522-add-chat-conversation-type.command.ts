import { Command } from 'nest-commander';
import { doNotTranslate } from 'twenty-shared/i18n';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';

// Does nothing now that AI chat is gone; production's upgrade ledger still names it.
@RegisteredWorkspaceCommand('2.54.0', 1793280040522)
@Command({
  name: 'upgrade:2-54:add-chat-conversation-type',
  description: doNotTranslate(
    'Persist the system-managed conversation type without reclassifying existing chats',
  ),
})
export class AddChatConversationTypeCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace(): Promise<void> {}
}
