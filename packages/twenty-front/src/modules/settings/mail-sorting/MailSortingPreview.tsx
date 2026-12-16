import { t } from '@lingui/core/macro';
import { i18n } from '@lingui/core';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Button, Input, Tag } from 'twenty-ui/primitives';
import { Dropdown, ListItemButton, Toast } from 'twenty-ui/components';
import {
  IconArchive,
  IconCircleOff,
  IconCheck,
  IconChevronDown,
  IconDotsVertical,
  IconExternalLink,
  IconHelpCircle,
  IconInbox,
  IconPlus,
  IconSearch,
  IconShield,
  IconTag,
} from 'twenty-ui/icon';
import { type ThemeColor, themeCssVariables } from 'twenty-ui/theme';
import {
  type Mail,
  type Label,
  type Review,
  type Controls,
} from './useMailSorting';
import { Confirmation } from './MailSortingConnection';
import { LabelPanel } from './LabelPanel';
import { useDecisions } from './useDecisions';
import { mailSorting, swatch } from './mailSortingStyles';

const COLORS: Record<string, ThemeColor> = {
  kunder: 'blue',
  uppdrag: 'purple',
  kandidater: 'pink',
  moten: 'turquoise',
  ekonomi: 'green',
  aviseringar: 'gray',
  nyhetsbrev: 'orange',
  saljmail: 'red',
};
const kind = (mail: Mail) => {
  const facts: Record<string, string> = {
    customer: t`A customer`,
    candidate: t`A candidate`,
    broker: t`A broker`,
    vendor: t`A supplier`,
    colleague: t`A colleague`,
    service: t`An automatic sender`,
    private: t`A personal contact`,
    stranger: t`A new sender`,
    invoice: t`Payment or receipt`,
    meeting: t`Calendar message`,
    inquiry: t`Enquiry`,
    assignment: t`Assignment request`,
    profile: t`Recruitment`,
    newsletter: t`Newsletter`,
    notification: t`Notification`,
    pitch: t`Sales pitch`,
    conversation: t`Conversation`,
  };
  return [mail.why.who, mail.why.what]
    .map((key) => key && facts[key])
    .filter(Boolean)
    .join(' · ');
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

  return t`Another label keeps this message in the inbox.`;
};

