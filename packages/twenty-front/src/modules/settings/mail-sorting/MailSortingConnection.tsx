import { accountName, confirmation } from './mailSortingStyles';
import { t } from '@lingui/core/macro';
import { useState } from 'react';
import { Button, Checkbox, Dialog } from 'twenty-ui/primitives';
import { Dropdown } from 'twenty-ui/components';
import { IconChevronDown } from 'twenty-ui/icon';
import { defaultLabels } from './getExampleReview';
import { type Controls, type Mail, type Review } from './useMailSorting';

const actions = () => ({
  stop: [
    t`Pause sorting`,
    t`New mail will stay as it arrives. Existing labels stay in Gmail.`,
  ],
  undo: [
    t`Undo sorting`,
    t`Pause sorting, remove added labels and return mail to your inbox? Messages you moved back or relabelled stay as they are.`,
  ],
  reconnect: [
    t`Reconnect Gmail`,
    t`Choose the same Google account and allow access again.`,
  ],
  disconnect: [
    t`Disconnect Gmail`,
    t`Sorting will stop and you will lose undo history. This does not change Gmail or CRM sync.`,
  ],
  start: [
    t`Turn on sorting`,
    t`Scope checks for new mail every five minutes, even when you close it.`,
  ],
});

export const AccountMenu = ({
  controls: { status, setDialog, busy },
}: {
  controls: Controls;
}) =>
  status?.account && (
    <Dropdown.Root type="menu">
      <Dropdown.Trigger
        render={
          <Button disabled={busy} size="sm" endIcon={<IconChevronDown />} />
        }
      >
        <span className={accountName} title={status.account}>
          {status.account}
        </span>
      </Dropdown.Trigger>
      <Dropdown.Content align="end">
        {(['stop', 'undo', 'reconnect', 'disconnect'] as const).map((action) =>
          (action === 'stop' && !status.automatic) ||
          (action === 'undo' && !status.undoCount) ? null : (
            <Dropdown.ActionItem key={action} onClick={() => setDialog(action)}>
              {actions()[action][0]}
            </Dropdown.ActionItem>
          ),
        )}
      </Dropdown.Content>
    </Dropdown.Root>
  );

export const IncomingMailButton = ({ controls }: { controls: Controls }) => {
  const { status, setDialog, busy } = controls;
  if (!status?.account || !status.available || status.automatic || status.plan)
    return null;
  return (
    <Button
      variant="solid"
      color="accent"
      disabled={busy}
      onClick={() => setDialog('incoming')}
    >
      {t`Sort new mail`}
    </Button>
  );
};

type ConfirmationProps = {
  controls: Controls;
  choices?: Mail[];
  input?: { config: NonNullable<Review['config']> };
};
export const Confirmation = ({
  controls: { status, dialog, setDialog, run, busy },
  choices = [],
  input,
}: ConfirmationProps) => {
  const [include, setInclude] = useState(false);
  const [future, setFuture] = useState(true);
  const plan = status?.plan;
  const action = plan || dialog === 'incoming' ? 'start' : dialog;
  if (!action) return null;
  const [title, description] = actions()[action];
  const count = plan?.count ?? choices.length;
  const leaving =
    plan?.leaving ?? choices.filter((item) => item.skipsInbox).length;
  const start = action === 'start';
  const config = input?.config ?? status?.config ?? { labels: defaultLabels() };
  const moving = config.labels
    .filter((l) => l.on && l.action === 'skipInbox')
    .map((l) => l.name)
    .join(', ');
  const newMail = plan?.future ?? future;
  const inbox = plan ? count > 0 : include;
  const cancel = () => (plan ? void run('cancel') : setDialog(undefined));
  const confirm = () => {
    if (plan) return run('confirm', { id: plan.id });
    if (!start) return run(action);
    if (include) return run('start', { ...input, include, future });
    return run('incoming', { config, connectionId: status?.connectionId });
  };
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) cancel();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Viewport>
          <div className={confirmation}>
            <Dialog.Popup>
              <Dialog.Header>
                <Dialog.Title>{title}</Dialog.Title>
                <Dialog.Description>{status?.account}</Dialog.Description>
              </Dialog.Header>
              <Dialog.Body>
                {!start && description}
                {start && (
                  <>
                    {count > 0 && !plan && (
                      <p>
                        <label>
                          <Checkbox
                            checked={future}
                            disabled={busy}
                            onCheckedChange={setFuture}
                          />
                          {t`Sort new mail`}
                        </label>
                      </p>
                    )}
                    {newMail && (
                      <>
                        <p>{description}</p>
                        <p>
                          {moving
                            ? t`Mail labelled ${moving} may leave your inbox. Replies and starred mail stay.`
                            : t`New mail gets labels and stays in your inbox.`}
                        </p>
                      </>
                    )}
                    {count > 0 && (
                      <p>
                        <label>
                          <Checkbox
                            checked={inbox}
                            disabled={!!plan || busy}
                            onCheckedChange={setInclude}
                          />{' '}
                          {t`Label inbox messages now (${count})`}
                        </label>
                      </p>
                    )}
                    {inbox ? (
                      <p>
                        {leaving
                          ? t`${leaving} will leave the inbox and stay under their labels.`
                          : t`They all stay in the inbox.`}
                      </p>
                    ) : (
                      <p>{t`Existing mail stays as it is.`}</p>
                    )}
                    {!status?.canLabel && (
                      <Dialog.Description>{t`Google asks for permission to manage mail, including sending. Sortera only reads mail and manages labels. You will confirm before anything changes.`}</Dialog.Description>
                    )}
                  </>
                )}
              </Dialog.Body>
              <Dialog.Footer>
                <Button disabled={busy} onClick={cancel}>{t`Cancel`}</Button>
                <Button
                  variant="solid"
                  color="accent"
                  disabled={start && !plan && !include && !future}
                  loading={busy}
                  onClick={() => void confirm()}
                >
                  {start
                    ? status?.canLabel
                      ? t`Turn on`
                      : t`Continue to Google`
                    : title}
                </Button>
              </Dialog.Footer>
            </Dialog.Popup>
          </div>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
