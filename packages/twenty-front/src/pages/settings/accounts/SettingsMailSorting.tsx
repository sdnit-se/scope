import { useQuery } from '@apollo/client/react';
import { t } from '@lingui/core/macro';
import { useEffect, useState } from 'react';
import { ConnectedAccountProvider, SettingsPath } from 'twenty-shared/types';
import { getSettingsPath, isDefined } from 'twenty-shared/utils';
import { IconMailCog } from 'twenty-ui/icon';

import { type ConnectedAccount } from '@/accounts/types/ConnectedAccount';
import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { clientConfigApiStatusState } from '@/client-config/states/clientConfigApiStatusState';
import { GET_MY_CONNECTED_ACCOUNTS } from '@/settings/accounts/graphql/queries/getMyConnectedAccounts';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import { SettingsSectionSkeletonLoader } from '@/settings/components/SettingsSectionSkeletonLoader';
import { getExampleReview } from '@/settings/mail-sorting/getExampleReview';
import {
  MailSortingPreview,
  type MailReview,
} from '@/settings/mail-sorting/MailSortingPreview';
import { mailSorting } from '@/settings/mail-sorting/mailSortingStyles';
import { MailSortingConnection } from '@/settings/mail-sorting/MailSortingConnection';
import {
  sortingEndpoint,
  useMailSorting,
} from '@/settings/mail-sorting/useMailSorting';

type Preview =
  | { kind: 'ready' }
  | { kind: 'reading'; request: AbortController }
  | { kind: 'failed' }
  | {
      kind: 'review';
      data: MailReview & { previewId?: string };
      source: string;
    };

