import { createElement } from 'react';

import {
  BillingSubscriptionRenewingEmail,
  BillingTrialConvertingEmail,
  BillingTrialEndingEmail,
  CleanSuspendedWorkspaceEmail,
  PasswordResetLinkEmail,
  PasswordUpdateNotifyEmail,
  SendApprovedAccessDomainValidation,
  SendEmailVerificationLinkEmail,
  SendInviteLinkEmail,
  ServerAdminAccessChangedEmail,
  TwoFactorAuthenticationRecoveryCodeIssuedEmail,
  TwoFactorAuthenticationResetEmail,
  WarnSuspendedWorkspaceEmail,
  EmailRenderError,
  renderEmail,
} from 'twenty-emails';

const SERVER_URL = 'https://crm.example.com';
const WORKSPACE = { name: 'Acme Inc', logo: undefined };
const SENDER = {
  email: 'tim@example.com',
  firstName: 'Tim',
  lastName: 'Apple',
};

const TEMPLATES = [
  {
    name: 'BillingSubscriptionRenewingEmail',
    element: BillingSubscriptionRenewingEmail({
      userName: 'Tim',
      workspaceDisplayName: 'Acme Inc',
      renewsAt: new Date('2026-01-01'),
      link: `${SERVER_URL}/settings/billing`,
      locale: 'en',
    }),
    expectedContent: `${SERVER_URL}/settings/billing`,
  },
  {
    name: 'BillingTrialConvertingEmail',
    element: BillingTrialConvertingEmail({
      userName: 'Tim',
      workspaceDisplayName: 'Acme Inc',
      trialEndsAt: new Date('2026-01-01'),
      interval: 'month',
      link: `${SERVER_URL}/settings/billing`,
      locale: 'en',
    }),
    expectedContent: `${SERVER_URL}/settings/billing`,
  },
  {
    name: 'BillingTrialEndingEmail',
    element: BillingTrialEndingEmail({
      userName: 'Tim',
      workspaceDisplayName: 'Acme Inc',
      trialEndsAt: new Date('2026-01-01'),
      dataRetentionDays: 30,
      link: `${SERVER_URL}/settings/billing`,
      locale: 'en',
    }),
    expectedContent: `${SERVER_URL}/settings/billing`,
  },
  {
    name: 'CleanSuspendedWorkspaceEmail',
    element: CleanSuspendedWorkspaceEmail({
      serverUrl: SERVER_URL,
      daysSinceInactive: 30,
      userName: 'Tim',
      workspaceDisplayName: 'Acme Inc',
      locale: 'en',
    }),
    expectedContent: 'Acme Inc',
  },
  {
    name: 'PasswordResetLinkEmail',
    element: PasswordResetLinkEmail({
      duration: '5 minutes',
      hasPassword: true,
      link: `${SERVER_URL}/reset-password`,
      locale: 'en',
    }),
    expectedContent: `${SERVER_URL}/reset-password`,
  },
  {
    name: 'PasswordUpdateNotifyEmail',
    element: PasswordUpdateNotifyEmail({
      userName: 'Tim',
      email: 'tim@example.com',
      link: SERVER_URL,
      locale: 'en',
    }),
    expectedContent: 'tim@example.com',
  },
  {
    name: 'SendApprovedAccessDomainValidation',
    element: SendApprovedAccessDomainValidation({
      link: `${SERVER_URL}/validate-approved-access-domain`,
      domain: 'acme.com',
      workspace: WORKSPACE,
      sender: SENDER,
      serverUrl: SERVER_URL,
      locale: 'en',
    }),
    expectedContent: `${SERVER_URL}/validate-approved-access-domain`,
  },
  {
    name: 'SendEmailVerificationLinkEmail',
    element: SendEmailVerificationLinkEmail({
      link: `${SERVER_URL}/verify-email`,
      locale: 'en',
    }),
    expectedContent: `${SERVER_URL}/verify-email`,
  },
  {
    name: 'SendInviteLinkEmail',
    element: SendInviteLinkEmail({
      link: `${SERVER_URL}/invite/token`,
      workspace: WORKSPACE,
      sender: SENDER,
      serverUrl: SERVER_URL,
      locale: 'en',
    }),
    expectedContent: `${SERVER_URL}/invite/token`,
  },
  {
    name: 'ServerAdminAccessChangedEmail',
    element: ServerAdminAccessChangedEmail({
      serverUrl: SERVER_URL,
      actorName: 'Tim',
      targetName: 'Jony',
      targetEmail: 'jony@example.com',
      canAccessFullAdminPanel: true,
      canImpersonate: false,
      locale: 'en',
    }),
    expectedContent: 'jony@example.com',
  },
  {
    name: 'TwoFactorAuthenticationRecoveryCodeIssuedEmail',
    element: TwoFactorAuthenticationRecoveryCodeIssuedEmail({
      serverUrl: SERVER_URL,
      actorName: 'Tim',
      workspaceDisplayName: 'Acme Inc',
      expiresAt: new Date('2026-01-01'),
      locale: 'en',
    }),
    expectedContent: 'Acme Inc',
  },
  {
    name: 'TwoFactorAuthenticationResetEmail',
    element: TwoFactorAuthenticationResetEmail({
      serverUrl: SERVER_URL,
      workspaceDisplayName: 'Acme Inc',
      locale: 'en',
    }),
    expectedContent: 'Acme Inc',
  },
  {
    name: 'WarnSuspendedWorkspaceEmail',
    element: WarnSuspendedWorkspaceEmail({
      daysSinceInactive: 30,
      inactiveDaysBeforeDelete: 60,
      userName: 'Tim',
      workspaceDisplayName: 'Acme Inc',
      link: `${SERVER_URL}/settings/billing`,
      locale: 'en',
    }),
    expectedContent: `${SERVER_URL}/settings/billing`,
  },
];

