import { Module } from '@nestjs/common';

import { CoreEntityCacheModule } from 'src/engine/core-entity-cache/core-entity-cache.module';
import { INSTANCE_COMMANDS } from 'src/database/commands/upgrade-version-command/instance-commands.constant';

@Module({
  imports: [CoreEntityCacheModule],
  providers: [...INSTANCE_COMMANDS],
})
export class InstanceCommandProviderModule {}
