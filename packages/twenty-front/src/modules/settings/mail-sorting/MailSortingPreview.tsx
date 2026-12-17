import { t } from '@lingui/core/macro';
import { i18n } from '@lingui/core';
import { doNotTranslate } from 'twenty-shared/i18n';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Button, Input } from 'twenty-ui/primitives';
import { Dropdown, ListItemButton } from 'twenty-ui/components';
import * as Icons from 'twenty-ui/icon';
import { themeCssVariables as theme } from 'twenty-ui/theme';
import type { Mail, Label, Review, Controls } from './useMailSorting';
import { Confirmation, IncomingMailButton } from './MailSortingConnection';
import { LabelPanel, tool } from './LabelPanel';
import { useDecisions } from './useDecisions';
import { newLabel } from './getExampleReview';
import { mailSorting } from './mailSortingStyles';

const labelKey = doNotTranslate('L');
const whyLabel = ({ why: { who, what, by }, evidence }: Mail, key: string) => {
  if (by[key] === 'rule') return t`it matches your rule.`;
  if (by[key] === 'ask') return t`it matches your description.`;
  if (!by[key]) return t`you chose this label.`;
  const facts: Record<string, string> = {
    customer: t`a customer wrote to you.`,
    candidate: t`a candidate wrote to you.`,
    broker: t`a broker sent a request.`,
    vendor: t`a supplier wrote to you.`,
    colleague: t`a colleague wrote to you.`,
    service: t`an automatic message from a service.`,
    private: t`a personal contact wrote to you.`,
    stranger: t`this is a new sender.`,
    invoice: t`this concerns a payment.`,
    meeting: t`this concerns a calendar event.`,
    inquiry: t`someone is asking about your services.`,
    assignment: t`someone is looking for a consultant.`,
    profile: t`this concerns a job application.`,
    newsletter: t`a newsletter sent to many people.`,
    notification: t`an automatic message from a service.`,
    pitch: t`someone wants to sell you something.`,
  };
  const sender = evidence.facts?.sender;
  const contact = sender === 'contact' || sender === 'prospect';
  // What the mail is explains a label better than who sent it; a contact is never called a customer.
  return (
    facts[what ?? ''] ??
    (contact ? t`the sender is a contact in the CRM.` : facts[who ?? '']) ??
    t`the message fits this label.`
  );
};
const outcome = (mail: Mail & { corrected: boolean }, labels: Label[]) => {
  if (mail.alreadySorted)
    return t`Already sorted. You can change this message’s label in Gmail.`;
  if (mail.skipsInbox) return t`Leaves the inbox and stays under its labels.`;
  if (!mail.inInbox) return t`Already outside the inbox.`;
  if (mail.corrected) return t`Messages you relabel here stay in your inbox.`;
  const held = labels.some(
    (l) => l.action === 'skipInbox' && mail.labels.includes(l.key),
  );
  const reasons: Record<string, string> = {
    now: t`You may need to see this right away.`,
    asked: t`Someone may be asking you to do something.`,
    money: t`This may concern a payment.`,
    known:
      mail.evidence.facts?.sender === 'correspondent'
        ? t`You have written to this sender.`
        : t`The sender is in the CRM.`,
    internal: t`This came from your own organisation.`,
    reply: t`Replies stay in the inbox, even when a service delivers them.`,
    starred: t`You starred this message.`,
    unproven: t`Not enough evidence to archive this safely.`,
  };
  const why =
    reasons[mail.held ?? ''] ??
    t`Another label keeps this message in the inbox.`;
  return (
    <>
      <b>{t`Stays in the inbox.`}</b> {held && why}
    </>
  );
};

const fit = (node: HTMLSpanElement | null) => {
  if (!node || typeof ResizeObserver === 'undefined') return;
  const observer = new ResizeObserver(() => {
    const full = node.children[0];
    node.toggleAttribute('data-short', full.scrollWidth > node.clientWidth);
  });
  observer.observe(node);
  return () => observer.disconnect();
};
const showDetails = (node: HTMLElement | null) =>
  node?.scrollIntoView?.({ block: 'nearest' });
