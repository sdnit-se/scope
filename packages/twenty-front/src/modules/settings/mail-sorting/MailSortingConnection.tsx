import { t } from '@lingui/core/macro';
import { useState } from 'react';
import { IconShield, IconArrowBackUp, IconPlayerPause } from 'twenty-ui/icon';

import { type useMailSorting } from './useMailSorting';

type MailSortingConnectionProps = Pick<
  ReturnType<typeof useMailSorting>,
  'status' | 'busy' | 'run'
>;

export const MailSortingConnection = ({
  status,
  run,
  busy,
}: MailSortingConnectionProps) => {
  const [confirm, setConfirm] = useState<'undo' | 'disconnect'>();
  const account = status?.account;

  if (!account) return null;

  const { plan, automatic, canLabel, undoCount, interrupted } = status;

  if (plan) {
    return (
      <section className="setup">
        <h2>{t`Confirm sorting`}</h2>
        <p className="address">{account}</p>
        <div className="samples">
          {plan.names.map((name) => (
            <span className="tag" key={name}>
              {name}
            </span>
          ))}
        </div>
        <p>
          {t`Inbox messages selected`} <b>{plan.count}</b>
        </p>
        <p>
          {plan.future
            ? t`New inbox messages will also get labels every five minutes.`
            : t`Automatic sorting will be off.`}
        </p>
        <p className="description">{t`Sortera creates missing labels and adds them only to messages still in your inbox. Nothing is archived. You can undo the labels Sortera adds.`}</p>
        <div className="actions">
          <button
            type="button"
            disabled={busy}
            onClick={() => void run({ action: 'cancel' })}
          >{t`Cancel`}</button>
          <button
            className="primary"
            type="button"
            disabled={busy}
            onClick={() => void run({ action: 'confirm', id: plan.id })}
          >
            {plan.count ? t`Apply labels` : t`Turn on automatic sorting`}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="setup">
      <strong className="address">{account}</strong>
      <p className="connection">
        <IconShield size={16} />
        {automatic
          ? t`Automatic sorting is on`
          : canLabel
            ? t`Automatic sorting is off`
            : t`Read-only connection`}
      </p>
      {interrupted && (
        <p role="alert">{t`Sorting was interrupted and is now paused. Check your labels or undo the changes so far.`}</p>
      )}
      {confirm ? (
        <>
          <p>
            {confirm === 'undo'
              ? t`Stop sorting and remove labels Sortera added? Messages changed since then and empty labels will stay as they are.`
              : t`Disconnect Sortera? Sorting will stop and you will lose undo history. This does not change Gmail or CRM sync.`}
          </p>
          <div className="actions">
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirm(undefined)}
            >{t`Cancel`}</button>
            <button
              type="button"
              disabled={busy}
              className="primary"
              onClick={() =>
                void run({ action: confirm, account }).then(() =>
                  setConfirm(undefined),
                )
              }
            >
              {confirm === 'undo' ? t`Undo labels` : t`Disconnect Sortera`}
            </button>
          </div>
        </>
      ) : (
        <>
          {(automatic || undoCount > 0) && (
            <div className="start">
              {automatic && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void run({ action: 'stop', account })}
                >
                  <IconPlayerPause size={15} />
                  {t`Stop sorting`}
                </button>
              )}
              {undoCount > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirm('undo')}
                >
                  <IconArrowBackUp size={15} />
                  {t`Undo labels`} ({undoCount})
                </button>
              )}
            </div>
          )}
          <details>
            <summary>{t`Manage connection`}</summary>
            <p className="description">
              {canLabel
                ? t`Google granted access to manage mail. Sortera only reads mail and manages labels.`
                : t`Sortera cannot change your Gmail.`}
            </p>
            <div className="start">
              <button
                type="button"
                disabled={busy}
                onClick={() => void run({ action: 'reconnect', account })}
              >{t`Reconnect Gmail`}</button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirm('disconnect')}
              >{t`Disconnect Sortera`}</button>
            </div>
          </details>
        </>
      )}
    </section>
  );
};
