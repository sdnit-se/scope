import { t } from '@lingui/core/macro';
import { Suspense, use, useState } from 'react';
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
} from '@/settings/mail-sorting/MailSortingConnection';
import { MailSortingPreview } from '@/settings/mail-sorting/MailSortingPreview';
import { getExampleReview } from '@/settings/mail-sorting/getExampleReview';
import {
  type Controls,
  load,
  read,
  useMailSorting,
} from '@/settings/mail-sorting/useMailSorting';

import { feedback } from '@/settings/mail-sorting/mailSortingStyles';

const Mailbox = ({ controls }: { controls: Controls }) => {
  const { preview, status, setPreview } = controls;
  const review = preview
    ? use(preview.data)
    : status?.account
      ? null
      : getExampleReview();
  return review ? (
    <MailSortingPreview
      key={review.previewId}
      review={review}
      controls={controls}
    />
  ) : (
    <div className={feedback} role="alert">
      {preview
        ? t`Could not read your mail. Nothing changed in Gmail.`
        : t`Preview cancelled.`}
      <Button onClick={() => setPreview(read())}>{t`Try again`}</Button>
    </div>
  );
};

const Page = ({ initial }: { initial: ReturnType<typeof load> }) => {
  const controls = useMailSorting(use(initial));
  const { status, preview, setPreview, busy, run, notice, setDialog } =
    controls;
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
          {notice}{' '}
          {!!status?.undoCount && (
            <Button
              size="sm"
              onClick={() => setDialog('undo')}
            >{t`Undo`}</Button>
          )}
        </div>
      )}
      {status?.interrupted && (
        <div
          className={feedback}
          role="alert"
        >{t`Sorting was interrupted and is now paused. Check your labels or undo the changes so far.`}</div>
      )}
      {!status ? (
        <div className={feedback} role="alert">
          {t`Could not load sorting settings.`}
          <Button
            loading={busy}
            onClick={() => void run('status')}
          >{t`Try again`}</Button>
        </div>
      ) : status.plan ? (
        <Confirmation controls={controls} />
      ) : (
        <Suspense
          fallback={
            <div className={feedback}>
              <p>
                {t`Reading recent mail. This can take a minute. Nothing changes in Gmail.`}{' '}
                <Button
                  onClick={() => {
                    preview?.request.abort();
                    setPreview(undefined);
                  }}
                >{t`Cancel`}</Button>
              </p>
              {Array.from({ length: 14 }, (_, index) => (
                <p key={index}>
                  <Skeleton layout="block" height={24} />
                </p>
              ))}
            </div>
          }
        >
          <Mailbox controls={controls} />
        </Suspense>
      )}
      {controls.dialog && controls.dialog !== 'start' && (
        <Confirmation controls={controls} />
      )}
    </SettingsPageLayout>
  );
};

const Request = ({ enabled }: { enabled: boolean }) => {
  const [initial] = useState(() =>
    enabled ? load() : Promise.resolve({ available: false }),
  );
  return (
    <Suspense fallback={<Skeleton height={40} />}>
      <Page initial={initial} />
    </Suspense>
  );
};

export const SettingsMailSorting = () => {
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);
  const clientConfigApiStatus = useAtomStateValue(clientConfigApiStatusState);
  const enabled =
    !!currentWorkspaceMember?.userWorkspaceId &&
    !!clientConfigApiStatus.data?.clientConfig.isMailSortingConfigured;
  return (
    <Request
      key={String(currentWorkspaceMember?.userWorkspaceId) + enabled}
      enabled={enabled}
    />
  );
};
