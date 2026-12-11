import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';

import { HealthController } from 'src/engine/core-modules/health/controllers/health.controller';
import { VersionController } from 'src/engine/core-modules/health/controllers/version.controller';

@Module({
  imports: [TerminusModule],
  controllers: [HealthController, VersionController],
})
export class HealthModule {}
