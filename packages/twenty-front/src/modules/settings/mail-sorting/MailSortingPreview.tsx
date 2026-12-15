import { t } from '@lingui/core/macro';
import { useState } from 'react';
import {
  IconAdjustments,
  IconArchive,
  IconChevronDown,
  IconInbox,
  IconSearch,
  IconShield,
  IconX,
} from 'twenty-ui/icon';

import { MailSortingStart, type SortingOptions } from './MailSortingStart';
import { mailSorting } from './mailSortingStyles';

type SortingLabel = {
  key: string;
  name: string;
  description: string;
  canArchive: boolean;
};

type Mail = {
  id: string;
  from: string;
  subject: string;
  date: string;
  inInbox: boolean;
  alreadySorted?: boolean;
  label: string | null;
  outcome: 'labelled' | 'alone' | 'undecided';
  held:
    | 'now'
    | 'asked'
    | 'money'
    | 'known'
    | 'internal'
    | 'reply'
    | 'unproven'
    | 'starred'
    | 'outside'
    | null;
  canArchive: boolean;
};

export type MailReview = { labels: SortingLabel[]; mails: Mail[] };

type MailSortingPreviewProps = {
  review: MailReview;
  source: string;
  onClose?: () => void;
  sorting?: SortingOptions;
};

const reasonToKeep = (mail: Mail) => {
  if (!mail.inInbox) return t`Already outside the inbox.`;
  if (mail.held === 'now') return t`You may need to see this right away.`;
  if (mail.held === 'asked')
    return t`Someone may be asking you to do something.`;
  if (mail.held === 'money') return t`This may concern a payment.`;
  if (mail.held === 'known') return t`You know this sender.`;
  if (mail.held === 'internal') return t`This came from your own organisation.`;
  if (mail.held === 'reply')
    return t`Replies stay in the inbox, even when a service delivers them.`;
  if (mail.held === 'starred') return t`You starred this message.`;
  if (mail.held === 'unproven')
    return t`Not enough evidence to archive this safely.`;
  if (mail.outcome === 'undecided')
    return t`No clear match. You can try a label below.`;
  return t`Stays in the inbox.`;
};

