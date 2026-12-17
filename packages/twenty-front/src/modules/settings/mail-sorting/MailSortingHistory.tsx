import { i18n } from '@lingui/core';
import { t } from '@lingui/core/macro';
import { Fragment, useState } from 'react';
import { Button, Input } from 'twenty-ui/primitives';
import { ListItemButton } from 'twenty-ui/components';
import {
  IconArchive,
  IconArrowBackUp,
  IconExternalLink,
  IconInbox,
  IconHistory,
  IconRefresh,
  IconSearch,
  IconPoint,
  IconHelpCircle,
  IconPlus,
  IconChevronRight,
} from 'twenty-ui/icon';
import { themeCssVariables as theme } from 'twenty-ui/theme';
import { defaults, newLabel } from './getExampleReview';
import { LabelPanel } from './LabelPanel';
import { useDecisions } from './useDecisions';
import { IncomingMailButton } from './MailSortingConnection';
import { historyLayout } from './mailSortingStyles';
import type { Controls } from './useMailSorting';

const clock = (at: string | number) =>
  i18n.date(new Date(at), { timeStyle: 'short', hour12: false });

const Labels = ({ controls }: { controls: Controls }) => {
  const decisions = useDecisions(undefined, controls);
  const { draft, standard, start, setDraft, close } = decisions;
  return (
    <>
      <section>
        <h3>{t`Labels and rules`}</h3>
        <Button
          size="sm"
          startIcon={<IconPlus />}
          onClick={() => setDraft(newLabel())}
        >
          {t`New label`}
        </Button>
      </section>
      <p>
        {controls.status?.automatic
          ? t`Changes apply to new mail. Labels you rename also change in Gmail.`
          : t`Choose how to sort new mail. You can try your rules in the preview before turning sorting on.`}
      </p>
      <main>
        {start.config.labels.map((label) => (
          <ListItemButton
            key={label.key}
            data-entry=""
            onClick={() => setDraft(label)}
            startIcon={
              <IconPoint
                fill="currentColor"
                style={{
                  color: theme.color[standard[label.key]?.color ?? 'sky'],
                }}
              />
            }
            description={
              !label.on
                ? t`Off`
                : label.action === 'label'
                  ? t`Keep in inbox`
                  : t`Leave the inbox`
            }
            descriptionPlacement="end"
            endIcon={<IconChevronRight />}
          >
            {label.name}
          </ListItemButton>
        ))}
      </main>
      {draft && (
        <LabelPanel label={draft} decisions={decisions} close={close} />
      )}
    </>
  );
};

