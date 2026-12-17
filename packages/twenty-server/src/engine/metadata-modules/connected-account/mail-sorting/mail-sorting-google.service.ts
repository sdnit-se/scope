import {
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import { Auth, google } from 'googleapis';
import { ApiPath } from 'twenty-shared/types';

import { TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';
import {
  type MailboxOwner,
  MailSortingStore,
  type SortingConnection,
  type SortingPlan,
} from './mail-sorting.store';

export const SORTING_PATH = `${ApiPath.Rest}/metadata/mail-sorting`;

const gmailScope = (access: SortingConnection['scope']) =>
  `https://www.googleapis.com/auth/gmail.${access}`;

export const gmailProfile = async (
  client: Auth.OAuth2Client,
  expected?: string,
) => {
  const { data } = await google
    .gmail({ version: 'v1', auth: client })
    .users.getProfile({ userId: 'me' });
  const account = data.emailAddress?.toLowerCase();

  if (!account || (expected && account !== expected.toLowerCase())) {
    throw new ForbiddenException();
  }

  return { account, historyId: data.historyId };
};

@Injectable()
export class MailSortingGoogleService {
  constructor(
    private readonly config: TwentyConfigService,
    private readonly store: MailSortingStore,
  ) {}

  get available() {
    return Boolean(
      this.config.get('AUTH_GOOGLE_CLIENT_ID') &&
      this.config.get('AUTH_GOOGLE_CLIENT_SECRET') &&
      process.env.SORTERA_ACCOUNT_ID &&
      process.env.SORTERA_TOKEN_FILE,
    );
  }

  client(connection?: SortingConnection) {
    if (!this.available) throw new ServiceUnavailableException();

    const client = new google.auth.OAuth2({
      clientId: this.config.get('AUTH_GOOGLE_CLIENT_ID'),
      clientSecret: this.config.get('AUTH_GOOGLE_CLIENT_SECRET'),
      redirectUri: new URL(
        `/${SORTING_PATH}/google`,
        this.config.get('SERVER_URL'),
      ).href,
      transporterOptions: { fetchImplementation: fetch },
    });

    if (connection)
      client.setCredentials({ refresh_token: connection.refreshToken });

    return client;
  }

  async authorize(
    owner: MailboxOwner,
    connection?: SortingConnection,
    plan?: Omit<SortingPlan, 'id'>,
  ) {
    const client = this.client();
    const scope = plan ? 'modify' : (connection?.scope ?? 'readonly');
    const account = plan?.account ?? connection?.account;
    const { codeVerifier, codeChallenge } =
      await client.generateCodeVerifierAsync();
    const state = await this.store.remember(owner, 'consent', {
      verifier: codeVerifier,
      account,
      connectionId: connection?.connectionId,
      revision: connection?.revision,
      plan,
      scope,
    });

    return {
      url: client.generateAuthUrl({
        state,
        scope: [gmailScope(scope)],
        login_hint: account,
        access_type: 'offline',
        prompt: 'consent',
        include_granted_scopes: false,
        code_challenge_method: Auth.CodeChallengeMethod.S256,
        code_challenge: codeChallenge,
      }),
    };
  }

  async complete(owner: MailboxOwner, state: string, code: string) {
    const consent = await this.store.recall(owner, 'consent');

    if (!consent || consent.id !== state) throw new ForbiddenException();

    await this.store.recall(owner, 'consent', true);
    if (!code) return 'cancelled';

    const existing = await this.store.load(owner);
    if (
      existing?.account !== consent.account ||
      existing?.connectionId !== consent.connectionId ||
      existing?.revision !== consent.revision
    )
      throw new ForbiddenException();

    const client = this.client();
    const { tokens } = await client.getToken({
      code,
      codeVerifier: consent.verifier,
    });

    if (
      !tokens.refresh_token ||
      !tokens.access_token ||
      tokens.scope?.trim() !== gmailScope(consent.scope)
    ) {
      throw new ForbiddenException();
    }

    client.setCredentials(tokens);
    const { account } = await gmailProfile(client, consent.account);
    const revision = randomUUID();
    await this.store.save(owner, {
      ...existing,
      account,
      scope: consent.scope,
      connectionId: randomUUID(),
      revision,
      refreshToken: tokens.refresh_token,
    });
    if (consent.plan) {
      await this.store.remember(owner, 'plan', { ...consent.plan, revision });
      return 'ready';
    }

    return 'connected';
  }
}
