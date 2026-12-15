import { t } from '@lingui/core/macro';
import { useState } from 'react';
import { IconShield } from 'twenty-ui/icon';

export type SortingChoices = {
  names: Record<string, string>;
  choices: { id: string; label: string }[];
  future: boolean;
};

export type SortingOptions = {
  automatic?: boolean;
  savedNames?: Record<string, string>;
  canLabel: boolean;
  onStart: (choices: SortingChoices) => void;
};

type MailSortingStartProps = SortingOptions &
  Omit<SortingChoices, 'future'> & { invalid: boolean };

export const MailSortingStart = ({
  automatic,
  canLabel,
  onStart,
  names,
  choices,
  invalid,
}: MailSortingStartProps) => {
  const [open, setOpen] = useState(false);
  const [include, setInclude] = useState(true);
  const [future, setFuture] = useState(Boolean(automatic));

  if (!open) {
    return (
      <div className="notice">
        <IconShield size={17} />
        <span>{t`This is a preview. Nothing has changed in Gmail.`}</span>
        <button type="button" className="primary" onClick={() => setOpen(true)}>
          {automatic ? t`Update sorting` : t`Start sorting`}
        </button>
      </div>
    );
  }

  return (
    <section className="setup" aria-label={t`What to label`}>
      <strong>{t`What to label`}</strong>
      <label className="check">
        <input
          type="checkbox"
          checked={include && choices.length > 0}
          disabled={!choices.length}
          onChange={(event) => setInclude(event.target.checked)}
        />
        {t`Messages in this preview that are still in my inbox`} (
        {choices.length})
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={future}
          onChange={(event) => setFuture(event.target.checked)}
        />
        {t`Automatically label new inbox mail`}
      </label>
      {!choices.length && !future && (
        <p role="status">{t`There are no new labels to apply in this preview. You can still turn on automatic sorting for new mail.`}</p>
      )}
      <p className="description">{t`Sortera only adds labels. It never sends, archives or deletes mail. You can undo the labels Sortera adds.`}</p>
      {future && (
        <p className="description">{t`Every five minutes, Clef will process new senders, subjects and snippets. Your label names and enabled categories apply to new mail. Individual corrections only apply to this preview.`}</p>
      )}
      {automatic && !future && (
        <p role="status">{t`This will stop automatic sorting.`}</p>
      )}
      {!canLabel && (
        <p className="description">{t`Google asks for permission to manage mail, including sending. Sortera only uses it to read mail and manage labels. You will confirm before anything changes.`}</p>
      )}
      {invalid && (
        <p role="alert">{t`Give each label a different name without slashes.`}</p>
      )}
      {!Object.keys(names).length && (
        <p role="alert">{t`Turn on at least one label to start.`}</p>
      )}
      <div className="actions">
        <button
          type="button"
          onClick={() => setOpen(false)}
        >{t`Cancel`}</button>
        <button
          type="button"
          className="primary"
          disabled={
            invalid ||
            !Object.keys(names).length ||
            (!future && (!include || !choices.length))
          }
          onClick={() =>
            onStart({ names, choices: include ? choices : [], future })
          }
        >
          {canLabel ? t`Review changes` : t`Continue to Google`}
        </button>
      </div>
    </section>
  );
};