type MailSortingPreviewProps = { review: Review; controls: Controls };
export const MailSortingPreview = (props: MailSortingPreviewProps) => {
  const { review: initial, controls } = props;
  const { status, busy, run, dialog, setDialog } = controls;
  const decisions = useDecisions(initial, controls);
  const { rows, review, draft, offer, waiting, error, own } = decisions;
  const { current: labels, start: input, teach, setOffer, check } = decisions;
  const { partial, retry, cancelRead } = controls;
  const { unread = 0, total = 0 } = initial;
  const received = rows.length;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const minutes = Math.floor((now - (initial.readAt ?? now)) / 60000);
  const age = minutes > 0 ? t`Read ${minutes} min ago` : t`Read just now`;
  const reading = !initial.previewId && !!status?.account;
  const example = !initial.previewId && !reading;
  const live = status?.automatic;
  const queue = '/needs';
  const [expanded, expand] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string>();
  const [menu, setMenu] = useState<{ mail: Mail; anchor: HTMLElement }>();
  const closeMenu = () => setMenu(undefined);
  const [term, setTerm] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const options = labels.filter(
    (l) => l.on && l.name.toLowerCase().includes(term.trim().toLowerCase()),
  );
  const buttons = () =>
    list.current?.querySelectorAll<HTMLButtonElement>('[data-mail]');
  const search = useRef<HTMLInputElement>(null);
  const folders: Record<string, string> = {
    '': t`Inbox`,
    [queue]: t`Needs a label`,
    '/sorted': t`Already sorted`,
    '/gone': t`Leaves the inbox`,
    '/none': t`No label`,
  };
  for (const label of labels) folders[label.key] = label.name;
  const name = (key: string) => folders[key] ?? key;
  const available = (m: Mail) => m.inInbox && !m.alreadySorted;
  const match = (mail: (typeof rows)[number], key: string) => {
    const unsure =
      available(mail) && !mail.corrected && mail.outcome === 'undecided';
    if (key === queue) return unsure;
    if (key === '/sorted') return !!mail.alreadySorted;
    if (key === '/gone') return mail.skipsInbox;
    if (key === '/none') return !mail.labels.length && !unsure;
    return !key || mail.labels.includes(key);
  };
  const count = (key: string) => rows.filter((mail) => match(mail, key)).length;
  const needle = query.trim().toLowerCase();
  const shown = rows.filter((mail) => {
    if (!match(mail, filter)) return false;
    if (!needle) return true;
    const { fromName, fromAddress, subject, snippet } = mail;
    const text = [fromName, fromAddress, subject, snippet].join(' ');
    return text.toLowerCase().includes(needle);
  });
  const choices = rows.filter((m) => available(m) && m.labels.length > 0);
  const enabled = status?.available && labels.some((l) => l.on);
  const changing = busy || waiting || !!draft;
  const disabled = changing || !!error || !enabled;
  const start = () => {
    if (example) return run('connect');
    setDialog('start');
  };
  const select = (key: string) => {
    if (!key) setQuery('');
    if (expanded) toggle.current?.focus();
    expand(false);
    setFilter(key);
    setOpen(undefined);
    closeMenu();
  };
  const edit = (label = newLabel()) => {
    setOffer(undefined);
    decisions.setDraft(label);
    setQuery('');
    select(label.key);
  };
  const apply = async (label?: Label) => {
    if (!label || !menu || busy) return;
    if (live && menu.mail.labels.includes(label.key)) return;
    const at = shown.findIndex((mail) => mail.id === menu.mail.id);
    closeMenu();
    if (!(await decisions.correct(menu.mail, label))) return;
    requestAnimationFrame(() => {
      const items = buttons();
      (items?.[Math.min(at, items.length - 1)] ?? list.current)?.focus();
    });
  };
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const { key, target, altKey, metaKey, ctrlKey, defaultPrevented } = event;
      if (dialog || draft || menu || defaultPrevented) return;
      if (altKey || ctrlKey || metaKey || !(target instanceof HTMLElement))
        return;
      if (target === search.current && key === 'Escape') {
        setQuery('');
        search.current?.blur();
        return;
      }
      const ignore =
        'input,textarea,select,[contenteditable=true],[role=menu],[role=dialog]';
      if (target.closest(ignore)) return;
      const row = target.closest('.line');
      if (expanded && key === 'Escape') select(filter);
      else if (key === '/') search.current?.focus();
      else if (key === 'Escape') setOpen(undefined);
      else if (key === labelKey.toLowerCase() && row)
        row.querySelector<HTMLButtonElement>('[aria-haspopup]')?.click();
      else if (['j', 'k', 'ArrowDown', 'ArrowUp'].includes(key)) {
        const items = Array.from(buttons() ?? []);
        const at = items.findIndex((item) => row?.contains(item));
        const step = key === 'j' || key === 'ArrowDown' ? 1 : -1;
        items[Math.max(0, Math.min(items.length - 1, at + step))]?.focus();
      } else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  });
  const rail = (key: string, icon: React.ReactNode, label?: Label) => {
    const text = name(key);
    const total = count(key);
    const unasked = review.unasked.includes(key);
    return (
      <div className="rail" key={key}>
        <ListItemButton
          active={key === filter}
          startIcon={unasked ? <Icons.IconHelpCircle /> : icon}
          description={<span key={total}>{total}</span>}
          descriptionPlacement="end"
          onClick={() => select(key)}
        >
          {text}
        </ListItemButton>
        {label &&
          initial.previewId &&
          tool(t`Edit ${text}`, <Icons.IconDotsVertical size={14} />, () =>
            edit(label),
          )}
      </div>
    );
  };
  const dot = (key: string) => (
    <Icons.IconPoint
      style={{ color: theme.color[decisions.standard[key]?.color ?? 'sky'] }}
      fill="currentColor"
    />
  );
  const archive = <Icons.IconArchive size={14} aria-label={name('/gone')} />;
  const sortedIcon = <Icons.IconCheck size={14} aria-label={name('/sorted')} />;
  const undo = () => setDialog('undo');
  const startButton = (
    <Button variant="solid" color="accent" disabled={disabled} onClick={start}>
      {example ? t`Connect Gmail` : t`Turn on sorting`}
    </Button>
  );
  const midnight = new Date();
  const today = midnight.setHours(0, 0, 0, 0);
  const yesterday = midnight.setDate(midnight.getDate() - 1);
  const time = { timeStyle: 'short', hour12: false } as const;
  const date = { month: 'short', day: 'numeric' } as const;
  let day = '';
  return (
    <div className={mailSorting}>
      <header>
        <Icons.IconShield size={16} />
        <span role="status">
          {reading
            ? partial
              ? t`Could not read the rest of your mail. Nothing changed in Gmail.`
              : t`Reading your mail · ${received} of ${total}`
            : example
              ? status?.available
                ? t`Example mail. Connect Gmail for a read-only preview.`
                : t`Example mail. Gmail is unavailable in this workspace.`
              : live
                ? t`Sorting is on. Label choices change Gmail immediately.`
                : t`This is a preview. Nothing has changed in Gmail.`}
          {initial.readAt && <small>{age}</small>}
          {unread > 0 && (
            <small>
              {unread === 1
                ? t`1 mail could not be read and is not shown.`
                : t`${unread} mails could not be read and are not shown.`}
            </small>
          )}
        </span>
        {!!status?.undoCount && live && (
          <span>{t`Sorted messages · ${status.undoCount}`}</span>
        )}
        {!!status?.undoCount && (
          <Button disabled={busy} onClick={undo}>
            {t`Undo sorting`}
            {!live && ` (${status.undoCount})`}
          </Button>
        )}
        {reading && (
          <Button onClick={partial ? retry : cancelRead}>
            {partial ? t`Refresh` : t`Cancel`}
          </Button>
        )}
        {initial.previewId && (
          <Button aria-label={t`Refresh`} disabled={changing} onClick={retry}>
            {status?.undoCount ? <Icons.IconRefresh size={16} /> : t`Refresh`}
          </Button>
        )}
        {reading ? (
          <IncomingMailButton controls={controls} />
        ) : (
          !live && startButton
        )}
        <Button
          data-folders=""
          ref={toggle}
          aria-expanded={expanded}
          fullWidth
          endIcon={<Icons.IconChevronDown />}
          onClick={() => expand(!expanded)}
        >
          {name(filter)} · {count(filter)}
        </Button>
      </header>
      <nav className={expanded ? 'open' : undefined}>
        {rail('', <Icons.IconInbox />)}
        {rail(queue, <Icons.IconHelpCircle />)}
        {live && rail('/sorted', <Icons.IconCheck />)}
        {rail('/gone', <Icons.IconArchive />)}
        <section>
          {t`Labels`}
          {initial.previewId &&
            tool(t`New label`, <Icons.IconPlus size={15} />, () => edit())}
        </section>
        {labels.map((label) => (
          <Fragment key={label.key}>
            {rail(label.key, dot(label.key), label)}
            {!reading && !draft && review.unasked.includes(label.key) && (
              <Button size="sm" loading={waiting} onClick={check}>
                {t`Check against my mail`}
              </Button>
            )}
          </Fragment>
        ))}
        {rail('/none', <Icons.IconCircleOff />)}
        <small>{t`Sortera and Cloudflare’s Clef read senders, subjects and snippets. Attachments are never read.`}</small>
      </nav>
      <main>
        <section>
          <Icons.IconSearch size={16} />
          <Input
            ref={search}
            variant="plain"
            aria-label={t`Search sender, subject or text`}
            placeholder={t`Search sender, subject or text`}
            value={query}
            onValueChange={(value) => {
              setQuery(value);
              setOpen(undefined);
            }}
          />
          <small>{t`J K move · Enter open · L label · / search`}</small>
        </section>
        <div ref={list} className="list" tabIndex={-1}>
          {error && <p role="alert">{error}</p>}
          {!shown.length && (
            <p role="status">
              {waiting || (reading && !partial)
                ? t`Checking…`
                : !reading && !unread && filter === queue && !count(queue)
                  ? live || example
                    ? t`All caught up. Return to the inbox.`
                    : t`All caught up. Return to the inbox or turn on sorting.`
                  : t`No matching messages.`}
            </p>
          )}
          {shown.map((mail) => {
            const { id, labels: keys, fromAddress, skipsInbox, subject } = mail;
            const editable = !reading && available(mail);
            const choose = editable && match(mail, queue);
            const sorted = keys.toSorted((a, b) => +own(b) - +own(a));
            const tag =
              sorted.map(name).join(' · ') ||
              (choose ? t`Choose label` : t`No label`);
            const icon = sorted.length ? dot(sorted[0]) : undefined;
            const sender = mail.fromName || fromAddress || t`Unknown sender`;
            const stamp = Date.parse(mail.date);
            let group = stamp >= yesterday ? t`Yesterday` : t`Earlier`;
            if (stamp >= today) group = t`Today`;
            const format = stamp >= today ? time : date;
            const heading = group !== day;
            day = group;
            const selected = open === id;
            return (
              <Fragment key={id}>
                {heading && <h4>{day}</h4>}
                <div
                  className="line"
                  data-quiet={skipsInbox || !mail.inInbox}
                  data-open={selected}
                >
                  <ListItemButton
                    data-mail=""
                    aria-expanded={selected}
                    title={t`Open message · Enter`}
                    onClick={() => setOpen(selected ? undefined : id)}
                  >
                    <span className="summary">
                      <span>{sender}</span>
                      <span>
                        {subject || t`No subject`}{' '}
                        {mail.snippet && <em>– {mail.snippet}</em>}
                      </span>
                    </span>
                  </ListItemButton>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!editable}
                    aria-haspopup={editable ? 'dialog' : undefined}
                    aria-label={editable ? t`Change label for ${subject}` : tag}
                    aria-description={editable ? tag : undefined}
                    title={editable ? tag + ' · ' + t`Change label · L` : tag}
                    shortcut={choose ? [labelKey] : undefined}
                    aria-keyshortcuts={editable ? labelKey : undefined}
                    color={choose ? 'accent' : 'neutral'}
                    startIcon={choose ? <Icons.IconTag /> : icon}
                    onClick={(event) => {
                      setTerm('');
                      setMenu({ mail, anchor: event.currentTarget });
                    }}
                  >
                    {sorted.length > 1 ? (
                      <span className="tags" ref={fit}>
                        <span>{tag}</span>
                        <span data-more={'+' + (sorted.length - 1)}>
                          {name(sorted[0])}
                        </span>
                      </span>
                    ) : (
                      tag
                    )}
                  </Button>
                  <span>
                    {skipsInbox && archive}
                    {mail.alreadySorted && sortedIcon}
                  </span>
                  <time>
                    {Number.isFinite(stamp) && i18n.date(stamp, format)}
                  </time>
                </div>
                {selected && (
                  <article ref={showDetails}>
                    <section>
                      {fromAddress}
                      {!example && (
                        <Button
                          size="sm"
                          variant="link"
                          endIcon={<Icons.IconExternalLink />}
                          target="_blank"
                          rel="noreferrer"
                          href={`https://mail.google.com/mail/u/?authuser=${encodeURIComponent(status?.account ?? '')}#all/${encodeURIComponent(mail.threadId)}`}
                        >{t`Open in Gmail`}</Button>
                      )}
                    </section>
                    <b>{mail.subject}</b>
                    <p>{mail.snippet}</p>
                    {keys.map((key) => (
                      <div key={key}>
                        <b>{name(key)}</b>: {whyLabel(mail, key)}
                      </div>
                    ))}
                    {!keys.length && (
                      <div>
                        {match(mail, '/needs')
                          ? t`No clear match. Choose a label on the message.`
                          : t`No label matched.`}
                      </div>
                    )}
                    <p>{outcome(mail, labels)}</p>
                  </article>
                )}
              </Fragment>
            );
          })}
        </div>
      </main>
      {menu && (
        <Dropdown.Root type="picker" open onOpenChange={closeMenu}>
          <Dropdown.Content
            anchor={menu.anchor}
            align="end"
            width={252}
            aria-label={t`Change label`}
            finalFocus={() => menu.anchor}
            onKeyDown={(event) => {
              const { key, ctrlKey, altKey, metaKey } = event;
              if (term || ctrlKey || altKey || metaKey) return;
              if (!/^[1-9]$/.test(key)) return;
              event.preventDefault();
              void apply(options[Number(key) - 1]);
            }}
          >
            <Dropdown.Search
              value={term}
              onValueChange={setTerm}
              aria-label={t`Find a label`}
              placeholder={t`Find a label`}
            />
            {options.map((label, index) => {
              const checked = menu.mail.labels.includes(label.key);
              const key = !term && index < 9 ? String(index + 1) : undefined;
              return (
                <Dropdown.OptionItem
                  key={label.key}
                  startIcon={dot(label.key)}
                  selected={checked}
                  shortcut={key ? [key] : undefined}
                  aria-keyshortcuts={key}
                  disabled={busy || (live && checked)}
                  onSelect={() => void apply(label)}
                >
                  {label.name}
                </Dropdown.OptionItem>
              );
            })}
            {!options.length && (
              <Dropdown.Empty>{t`No matching labels.`}</Dropdown.Empty>
            )}
            {!example && !term && (
              <Dropdown.ActionItem
                startIcon={<Icons.IconPlus />}
                onClick={() => edit()}
              >{t`New label`}</Dropdown.ActionItem>
            )}
          </Dropdown.Content>
        </Dropdown.Root>
      )}
      {offer && (
        <section role="status">
          {offer.message}
          {offer.undo && (
            <Button size="sm" onClick={offer.undo}>{t`Undo`}</Button>
          )}
          {offer.sender && (
            <Button
              size="sm"
              onClick={teach}
            >{t`Always for mail from ${offer.sender}`}</Button>
          )}
          {tool(t`Close`, <Icons.IconX size={14} />, () => setOffer(undefined))}
        </section>
      )}
      {draft && (
        <LabelPanel
          label={draft}
          decisions={decisions}
          hits={count(draft.key)}
          close={(save, remove) => {
            if (remove || (!save && !decisions.existing)) select('');
            decisions.close(save, remove);
          }}
        />
      )}
      {dialog === 'start' && (
        <Confirmation
          controls={controls}
          input={input}
          choices={review.unasked.length ? [] : choices}
        />
      )}
    </div>
  );
};
