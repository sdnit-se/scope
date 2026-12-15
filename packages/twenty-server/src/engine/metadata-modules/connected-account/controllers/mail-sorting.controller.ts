import {
  Controller,
  ForbiddenException,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  ServiceUnavailableException,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { execFile } from 'node:child_process';
import { type Response } from 'express';
import { IsNull, type Repository } from 'typeorm';
import { PermissionFlagType } from 'twenty-shared/constants';
import { ApiPath, ConnectedAccountProvider } from 'twenty-shared/types';

import { AuthRestApiExceptionFilter } from 'src/engine/core-modules/auth/filters/auth-rest-api-exception.filter';
import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { AuthUserWorkspaceId } from 'src/engine/decorators/auth/auth-user-workspace-id.decorator';
import { AuthWorkspace } from 'src/engine/decorators/auth/auth-workspace.decorator';
import { AuthPrincipalGuard } from 'src/engine/guards/auth-principal.guard';
import { CustomPermissionGuard } from 'src/engine/guards/custom-permission.guard';
import { ConnectedAccountEntity } from 'src/engine/metadata-modules/connected-account/entities/connected-account.entity';
import { PermissionsService } from 'src/engine/metadata-modules/permissions/permissions.service';
import { GoogleOAuth2ClientProvider } from 'src/modules/connected-account/oauth2-client-manager/drivers/google/google-oauth2-client.provider';

@Controller(`${ApiPath.Rest}/metadata/mail-sorting`)
@UseGuards(
  AuthPrincipalGuard({
    userSession: {
      standard: true,
      impersonated: false,
      playground: false,
      workspaceAgnostic: false,
    },
    apiKey: false,
    oauthClient: false,
    application: false,
  }),
)
@UseFilters(AuthRestApiExceptionFilter)
export class MailSortingController {
  constructor(
    @InjectRepository(ConnectedAccountEntity)
    private readonly accounts: Repository<ConnectedAccountEntity>,
    private readonly permissions: PermissionsService,
    private readonly google: GoogleOAuth2ClientProvider,
  ) {}

  @Post(':accountId')
  @HttpCode(200)
  @Header('Cache-Control', 'private, no-store')
  @UseGuards(CustomPermissionGuard)
  async preview(
    @AuthWorkspace() workspace: WorkspaceEntity,
    @AuthUserWorkspaceId() userWorkspaceId: string,
    @Param('accountId', ParseUUIDPipe) accountId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<unknown> {
    const allowed = await this.permissions.userHasWorkspaceSettingPermission({
      workspaceId: workspace.id,
      userWorkspaceId,
      setting: PermissionFlagType.CONNECTED_ACCOUNTS,
      applicationId: undefined,
    });

    if (!allowed) {
      throw new ForbiddenException();
    }

    const account = await this.accounts.findOne({
      where: {
        id: accountId,
        workspaceId: workspace.id,
        userWorkspaceId,
        scope: 'USER',
        provider: ConnectedAccountProvider.GOOGLE,
        archivedAt: IsNull(),
        authFailedAt: IsNull(),
      },
      select: { id: true, handle: true, scopes: true },
    });

    if (
      !account?.scopes?.includes(
        'https://www.googleapis.com/auth/gmail.readonly',
      )
    ) {
      throw new ForbiddenException();
    }

    const { SORTERA_ACCOUNT_ID, SORTERA_TOKEN_FILE } = process.env;

    if (!SORTERA_ACCOUNT_ID || !SORTERA_TOKEN_FILE) {
      throw new ServiceUnavailableException();
    }

    try {
      const client = await this.google.getClient(account.id);
      const { token } = await client.getAccessToken();

      if (!token || response.destroyed) {
        throw new ServiceUnavailableException();
      }

      const request = new AbortController();
      response.once('close', () => {
        if (!response.writableFinished) request.abort();
      });

      // Keep the Google token off the command line and pass no other server secrets.
      const output = await new Promise<string>((resolve, reject) => {
        const child = execFile(
          '/usr/local/bin/sortera',
          ['review'],
          {
            env: {
              CLOUDFLARE_ACCOUNT_ID: SORTERA_ACCOUNT_ID,
              CLOUDFLARE_API_TOKEN_FILE: SORTERA_TOKEN_FILE,
            },
            signal: request.signal,
            timeout: 90000,
            maxBuffer: 2 * 1024 * 1024,
          },
          (error, stdout) => (error ? reject(error) : resolve(stdout)),
        );

        child.stdin?.on('error', reject);
        child.stdin?.end(
          JSON.stringify({ account: account.handle, accessToken: token }),
        );
      });

      return JSON.parse(output);
    } catch {
      throw new ServiceUnavailableException();
    }
  }
}
