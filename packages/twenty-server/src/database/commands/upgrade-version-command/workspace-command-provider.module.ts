import { Module } from '@nestjs/common';

import { V2_54_UpgradeVersionCommandModule } from 'src/database/commands/upgrade-version-command/2-54/2-54-upgrade-version-command.module';

@Module({
  imports: [V2_54_UpgradeVersionCommandModule],
})
export class WorkspaceCommandProviderModule {}