export const MailSortingPreview = ({
  review,
  source,
  onClose,
  sorting,
}: MailSortingPreviewProps) => {
  const [names, setNames] = useState<Record<string, string>>(
    sorting?.savedNames ?? {},
  );
  const [actions, setActions] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      review.labels
        .filter(
          (label) => sorting?.savedNames && !sorting.savedNames[label.key],
        )
        .map((label) => [label.key, 'off']),
    ),
  );
  const [corrections, setCorrections] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);

  const { mails } = review;
  const labels = review.labels.map((label) => {
    const name = names[label.key]?.trim() || label.name;
    const duplicate =
      name !== label.name &&
      review.labels.some(
        (other) =>
          other.key !== label.key &&
          [other.name, names[other.key]?.trim()].some(
            (value) => value?.toLocaleLowerCase() === name.toLocaleLowerCase(),
          ),
      );
    return {
      ...label,
      original: label.name,
      name: duplicate ? label.name : name,
      duplicate,
    };
  });

  if (mails.length === 0 && !sorting) {
    return (
      <div className={mailSorting}>
        <h2>{source}</h2>
        <p role="status">{t`No recent messages to preview. Nothing has changed in Gmail.`}</p>
        {onClose && (
          <button type="button" onClick={onClose}>{t`Close preview`}</button>
        )}
      </div>
    );
  }

  const rows = mails.map((mail) => {
    const key = corrections[mail.id] ?? mail.label;
    const label = labels.find(
      (item) => item.key === key && actions[key] !== 'off',
    );
    const archive =
      label?.canArchive &&
      label.key === mail.label &&
      mail.canArchive &&
      mail.inInbox &&
      !mail.held &&
      actions[label.key] === 'archive';
    const unsure =
      mail.outcome === 'undecided' && corrections[mail.id] === undefined;
    return { mail, label, archive, unsure };
  });
  const archived = rows.filter((row) => row.archive).length;
  const uncertain = rows.filter((row) => row.unsure).length;
  const unlabelled = rows.filter((row) => !row.label).length;
  const search = query.trim().toLocaleLowerCase();
  const shown = rows.filter(
    ({ mail, label, archive, unsure }) =>
      (filter === 'all' ||
        (filter === 'archive' && archive) ||
        (filter === 'none' && !label) ||
        (filter === 'unsure' && unsure) ||
        label?.key === filter) &&
      [mail.from, mail.subject].some((value) =>
        value.toLocaleLowerCase().includes(search),
      ),
  );
  const clearFilter = () => {
    setFilter('all');
    setQuery('');
  };

  return (
    <div className={mailSorting}>
      <div className="heading">
        <div className="stamp">
          <IconInbox size={24} />
        </div>
        <div className="title">
          <h2>{t`Preview`}</h2>
          <div className="source">{source}</div>
        </div>
        {onClose && (
          <button
            type="button"
            className="dismiss"
            aria-label={t`Close preview`}
            title={t`Close preview`}
            onClick={onClose}
          >
            <IconX size={18} />
          </button>
        )}
        <button
          type="button"
          className="edit"
          aria-expanded={editing}
          onClick={() => setEditing(!editing)}
        >
          <IconAdjustments size={17} />
          {editing ? t`Done` : t`Customise labels`}
        </button>
      </div>
      {sorting ? (
        <MailSortingStart
          automatic={sorting.automatic}
          canLabel={sorting.canLabel}
          onStart={sorting.onStart}
          invalid={labels.some(
            (label) => label.duplicate || label.name.includes('/'),
          )}
          names={Object.fromEntries(
            labels
              .filter((label) => actions[label.key] !== 'off')
              .map((label) => [label.key, label.name]),
          )}
          choices={rows.flatMap(({ mail, label }) =>
            mail.inInbox && !mail.alreadySorted && label
              ? [{ id: mail.id, label: label.key }]
              : [],
          )}
        />
      ) : (
        <p className="notice">
          <IconShield size={17} />
          {t`Nothing changes in Gmail. Your choices only affect this preview.`}
        </p>
      )}
      {editing && (
        <section aria-label={t`Label settings`} className="preferences">
          <p>{t`Try your own label names and choose what happens to each kind of message. Clear a name to restore the original.`}</p>
          {labels.map((label) => {
            const count = mails.filter(
              (mail) =>
                mail.label === label.key &&
                mail.canArchive &&
                (corrections[mail.id] ?? mail.label) === label.key,
            ).length;
            return (
              <div key={label.key} className="choice">
                <span>
                  <input
                    className="tag"
                    data-label={label.key}
                    aria-label={[t`Label name`, label.original].join(' ')}
                    aria-invalid={label.duplicate}
                    placeholder={label.original}
                    maxLength={32}
                    autoComplete="off"
                    value={names[label.key] ?? label.original}
                    onChange={(event) =>
                      setNames({ ...names, [label.key]: event.target.value })
                    }
                  />
                  {label.duplicate && (
                    <span
                      role="alert"
                      className="description"
                    >{t`That name is taken. The original name is still in use.`}</span>
                  )}
                  <span className="description">{label.description}</span>
                </span>
                <select
                  aria-label={label.name}
                  value={actions[label.key] ?? 'label'}
                  onChange={(event) => {
                    setActions({ ...actions, [label.key]: event.target.value });
                    clearFilter();
                  }}
                >
                  <option value="label">{t`Label only`}</option>
                  {!sorting && label.canArchive && (
                    <option value="archive">
                      {t`Label and archive`} ({count})
                    </option>
                  )}
                  <option value="off">{t`No label`}</option>
                </select>
              </div>
            );
          })}
          {!sorting && (
            <p>{t`Archived messages are still in Gmail under their label. Replies and starred messages stay in your inbox.`}</p>
          )}
          <div className="actions">
            <button
              type="button"
              onClick={() => {
                setNames({});
                setActions({});
                setCorrections({});
                clearFilter();
              }}
            >{t`Reset preview`}</button>
            <button
              type="button"
              className="primary"
              onClick={() => setEditing(false)}
            >{t`Show messages`}</button>
          </div>
        </section>
      )}
      {mails.length > 0 ? (
        <>
          <div className="totals" aria-live="polite">
            <span>
              <b>{rows.length - unlabelled}</b> {t`with a label`}
            </span>
            <span>
              <b>{unlabelled}</b> {t`without a label`}
            </span>
            {!sorting && (
              <button
                type="button"
                aria-pressed={filter === 'archive'}
                onClick={() => {
                  setQuery('');
                  setFilter(filter === 'archive' ? 'all' : 'archive');
                }}
              >
                <IconArchive size={16} />
                <b>{archived}</b> {t`would be archived`}
              </button>
            )}
          </div>
          <div className="filters">
            <label className="search">
              <IconSearch size={16} />
              <input
                type="search"
                aria-label={t`Search sender or subject`}
                placeholder={t`Search sender or subject`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <select
              aria-label={t`Filter messages`}
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">
                {t`All messages`} ({rows.length})
              </option>
              {!sorting && (
                <option value="archive">
                  {t`Would be archived`} ({archived})
                </option>
              )}
              {(uncertain > 0 || filter === 'unsure') && (
                <option value="unsure">
                  {t`Unsure`} ({uncertain})
                </option>
              )}
              {labels.map((label) => (
                <option key={label.key} value={label.key}>
                  {label.name} (
                  {rows.filter((row) => row.label === label).length})
                </option>
              ))}
              <option value="none">
                {t`No label`} ({unlabelled})
              </option>
            </select>
          </div>
        </>
      ) : (
        <p role="status">{t`No recent messages to preview. Nothing has changed in Gmail.`}</p>
      )}
      {mails.length > 0 && !shown.length && (
        <div role="status" className="empty">
          {filter === 'archive' && !archived
            ? t`No messages would be archived. You can try archiving newsletters or notifications under Customise labels.`
            : t`No matching messages.`}
          <button
            type="button"
            onClick={clearFilter}
          >{t`Show all messages`}</button>
        </div>
      )}
      {shown.map(({ mail, label, archive, unsure }) => {
        const subject = mail.subject || t`No subject`;
        const corrected =
          (corrections[mail.id] ?? mail.label ?? '') !== (mail.label ?? '');
        return (
          <details key={mail.id} className="message">
            <summary>
              <span className="text">
                <strong dir="auto">{mail.from || t`Unknown sender`}</strong>
                <span dir="auto">{subject}</span>
              </span>
              {archive && (
                <span className="archive">
                  <IconArchive size={15} />
                  {t`Archive`}
                </span>
              )}
              <span className="tag" data-label={label?.key}>
                {label?.name ?? (unsure ? t`Unsure` : t`No label`)}
              </span>
              <IconChevronDown className="chevron" size={16} />
            </summary>
            <div className="detail">
              <div className="subject" dir="auto">
                {subject}
              </div>
              <div dir="auto">{mail.from}</div>
              {Number.isFinite(Date.parse(mail.date)) && (
                <time dateTime={new Date(mail.date).toISOString()}>
                  {new Date(mail.date).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </time>
              )}
              <p>
                {archive
                  ? t`Would leave the inbox and keep its label.`
                  : sorting && mail.alreadySorted
                    ? t`Already sorted. You can change this message’s label in Gmail.`
                    : sorting && !mail.inInbox
                      ? t`This message is outside the inbox. Sortera will leave it alone.`
                      : corrected && mail.inInbox
                        ? t`Messages you relabel here stay in your inbox.`
                        : reasonToKeep(mail)}
              </p>
              {(!sorting || (mail.inInbox && !mail.alreadySorted)) && (
                <label className="adjust">
                  {t`Try a different label`}
                  <select
                    value={label?.key ?? ''}
                    onChange={(event) => {
                      setCorrections({
                        ...corrections,
                        [mail.id]: event.target.value,
                      });
                    }}
                  >
                    <option value="">{t`No label`}</option>
                    {labels
                      .filter((item) => actions[item.key] !== 'off')
                      .map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.name}
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
};
