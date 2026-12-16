import { confirmation } from './mailSortingStyles';
import { t } from '@lingui/core/macro';
import { useState } from 'react';
import { Button, Checkbox, Dialog } from 'twenty-ui/primitives';
import { Dropdown } from 'twenty-ui/components';
import { IconChevronDown } from 'twenty-ui/icon';
import { type Controls, type Mail } from './useMailSorting';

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
    t`Only mail still in your inbox changes. Nothing is sent or deleted.`,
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
        {status.account}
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

type ConfirmationProps = {
  controls: Controls;
  choices?: Mail[];
  input?: object;
};
export const Confirmation = ({
  controls: { status, dialog, setDialog, run, busy },
  choices = [],
  input,
}: ConfirmationProps) => {
  const [include, setInclude] = useState(choices.length > 0);
  const [future, setFuture] = useState(true);
  const plan = status?.plan;
  const action = plan ? 'start' : dialog;
  if (!action) return null;
  const [title, description] = actions()[action];
  const count = plan?.count ?? choices.length;
  const leaving =
    plan?.leaving ?? choices.filter((item) => item.skipsInbox).length;
  const start = action === 'start';
  const cancel = () => (plan ? void run('cancel') : setDialog(undefined));
  const confirm = () =>
    plan
      ? run('confirm', { id: plan.id })
      : run(action, start ? { ...input, include, future } : {});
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
                {description}
                {start && (
                  <>
                    <p>
                      <label>
                        <Checkbox
                          checked={plan ? count > 0 : include}
                          disabled={!!plan || !count || busy}
                          onCheckedChange={setInclude}
                        />{' '}
                        {t`Label inbox messages now (${count})`}
                      </label>
                    </p>
                    {(plan ? count > 0 : include) && (
                      <p>
                        {leaving
                          ? t`${leaving} will leave the inbox and stay under their labels.`
                          : t`They all stay in the inbox.`}
                      </p>
                    )}
                    <p>
                      <label>
                        <Checkbox
                          checked={plan?.future ?? future}
                          disabled={!!plan || busy}
                          onCheckedChange={setFuture}
                        />{' '}
                        {t`Keep sorting new mail every five minutes`}
                      </label>
                    </p>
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
