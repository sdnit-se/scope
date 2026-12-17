import {
  Body,
  Controller,
  ConflictException,
  Get,
  Headers,
  HttpException,
  Query,
  ForbiddenException,
  Header,
  HttpCode,
  Param,
  Post,
  Res,
  ServiceUnavailableException,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { isUUID } from 'class-validator';
import { type Response } from 'express';
import { IsNull, type Repository } from 'typeorm';
import { getSettingsPath } from 'twenty-shared/utils';
import { SettingsPath, ConnectedAccountProvider } from 'twenty-shared/types';

import { AuthRestApiExceptionFilter } from 'src/engine/core-modules/auth/filters/auth-rest-api-exception.filter';
import { WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { AuthUserWorkspaceId } from 'src/engine/decorators/auth/auth-user-workspace-id.decorator';
import { AuthWorkspace } from 'src/engine/decorators/auth/auth-workspace.decorator';
import { AuthPrincipalGuard } from 'src/engine/guards/auth-principal.guard';
import { CustomPermissionGuard } from 'src/engine/guards/custom-permission.guard';
import { ConnectedAccountEntity } from 'src/engine/metadata-modules/connected-account/entities/connected-account.entity';
import { WorkspaceDomainsService } from 'src/engine/core-modules/domain/workspace-domains/services/workspace-domains.service';
import {
  MailSortingStore,
  type MailboxOwner,
} from '../mail-sorting/mail-sorting.store';
import { MailSortingService } from '../mail-sorting/mail-sorting.service';
import {
  MailSortingGoogleService,
  SORTING_PATH,
} from '../mail-sorting/mail-sorting-google.service';
import { sortera, SorteraError, warnFailure } from '../mail-sorting/sortera';
import { GoogleOAuth2ClientProvider } from 'src/modules/connected-account/oauth2-client-manager/drivers/google/google-oauth2-client.provider';

@Controller(SORTING_PATH)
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
    private readonly store: MailSortingStore,
    private readonly sorting: MailSortingService,
    private readonly google: MailSortingGoogleService,
    private readonly connected: GoogleOAuth2ClientProvider,
    private readonly domains: WorkspaceDomainsService,
  ) {}

  @Get('google')
  @Header('Cache-Control', 'private, no-store')
  @Header('Referrer-Policy', 'no-referrer')
  @UseGuards(CustomPermissionGuard)
  async googleCallback(
    @AuthWorkspace() workspace: WorkspaceEntity,
    @AuthUserWorkspaceId() userWorkspaceId: string,
    @Query('state') state: string,
    @Query('code') code: string,
    @Res() response: Response,
  ) {
    const owner = await this.store.owner(workspace.id, userWorkspaceId);
    let status: string;

    try {
      status = await this.sorting.exclusive(owner, () =>
        this.google.complete(owner, state, code),
      );
    } catch {
      status = 'failed';
    }

    return response.redirect(
      this.domains.buildWorkspaceURL({
        workspace,
        pathname: getSettingsPath(SettingsPath.MailSorting),
        searchParams: { sortera: status },
      }).href,
    );
  }

  @Post()
  @HttpCode(200)
  @Header('Cache-Control', 'private, no-store')
  @UseGuards(CustomPermissionGuard)
  async settings(
    @AuthWorkspace() workspace: WorkspaceEntity,
    @AuthUserWorkspaceId() userWorkspaceId: string,
    @Headers('content-type') contentType: string,
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    if (contentType?.split(';')[0] !== 'application/json')
      throw new ForbiddenException();
    try {
      const owner = await this.store.owner(workspace.id, userWorkspaceId);
      const run = async () => {
        if (response.destroyed || response.closed) return;
        return this.sorting.command(owner, body);
      };
      if (
        body &&
        typeof body === 'object' &&
        'action' in body &&
        (body.action === 'status' || body.action === 'history')
      )
        return await run();
      return await this.sorting.exclusive(owner, run);
    } catch (error) {
      if (response.destroyed) return;
      if (error instanceof HttpException && error.getStatus() < 500)
        throw error;
      warnFailure(
        'settings',
        error,
        typeof body === 'object' && body && 'action' in body && body.action,
      );
      throw new ServiceUnavailableException();
    }
  }

  private async mailbox(owner: MailboxOwner, accountId: string) {
    if (accountId === 'personal') {
      const connection = await this.store.load(owner);

      if (!connection) throw new ForbiddenException();

      return {
        connection,
        handle: connection.account,
        client: this.google.client(connection),
      };
    }

    const handle = await this.linkedHandle(owner, accountId);
    return {
      handle,
      client: await this.connected.getClient(accountId),
      connection: undefined,
    };
  }

  private async linkedHandle(owner: MailboxOwner, accountId: string) {
    if (!isUUID(accountId)) throw new ForbiddenException();

    const account = await this.accounts.findOne({
      where: {
        id: accountId,
        workspaceId: owner.workspaceId,
        userWorkspaceId: owner.userWorkspaceId,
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

    return account.handle;
  }

  @Post(':accountId')
  @HttpCode(200)
  @Header('Cache-Control', 'private, no-store')
  @UseGuards(CustomPermissionGuard)
  async preview(
    @AuthWorkspace() workspace: WorkspaceEntity,
    @AuthUserWorkspaceId() userWorkspaceId: string,
    @Param('accountId') accountId: string,
    @Res() response: Response,
    @Body() expected?: {
      account?: string;
      connectionId?: string;
      revision?: string;
      automatic?: boolean;
    },
  ) {
    const request = new AbortController();
    try {
      const owner = await this.store.owner(workspace.id, userWorkspaceId);
      const mailbox = await this.mailbox(owner, accountId);
      const { handle, client, connection } = mailbox;
      if (
        connection &&
        expected?.account &&
        (expected.account !== handle ||
          expected.connectionId !== connection.connectionId ||
          expected.revision !== connection.revision ||
          expected.automatic !== Boolean(connection.historyId))
      )
        throw new ConflictException();

      if (response.destroyed) return;
      response.once('close', () => {
        if (!response.writableFinished) request.abort();
      });

      const config = connection?.config;
      const cache = connection && (await this.store.answers(owner, connection));
      const ids: string[] = [];
      const inbox: string[] = [];
      let listed: string[] | undefined;
      let done = new Map<string, string[] | undefined>();
      let summary: { unasked: string[]; unread: number } | undefined;
      const write = (value: object) =>
        response.write(JSON.stringify(value) + '\n');
      await sortera(
        {
          client,
          account: handle,
          config,
          known: cache?.known,
          facts: await this.store.senderFacts(owner),
        },
        request.signal,
        async (line) => {
          if (summary) throw new SorteraError('output');
          if (!response.headersSent && 'labels' in line) {
            response.set({
              'Content-Type': 'application/x-ndjson',
              'Cache-Control': 'private, no-store, no-transform',
              'X-Accel-Buffering': 'no',
            });
            write(line);
          } else if (response.headersSent && !listed && 'ids' in line) {
            listed = line.ids;
            if (connection)
              done = await this.store.recorded(
                owner,
                listed.map((id) => ({ id })),
              );
            write({ total: listed.length });
          } else if (listed && 'mail' in line) {
            const { mail } = line;
            const { id, inInbox, evidence } = mail;
            if (!listed.includes(id) || ids.includes(id))
              throw new SorteraError('output');
            ids.push(id);
            const alreadySorted = done.has(id);
            if (inInbox && !alreadySorted) inbox.push(id);
            write({
              mail: {
                ...mail,
                alreadySorted,
                labels: done.get(id) ?? mail.labels,
                skipsInbox: !alreadySorted && mail.skipsInbox,
              },
            });
            cache?.keep(id, evidence);
          } else if (
            listed &&
            'unread' in line &&
            (!listed.length || ids.length > 0) &&
            line.unread + ids.length === listed.length
          ) {
            summary = line;
          } else throw new SorteraError('output');
        },
      );
      if (!summary || !listed || request.signal.aborted)
        throw new SorteraError('output');
      const publish = async () => {
        if (connection) {
          const current = await this.store.load(owner);
          if (
            !current ||
            current.account !== connection.account ||
            current.connectionId !== connection.connectionId ||
            current.revision !== connection.revision ||
            current.refreshToken !== connection.refreshToken
          )
            throw new SorteraError('connection changed');
        } else if ((await this.linkedHandle(owner, accountId)) !== handle)
          throw new SorteraError('connection changed');
        request.signal.throwIfAborted();
        const entries = cache?.entries;
        const data = {
          account: handle.toLowerCase(),
          historyId: connection?.historyId ?? null,
          connectionId: connection?.connectionId,
          inbox,
          ids,
        };
        const id = await this.store.remember(
          owner,
          'preview',
          data,
          undefined,
          entries,
        );
        if (request.signal.aborted) await this.store.forgetPreviews(owner, id);
        return id;
      };
      const previewId = await this.sorting.exclusive(owner, publish, 600);
      request.signal.throwIfAborted();
      write({ previewId, config, ...summary });
      response.end();
    } catch (error) {
      if (request.signal.aborted || response.destroyed) return;
      if (
        !response.headersSent &&
        error instanceof HttpException &&
        error.getStatus() < 500
      )
        throw error;
      warnFailure('preview', error);
      if (response.headersSent) {
        response.end('{"failed":true}\n');
        return;
      }
      throw new ServiceUnavailableException();
    }
  }
}
