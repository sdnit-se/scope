import { t } from '@lingui/core/macro';
import { Suspense, use, useEffect, useState } from 'react';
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
  type Review,
  load,
  read,
  useMailSorting,
} from '@/settings/mail-sorting/useMailSorting';

import { feedback } from '@/settings/mail-sorting/mailSortingStyles';

const Mailbox = ({ controls }: { controls: Controls }) => {
  const { preview, status, setPreview } = controls;
  const [full, setFull] = useState<Review | null>();
  useEffect(() => {
    if (preview) void preview.data.then(setFull);
  }, [preview]);
  const review = preview
    ? full === undefined
      ? (use(preview.first) ?? use(preview.data))
      : full
    : status?.account
      ? null
      : getExampleReview();
  return review ? (
    <MailSortingPreview review={review} controls={controls} />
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
  const { status, preview, busy, run, notice } = controls;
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
              {t`Reading recent mail. This can take a minute. Nothing changes in Gmail.`}
              <Button onClick={controls.cancelRead}>{t`Cancel`}</Button>
              <Skeleton layout="block" height={32} />
            </div>
          }
        >
          <Mailbox key={preview?.id} controls={controls} />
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