const dateGroup = (date: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date >= today) return t`Today`;
  today.setDate(today.getDate() - 1);
  return date >= today ? t`Yesterday` : t`Earlier`;
};
type MailSortingPreviewProps = { review: Review; controls: Controls };
export const MailSortingPreview = ({
  review: initial,
  controls,
}: MailSortingPreviewProps) => {
  const { status, busy, run, dialog, setDialog } = controls;
  const decisions = useDecisions(initial, controls);
  const {
    rows,
    review,
    draft,
    offer,
    current: labels,
    waiting,
    error,
  } = decisions;
  const example = !initial.previewId;
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string>();
  const [menu, setMenu] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const name = (key: string) =>
    labels.find((item) => item.key === key)?.name ?? key;
  const description = (key: string) =>
    decisions.standard.find((item) => item.key === key)?.description;
  const match = (mail: (typeof rows)[number], key: string) => {
    const unsure = mail.outcome === 'undecided' && !mail.corrected;
    if (key === '/needs') return unsure;
    if (key === '/gone') return mail.skipsInbox;
    if (key === '/none') return !mail.labels.length && !unsure;
    return !key || mail.labels.includes(key);
  };
  const count = (key: string) => rows.filter((mail) => match(mail, key)).length;
  const shown = rows.filter(
    (mail) =>
      match(mail, filter) &&
      [mail.fromName, mail.fromAddress, mail.subject, mail.snippet]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const choices = rows
    .filter(
      (mail) => mail.inInbox && !mail.alreadySorted && mail.labels.length > 0,
    )
    .map(({ id, labels, skipsInbox }) => ({ id, labels, skipsInbox }));
  const select = (key: string) => {
    setFilter(key);
    setOpen(undefined);
    setMenu(false);
  };
  const edit = (
    label: Label = {
      key: crypto.randomUUID(),
      name: t`New label`,
      on: true,
      action: 'label',
      when: [{ field: 'from', contains: '' }],
    },
  ) => {
    decisions.setOffer(undefined);
    decisions.setDraft(label);
    setQuery('');
    select(label.key);
  };
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (
        dialog ||
        draft ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.defaultPrevented
      )
        return;
      if (event.target instanceof HTMLInputElement) {
        if (event.key === 'Escape') {
          setQuery('');
          event.target.blur();
        }
        return;
      }
      const at = shown.findIndex((mail) => mail.id === open);
      const key = event.key.toLowerCase();
      if (key === '/') search.current?.focus();
      else if (key === 'escape') {
        if (menu) setMenu(false);
        else setOpen(undefined);
      } else if (key === 'l' && open) setMenu(!menu);
      else if (!menu && ['j', 'k', 'arrowdown', 'arrowup'].includes(key)) {
        const next = Math.max(
          0,
          Math.min(
            shown.length - 1,
            at + (['j', 'arrowdown'].includes(key) ? 1 : -1),
          ),
        );
        setOpen(shown[next]?.id);
      } else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  });
  const rail = (
    key: string,
    text: string,
    icon: React.ReactNode,
    label?: Label,
  ) => (
    <div className="rail" key={key}>
      <ListItemButton
        active={key === filter}
        startIcon={icon}
        description={String(count(key))}
        descriptionPlacement="end"
        onClick={() => select(key)}
      >
        {text}
      </ListItemButton>
      {label && !example && (
        <Button
          aria-label={t`Edit ${text}`}
          size="sm"
          variant="ghost"
          onClick={() => edit(label)}
        >
          <IconDotsVertical size={14} />
        </Button>
      )}
    </div>
  );
  const dot = (key: string) => (
    <span
      className={swatch}
      style={{ background: themeCssVariables.color[COLORS[key] ?? 'sky'] }}
    />
  );
  let day = '';
  return (
    <div className={mailSorting}>
      <header>
        <IconShield size={16} />
        <span>
          {example
            ? status?.available
              ? t`Example mail. Connect Gmail for a read-only preview.`
              : t`Example mail. Gmail is unavailable in this workspace.`
            : status?.automatic
              ? t`Sorting is on. Saved changes apply to new mail.`
              : t`This is a preview. Nothing has changed in Gmail.`}
        </span>
        {!status?.automatic && (
          <Button
            variant="solid"
            color="accent"
            disabled={
              busy ||
              waiting ||
              !!draft ||
              !!error ||
              !status?.available ||
              !labels.some((label) => label.on)
            }
            onClick={() => (example ? void run('connect') : setDialog('start'))}
          >
            {example ? t`Connect Gmail` : t`Turn on sorting`}
          </Button>
        )}
      </header>
      <nav>
        {rail('', t`Inbox`, <IconInbox />)}
        {rail('/needs', t`Needs a label`, <IconHelpCircle />)}
        {rail('/gone', t`Leaves the inbox`, <IconArchive />)}
        <section>
          {t`Labels`}
          {!example && (
            <Button
              size="sm"
              variant="ghost"
              aria-label={t`New label`}
              onClick={() => edit()}
            >
              <IconPlus size={15} />
            </Button>
          )}
        </section>
        {labels.map((label) =>
          rail(label.key, label.name, dot(label.key), label),
        )}
        {rail('/none', t`No label`, <IconCircleOff />)}
        <small>{t`Sortera and Cloudflare’s Clef read senders, subjects and snippets. Attachments are never read.`}</small>
      </nav>
      <main>
        <section>
          <IconSearch size={16} />
          <Input
            ref={search}
            variant="plain"
            placeholder={t`Search sender, subject or text`}
            value={query}
            onValueChange={(value) => {
              setQuery(value);
              setOpen(undefined);
            }}
          />
          <small>{t`J K move · L label · / search`}</small>
        </section>
        <div className="list">
          {error && <p role="alert">{error}</p>}
          {!shown.length && (
            <p role="status">
              {waiting ? t`Checking…` : t`No matching messages.`}
            </p>
          )}
          {shown.map((mail) => {
            const {
              id,
              labels: keys,
              fromAddress,
              skipsInbox,
              corrected,
            } = mail;
            const date = new Date(mail.date);
            const group = dateGroup(date);
            const heading = group !== day;
            day = group;
            const selected = open === id;
            return (
              <Fragment key={id}>
                {heading && <h4>{day}</h4>}
                <ListItemButton
                  active={selected}
                  aria-expanded={selected}
                  data-quiet={skipsInbox}
                  onClick={() => {
                    setOpen(selected ? undefined : id);
                    setMenu(false);
                  }}
                >
                  <span className="line">
                    <strong>
                      {mail.fromName || fromAddress || t`Unknown sender`}
                    </strong>
                    <span>
                      {mail.subject || t`No subject`}{' '}
                      {mail.snippet && <em>– {mail.snippet}</em>}
                    </span>
                    <span className="tags">
                      {keys.length
                        ? keys.map((key) => (
                            <Tag key={key} color={COLORS[key] ?? 'sky'}>
                              {name(key)}
                            </Tag>
                          ))
                        : match(mail, '/needs')
                          ? t`Choose label`
                          : t`No label`}
                    </span>
                    <span>{skipsInbox && <IconArchive size={14} />}</span>
                    <time>
                      {Number.isFinite(date.getTime()) &&
                        date.toLocaleString(
                          i18n.locale,
                          group === t`Today`
                            ? {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                              }
                            : { month: 'short', day: 'numeric' },
                        )}
                    </time>
                  </span>
                </ListItemButton>
                {selected && (
                  <article
                    ref={(node) => {
                      node?.scrollIntoView?.({ block: 'nearest' });
                    }}
                  >
                    <section>
                      {fromAddress}
                      {!example && (
                        <Button
                          size="sm"
                          variant="link"
                          endIcon={<IconExternalLink />}
                          target="_blank"
                          rel="noreferrer"
                          href={`https://mail.google.com/mail/u/?authuser=${encodeURIComponent(status?.account ?? '')}#all/${encodeURIComponent(mail.threadId)}`}
                        >{t`Open in Gmail`}</Button>
                      )}
                    </section>
                    <p>{mail.snippet}</p>
                    {keys.map((key) => (
                      <div key={key}>
                        <b>{name(key)}</b> ·{' '}
                        {corrected && !mail.why.by[key]
                          ? t`You chose this label.`
                          : mail.why.by[key] === 'rule'
                            ? t`Matches your rule.`
                            : mail.why.by[key] === 'ask'
                              ? t`Matches your description.`
                              : kind(mail) || description(key)}
                      </div>
                    ))}
                    {!keys.length && (
                      <div>
                        {match(mail, '/needs')
                          ? t`No clear match. You can try a label below.`
                          : t`No label matched.`}
                      </div>
                    )}
                    <p>
                      {mail.alreadySorted ? (
                        t`Already sorted. You can change this message’s label in Gmail.`
                      ) : skipsInbox ? (
                        t`Leaves the inbox and stays under its labels.`
                      ) : !mail.inInbox ? (
                        reasonToKeep(mail)
                      ) : corrected ? (
                        t`Messages you relabel here stay in your inbox.`
                      ) : (
                        <>
                          <b>{t`Stays in the inbox.`}</b>{' '}
                          {labels.some(
                            (label) =>
                              keys.includes(label.key) &&
                              label.action === 'skipInbox',
                          ) && reasonToKeep(mail)}
                        </>
                      )}
                    </p>
                    {mail.inInbox && !mail.alreadySorted && (
                      <Dropdown.Root
                        type="menu"
                        open={menu}
                        onOpenChange={setMenu}
                      >
                        <Dropdown.Trigger
                          render={
                            <Button
                              size="sm"
                              startIcon={<IconTag />}
                              endIcon={<IconChevronDown />}
                            />
                          }
                        >{t`Change label`}</Dropdown.Trigger>
                        <Dropdown.Content align="start" width={220}>
                          {labels
                            .filter((label) => label.on)
                            .map((label) => (
                              <Dropdown.ActionItem
                                key={label.key}
                                startIcon={dot(label.key)}
                                endIcon={
                                  keys.includes(label.key) ? (
                                    <IconCheck />
                                  ) : null
                                }
                                onClick={() => decisions.correct(mail, label)}
                              >
                                {label.name}
                              </Dropdown.ActionItem>
                            ))}
                          {!example && (
                            <Dropdown.ActionItem
                              startIcon={<IconPlus />}
                              onClick={() => edit()}
                            >{t`New label`}</Dropdown.ActionItem>
                          )}
                        </Dropdown.Content>
                      </Dropdown.Root>
                    )}
                  </article>
                )}
              </Fragment>
            );
          })}
        </div>
      </main>
      {offer && !example && (
        <Toast
          key={offer.id + offer.label.key}
          status="success"
          closeLabel={t`Close`}
          onClose={() => decisions.setOffer(undefined)}
          duration={10000}
          action={
            <Button
              size="sm"
              onClick={() => void decisions.teach()}
            >{t`Always for mail from ${offer.domain}`}</Button>
          }
        >{t`Labelled ${offer.label.name}`}</Toast>
      )}
      {draft && (
        <LabelPanel
          label={draft}
          existing={decisions.config.labels.some(
            ({ key }) => key === draft.key,
          )}
          description={description(draft.key)}
          hits={count(draft.key)}
          canSkip={
            !!review.labels.find((label) => label.key === draft.key)
              ?.canSkipInbox
          }
          unasked={review.unasked.includes(draft.key)}
          waiting={waiting || busy}
          invalid={decisions.invalid || error}
          change={decisions.change}
          close={(save, remove) => {
            if (
              remove ||
              (!save &&
                !decisions.config.labels.some(({ key }) => key === draft.key))
            )
              select('');
            decisions.close(save, remove);
          }}
        />
      )}
      {dialog === 'start' && (
        <Confirmation
          controls={controls}
          previewId={initial.previewId}
          config={decisions.config}
          choices={choices}
        />
      )}
    </div>
  );
};
