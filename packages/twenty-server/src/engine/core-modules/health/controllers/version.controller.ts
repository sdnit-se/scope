import { Controller, Get, UseGuards } from '@nestjs/common';

import { NoPermissionGuard } from 'src/engine/guards/no-permission.guard';
import { PublicEndpointGuard } from 'src/engine/guards/public-endpoint.guard';

@Controller('version')
export class VersionController {
  @Get()
  @UseGuards(PublicEndpointGuard, NoPermissionGuard)
  version() {
    return { revision: process.env.SCOPE_REVISION || null };
  }
}