// Transactional emails went out with an empty body for a month without a single
// test noticing, because every email spec mocks the renderer (#23307). These
// specs run the real render path instead.
describe('email templates rendering', () => {
  // render() resolves through a streaming scheduler that never advances under
  // the globally enabled fake timers.
  beforeAll(() => {
    jest.useRealTimers();
  });

  afterAll(() => {
    jest.useFakeTimers();
  });

  it.each(TEMPLATES)(
    'should render $name to a complete HTML body',
    async ({ element, expectedContent }) => {
      const html = await renderEmail(element);

      expect(html).not.toContain('<!--$!-->');
      expect(html).not.toContain('<template></template>');
      expect(html).toContain('</html>');
      expect(html).toContain(expectedContent);
      expect(html).toContain(`src="${SERVER_URL}/images/scope/icon-192.png"`);
      expect(html).toContain(`href="${SERVER_URL}"`);
      expect(html).toContain('https://github.com/sdnit-se/scope');
      expect(html).not.toMatch(/twenty/i);
    },
  );

  it.each(TEMPLATES)(
    'should render $name to a non-empty plain text body',
    async ({ element }) => {
      const text = await renderEmail(element, { plainText: true });

      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toContain('<');
      expect(text).toContain('Scope');
      expect(text).not.toMatch(/twenty/i);
    },
  );

  it('keeps the workspace identity alongside the product logo in invitations', async () => {
    const html = await renderEmail(
      SendInviteLinkEmail({
        link: 'https://team.example.com/invite/token',
        serverUrl: SERVER_URL,
        workspace: { name: 'Twenty Oaks', logo: '/images/oaks.png' },
        sender: SENDER,
        locale: 'en',
      }),
    );

    expect(html).toContain('Join your team on Scope');
    expect(html).toContain('Twenty Oaks');
    expect(html).toContain(`src="${SERVER_URL}/files/images/oaks.png"`);
  });

  it('should render translated content for a non-english locale', async () => {
    const html = await renderEmail(
      PasswordResetLinkEmail({
        duration: '5 minutes',
        hasPassword: true,
        link: `${SERVER_URL}/reset-password`,
        locale: 'fr-FR',
      }),
    );

    expect(html).toContain('mot de passe');
  });
});

describe('renderEmail guard', () => {
  beforeAll(() => {
    jest.useRealTimers();
  });

  afterAll(() => {
    jest.useFakeTimers();
  });

  // @react-email/render 1.x turned a throw into `<!--$!--><template></template>`
  // and resolved, so the send went out blank. Whatever the renderer does, a
  // failed render must never reach the recipient as an empty email.
  it('should reject rather than resolve a blank body when a component throws', async () => {
    const ThrowingComponent = () => {
      throw new Error('boom');
    };

    await expect(renderEmail(createElement(ThrowingComponent))).rejects.toThrow(
      /boom|Email template/,
    );
  });

  it('should throw EmailRenderError when a template produces no text body', async () => {
    const EmptyComponent = () => null;

    await expect(
      renderEmail(createElement(EmptyComponent), { plainText: true }),
    ).rejects.toThrow(EmailRenderError);
  });
});
