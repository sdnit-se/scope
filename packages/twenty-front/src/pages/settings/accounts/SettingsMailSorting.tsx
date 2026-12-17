import { t } from '@lingui/core/macro';
import { SettingsPath } from 'twenty-shared/types';
import { getSettingsPath } from 'twenty-shared/utils';
import { Button, Skeleton } from 'twenty-ui/primitives';
import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { clientConfigApiStatusState } from '@/client-config/states/clientConfigApiStatusState';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import {
  AccountMenu,
  Confirmation,
  IncomingMailButton,
} from '@/settings/mail-sorting/MailSortingConnection';
import { MailSortingPreview } from '@/settings/mail-sorting/MailSortingPreview';
import { MailSortingHistory } from '@/settings/mail-sorting/MailSortingHistory';
import { getExampleReview } from '@/settings/mail-sorting/getExampleReview';
import { useMailSorting } from '@/settings/mail-sorting/useMailSorting';
import { feedback } from '@/settings/mail-sorting/mailSortingStyles';

const Page = ({ enabled }: { enabled: boolean }) => {
  const controls = useMailSorting(enabled ? undefined : { available: false });
  const { status, preview, notice, retry, dialog } = controls;
  if (status === undefined) return <Skeleton height={40} />;
  const review = status?.account ? preview : getExampleReview();
  const incoming = <IncomingMailButton controls={controls} />;
  const active = status?.automatic
    ? t`Sorting new mail every five minutes. You can close Scope.`
    : '';
  return (
    <SettingsPageLayout
      title={t`Mail sorting`}
      links={[
        { children: t`User`, href: getSettingsPath(SettingsPath.ProfilePage) },
        { children: t`Mail sorting` },
      ]}
      actionButton={<AccountMenu controls={controls} />}
    >
      {notice && (
        <div className={feedback} role="status">
          {notice}
        </div>
      )}
      {status?.interrupted && (
        <div
          className={feedback}
          role="alert"
        >{t`Sorting was interrupted and is now paused. Check your labels or undo the changes so far.`}</div>
      )}
      {status?.account && !status.plan && review !== 'history' && (
        <div className={feedback}>
          <Button
            size="sm"
            disabled={controls.busy}
            onClick={controls.showHistory}
          >
            {t`Back to sorting history`}
          </Button>
        </div>
      )}
      {!status || review === null || review === 'cancelled' ? (
        <div className={feedback} role="alert">
          {!status
            ? t`Could not load sorting settings.`
            : review === 'cancelled'
              ? t`Preview cancelled.`
              : status.automatic
                ? t`Could not load the preview.`
                : t`Could not read your mail. Nothing changed in Gmail.`}
          {active && <p>{active}</p>}
          {incoming}
          <Button disabled={controls.busy} onClick={retry}>
            {review === null ? t`Refresh` : t`Try again`}
          </Button>
        </div>
      ) : status.plan ? null : review === 'history' ? (
        <MailSortingHistory
          key={status.connectionId ?? status.account}
          controls={controls}
        />
      ) : review === 'refresh' ? (
        <div className={feedback}>
          {active}
          {incoming}
          <Button disabled={controls.busy} onClick={retry}>{t`Refresh`}</Button>
        </div>
      ) : review ? (
        <MailSortingPreview review={review} controls={controls} />
      ) : (
        <div className={feedback} aria-busy="true">
          {active}
          {incoming}
          <Button onClick={controls.cancelRead}>{t`Cancel`}</Button>
          {Array.from({ length: 10 }, (_, index) => (
            <Skeleton key={index} render={<p />} height={28} />
          ))}
        </div>
      )}
      {(status?.plan || (dialog && dialog !== 'start')) && (
        <Confirmation controls={controls} />
      )}
    </SettingsPageLayout>
  );
};

export const SettingsMailSorting = () => {
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);
  const { data } = useAtomStateValue(clientConfigApiStatusState);
  const id = currentWorkspaceMember?.userWorkspaceId;
  const enabled = !!id && !!data?.clientConfig.isMailSortingConfigured;
  return <Page key={String(id) + enabled} enabled={enabled} />;
};