const MailSorting = ({ userWorkspaceId }: { userWorkspaceId?: string }) => {
  const clientConfigApiStatus = useAtomStateValue(clientConfigApiStatusState);
  const configured =
    clientConfigApiStatus.data?.clientConfig.isMailSortingConfigured === true;
  const { data, loading, error, refetch } = useQuery<{
    myConnectedAccounts: Omit<
      ConnectedAccount,
      'messageChannels' | 'calendarChannels'
    >[];
  }>(GET_MY_CONNECTED_ACCOUNTS, {
    skip: !configured || !userWorkspaceId,
  });
  const controls = useMailSorting(configured && Boolean(userWorkspaceId));
  const { status, busy, run } = controls;
  const existing = (data?.myConnectedAccounts ?? []).filter(
    (account) =>
      account.provider === ConnectedAccountProvider.GOOGLE &&
      account.userWorkspaceId === userWorkspaceId &&
      account.scope === 'USER' &&
      !account.authFailedAt &&
      !account.archivedAt &&
      account.scopes?.includes(
        'https://www.googleapis.com/auth/gmail.readonly',
      ),
  );
  const eligible = status?.account
    ? [{ id: 'personal', handle: status.account }]
    : existing;
  const [selected, setSelected] = useState('');
  const [preview, setPreview] = useState<Preview>({ kind: 'ready' });
  const account = configured
    ? (eligible.find((item) => item.id === selected) ?? eligible[0])
    : undefined;

  const pending = preview.kind === 'reading' ? preview.request : undefined;

  useEffect(() => () => pending?.abort(), [pending]);

  const open = async () => {
    if (!isDefined(account)) return;

    const request = new AbortController();
    setPreview({ kind: 'reading', request });
    try {
      const response = await fetch(`${sortingEndpoint}/${account.id}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
        signal: request.signal,
      });

      if (!response.ok) throw new Error();

      const data: MailReview = await response.json();

      if (!Array.isArray(data.mails) || !Array.isArray(data.labels))
        throw new Error();

      if (!request.signal.aborted)
        setPreview({ kind: 'review', data, source: account.handle });
    } catch {
      if (!request.signal.aborted) setPreview({ kind: 'failed' });
    }
  };

  const feedback = (
    <>
      {busy && <p role="status">{t`Working on your request…`}</p>}
      {controls.error && (
        <div role="alert">
          {controls.error}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void run({ action: 'status' }).then((ok) => {
                if (ok) setPreview({ kind: 'ready' });
              })
            }
          >{t`Refresh status`}</button>
        </div>
      )}
    </>
  );

  if (preview.kind === 'review') {
    const { previewId } = preview.data;

    return (
      <div className={mailSorting}>
        {feedback}
        <fieldset disabled={busy}>
          <MailSortingPreview
            review={preview.data}
            source={preview.source}
            sorting={
              previewId && status?.available
                ? {
                    automatic: status.automatic,
                    savedNames: status.savedNames,
                    canLabel: status.canLabel,
                    onStart: (choices) =>
                      void run({ action: 'start', previewId, ...choices }).then(
                        (ok) => {
                          if (ok) setPreview({ kind: 'ready' });
                        },
                      ),
                  }
                : undefined
            }
            onClose={() => setPreview({ kind: 'ready' })}
          />
        </fieldset>
      </div>
    );
  }

  if (loading || (configured && userWorkspaceId && !status && !controls.error))
    return <SettingsSectionSkeletonLoader />;

  if (status?.plan) {
    return (
      <div className={mailSorting}>
        {feedback}
        <MailSortingConnection status={status} busy={busy} run={run} />
      </div>
    );
  }

  const exampleReview = getExampleReview();

  return (
    <div className={mailSorting}>
      <div className="heading">
        <div className="stamp">
          <IconMailCog size={24} />
        </div>
        <div className="title">
          <h2>{t`Organise your Gmail inbox`}</h2>
          <div className="source">{t`Start with labels. Everything stays in your inbox.`}</div>
        </div>
      </div>
      {feedback}
      {controls.notice && (
        <p className="notice" role="status">
          {controls.notice}
        </p>
      )}
      {preview.kind === 'reading' ? (
        <div className="empty">
          <p role="status">{t`Sorting a preview of your recent messages. This can take about a minute. Nothing changes in Gmail.`}</p>
          <button
            type="button"
            onClick={() => {
              preview.request.abort();
              setPreview({ kind: 'ready' });
            }}
          >{t`Cancel`}</button>
        </div>
      ) : (
        <>
          <MailSortingConnection status={status} busy={busy} run={run} />
          {!status?.account && (
            <>
              <p>{t`See suggested labels for customers, assignments, meetings and more. You can try archiving in the example.`}</p>
              <div className="samples">
                {exampleReview.labels.map((label) => (
                  <span className="tag" key={label.key} data-label={label.key}>
                    {label.name}
                  </span>
                ))}
              </div>
            </>
          )}
          {!configured ? (
            <p className="description">{t`Only the example is available in this workspace. It uses fictional messages and does not connect to Gmail.`}</p>
          ) : isDefined(error) && !status?.account ? (
            <div className="empty" role="alert">
              {t`Could not load your accounts.`}
              <button
                type="button"
                onClick={() => void refetch()}
              >{t`Try again`}</button>
            </div>
          ) : isDefined(account) ? (
            <>
              {eligible.length > 1 ? (
                <label className="adjust">
                  {t`Google account`}
                  <select
                    value={account.id}
                    onChange={(event) => {
                      setSelected(event.target.value);
                      setPreview({ kind: 'ready' });
                    }}
                  >
                    {eligible.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.handle}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                !status?.account && <strong>{account.handle}</strong>
              )}
              <p className="description">{t`When you preview, Sortera reads the headers and snippets of up to 200 recent messages and checks whether you have written to some senders. Cloudflare’s Clef model processes sender details, subject lines and snippets. No attachments are read. Nothing changes in Gmail.`}</p>
              {preview.kind === 'failed' && (
                <p role="alert">{t`Gmail preview is unavailable. Nothing changed. Try again later or use the example.`}</p>
              )}
            </>
          ) : (
            <p className="description">{t`Connect Gmail for a read-only preview. This does not start CRM sync or give access to your calendar.`}</p>
          )}
          <div className="start">
            {isDefined(account) && (
              <button
                className="primary"
                type="button"
                disabled={busy}
                onClick={() => void open()}
              >{t`Preview my messages`}</button>
            )}
            {status?.available && !status.account && (
              <button
                type="button"
                className={account ? undefined : 'primary'}
                disabled={busy}
                onClick={() => void run({ action: 'connect' })}
              >
                {account
                  ? t`Connect another Gmail for preview`
                  : t`Connect Gmail for preview`}
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              className={
                isDefined(account) || status?.available ? undefined : 'primary'
              }
              onClick={() =>
                setPreview({
                  kind: 'review',
                  data: exampleReview,
                  source: t`Example with fictional messages`,
                })
              }
            >{t`Try an example`}</button>
          </div>
        </>
      )}
    </div>
  );
};

export const SettingsMailSorting = () => {
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);

  return (
    <SettingsPageLayout
      title={t`Mail sorting`}
      links={[
        { children: t`User`, href: getSettingsPath(SettingsPath.ProfilePage) },
        { children: t`Mail sorting` },
      ]}
    >
      <SettingsPageContainer>
        <MailSorting
          key={currentWorkspaceMember?.userWorkspaceId}
          userWorkspaceId={currentWorkspaceMember?.userWorkspaceId ?? undefined}
        />
      </SettingsPageContainer>
    </SettingsPageLayout>
  );
};