export const MailSortingHistory = ({ controls }: { controls: Controls }) => {
  const { status, busy, showHistory, openPreview, older, setDialog } = controls;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string>();
  const [archived, setArchived] = useState(false);
  const [editing, setEditing] = useState(false);
  if (!status?.account) return null;
  const { automatic, checkedAt, history, account } = status;
  const standard = defaults();
  const colors = new Map(
    (
      status.config?.labels ??
      Object.entries(standard).map(([key, { name }]) => ({ key, name }))
    ).map(({ name, key }) => [name, standard[key]?.color ?? 'sky']),
  );
  const search = t`Search sender, subject or label`;
  const term = query.trim().toLowerCase();
  const rows =
    history?.entries.filter(
      (row) =>
        (!archived || row.archived) &&
        [row.sender, row.subject, ...row.labels].some((value) =>
          value.toLowerCase().includes(term),
        ),
    ) ?? [];
  const today = new Date().setHours(0, 0, 0, 0);
  const last = checkedAt
    ? i18n.date(new Date(checkedAt), {
        ...(checkedAt < today ? { dateStyle: 'short' } : {}),
        timeStyle: 'short',
        hour12: false,
      })
    : undefined;
  let date = '';
  return (
    <div className={historyLayout}>
      <header>
        <div role="status">
          <strong data-sorting={automatic && !status.retrying}>
            {automatic
              ? t`Sorting new mail`
              : status.canLabel
                ? t`Sorting paused`
                : t`Gmail connected · Read only`}
          </strong>
          <small>
            {status.retrying
              ? t`Could not check new mail. Scope will try again automatically.`
              : automatic
                ? last
                  ? t`Every five minutes · Last checked ${last}`
                  : t`Sorting new mail every five minutes. You can close Scope.`
                : t`Start with new mail, or preview your inbox first.`}
          </small>
        </div>
        <Button disabled={busy} onClick={() => setEditing(!editing)}>
          {editing ? t`Sorting history` : t`Labels and rules`}
        </Button>
        <Button
          disabled={busy}
          onClick={openPreview}
        >{t`Preview inbox`}</Button>
        <IncomingMailButton controls={controls} />
      </header>
      {editing ? (
        <Labels key={status.revision} controls={controls} />
      ) : (
        <>
          <section>
            <h3>{t`Sorting history`}</h3>
            <Button
              aria-label={t`Refresh history`}
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={showHistory}
            >
              <IconRefresh size={15} />
            </Button>
            {!!status.undoCount && (
              <Button
                size="sm"
                disabled={busy}
                onClick={() => setDialog('undo')}
              >
                {t`Undo sorting`} ({status.undoCount})
              </Button>
            )}
          </section>
          {!!history?.entries.length && (
            <section className="search">
              <IconSearch size={16} />
              <Input
                type="search"
                variant="plain"
                aria-label={search}
                placeholder={search}
                value={query}
                onValueChange={setQuery}
              />
              <Button
                size="sm"
                variant={archived ? 'solid' : 'ghost'}
                aria-pressed={archived}
                onClick={() => setArchived(!archived)}
              >
                {t`Archived`}
              </Button>
            </section>
          )}
          <main>
            {!rows.length && (
              <div className="empty">
                <IconHistory size={26} />
                <strong>
                  {history?.entries.length
                    ? t`No matching messages.`
                    : t`No mail sorted yet`}
                </strong>
                {!history?.entries.length && (
                  <span>{t`When Scope sorts a message, you’ll see its labels and whether it stayed in your inbox.`}</span>
                )}
              </div>
            )}
            {rows.map(
              ({
                id,
                at,
                sender,
                subject,
                labels,
                archived,
                pending,
                undone,
                source,
                threadId,
              }) => {
                const stamp = new Date(at);
                const group =
                  stamp.getTime() >= today
                    ? t`Today`
                    : i18n.date(stamp, { dateStyle: 'medium' });
                const heading = date !== group;
                date = group;
                const expanded = open === id;
                const folder = archived ? t`Archived` : t`Inbox`;
                const Icon = pending
                  ? IconHelpCircle
                  : undone
                    ? IconArrowBackUp
                    : archived
                      ? IconArchive
                      : IconInbox;
                const from = sender || t`Unknown sender`;
                const title = subject || t`No subject`;
                const target = labels.join(' · ');
                return (
                  <Fragment key={id}>
                    {heading && <h4>{group}</h4>}
                    <ListItemButton
                      data-entry=""
                      active={expanded}
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? undefined : id)}
                    >
                      <span className="row">
                        <bdi>
                          {from
                            .replace(/\s*<[^<>]+>$/, '')
                            .replace(/^"(.*)"$/, '$1') || from}
                        </bdi>
                        <bdi>{title}</bdi>
                        <bdi>
                          <IconPoint
                            size={13}
                            fill="currentColor"
                            style={{
                              color:
                                theme.color[colors.get(labels[0]) ?? 'sky'],
                            }}
                          />
                          {target}
                        </bdi>
                        <span>
                          <Icon size={14} />
                          {pending
                            ? t`Review`
                            : undone
                              ? t`Undone`
                              : undone === false
                                ? t`Left as is`
                                : folder}
                        </span>
                        <time dateTime={at}>{clock(at)}</time>
                      </span>
                    </ListItemButton>
                    {expanded && (
                      <article>
                        <strong>{title}</strong>
                        <div>{from}</div>
                        <p>
                          {source === 'incoming'
                            ? t`New mail`
                            : source === 'correction'
                              ? t`Your choice`
                              : t`Existing mail`}{' '}
                          · {target} · {folder}
                        </p>
                        {undone === true && <p>{t`Sorting was undone.`}</p>}
                        {undone === false && (
                          <p>{t`Scope left this message as it was in Gmail.`}</p>
                        )}
                        {pending && (
                          <>
                            <p>{t`Scope couldn’t confirm this change. Check Gmail first. Undo applies only if the message still matches this change.`}</p>
                            <section>
                              <Button
                                size="sm"
                                disabled={busy}
                                onClick={() =>
                                  controls.run('resolve', {
                                    entry: id,
                                    restore: false,
                                  })
                                }
                              >{t`Leave as is`}</Button>
                              <Button
                                size="sm"
                                disabled={busy}
                                onClick={() =>
                                  controls.run('resolve', {
                                    entry: id,
                                    restore: true,
                                  })
                                }
                              >{t`Undo this change`}</Button>
                            </section>
                          </>
                        )}
                        {threadId && (
                          <Button
                            size="sm"
                            variant="ghost"
                            color="accent"
                            endIcon={<IconExternalLink />}
                            target="_blank"
                            rel="noreferrer"
                            href={`https://mail.google.com/mail/u/?authuser=${encodeURIComponent(account)}#all/${encodeURIComponent(threadId)}`}
                          >
                            {t`Open in Gmail`}
                          </Button>
                        )}
                      </article>
                    )}
                  </Fragment>
                );
              },
            )}
            {history?.more && (
              <Button
                disabled={busy}
                onClick={older}
              >{t`Show earlier activity`}</Button>
            )}
          </main>
        </>
      )}
    </div>
  );
};
