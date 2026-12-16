import { t } from '@lingui/core/macro';
import { useState } from 'react';
import { defaults, descriptions } from './getExampleReview';
import {
  type Review,
  type Label,
  type Controls,
  type Mail,
  send,
} from './useMailSorting';

const publicMail =
  /^(?:(?:gmail|googlemail|icloud|me|protonmail)\.com|(?:outlook|hotmail|live|yahoo|telia)\.(?:com|se)|proton\.me|fastmail\.(?:com|example))$/i;

export const useDecisions = (initial: Review, { status, run }: Controls) => {
  const standard = defaults();
  const own = (key: string) => !Object.hasOwn(standard, key);
  const [updated, setReview] = useState<Review>();
  const review = updated ?? initial;
  const [savedLabels, setLabels] = useState<Label[]>();
  const labels =
    savedLabels ??
    initial.labels.map(({ key, name, on, action }) => {
      const saved = initial.config?.labels.find((label) => label.key === key);
      if (saved && (saved.on || saved.name !== key)) return saved;
      return { key, name: standard[key]?.name ?? name, on, action };
    });
  const [draft, setDraft] = useState<Label>();
  const [changes, setChanges] = useState<Mail[]>([]);
  const [offer, setOffer] = useState<{
    label: Label;
    sender?: string;
    message: string;
    undo?: () => void;
  }>();

  const [error, setError] = useState('');
  const [pending, setPending] = useState<AbortController>();
  const { previewId } = initial;
  const input = { previewId, mails: review.mails.map((m) => m.evidence) };
  const replace = (label: Label) =>
    labels.some((item) => item.key === label.key)
      ? labels.map((item) => (item.key === label.key ? label : item))
      : [...labels, label];
  const current = draft ? replace(draft) : labels;
  const names = current.map((l) => l.name.trim().toLowerCase());
  const invalid =
    draft &&
    (!draft.name.trim() ||
      draft.name.includes('/') ||
      new Set(names).size < names.length)
      ? t`Give each label a different name without slashes.`
      : draft &&
          own(draft.key) &&
          !draft.ask?.trim() &&
          !draft.when?.some((item) => item.contains.trim())
        ? t`Add a rule or describe what belongs here.`
        : '';
  const decide = async (next: Label[], ask = false, save = false) => {
    pending?.abort();
    const request = new AbortController();
    setPending(request);

    setError('');
    const config = { model: initial.config?.model, labels: next };
    try {
      if (!ask && !save)
        await new Promise((resolve) => setTimeout(resolve, 240));
      if (request.signal.aborted) return;
      const body = { action: 'decide', ...input, config, ask };
      const data = await send<Review>(body);
      if (request.signal.aborted) return;
      if (
        !save &&
        draft?.action === 'skipInbox' &&
        !data.labels.find((l) => l.key === draft.key)?.canSkipInbox
      )
        setDraft((active) => active && { ...active, action: 'label' });
      if (save) {
        if (status?.automatic && !(await run('save', { config })))
          throw new Error();
        setLabels(next);
        setDraft(undefined);
      }
      setReview(data);
      return data;
    } catch {
      if (!request.signal.aborted)
        setError(t`Could not update the preview. Try again.`);
    } finally {
      if (!request.signal.aborted) setPending(undefined);
    }
  };
  const clean = (label: Label) => ({
    ...label,
    name: label.name.trim(),
    when: label.when?.filter((rule) => rule.contains.trim()),
  });
  const change = (patch: Partial<Label>, ask = false) => {
    if (!draft) return;
    const next = { ...draft, ...patch };
    setDraft(next);
    const label = clean(next);
    if (!label.name) {
      pending?.abort();
      setPending(undefined);
      return;
    }
    void decide(replace(label), ask);
  };
  const close = (save: boolean, remove = false) => {
    if (!draft) return;
    if (!save) setDraft(undefined);
    void decide(
      !save
        ? labels
        : remove
          ? labels.filter((item) => item.key !== draft.key)
          : replace(clean(draft)),
      false,
      save,
    );
  };
  const automatic = status?.automatic;
  const correct = async (mail: Mail, label: Label) => {
    const { id, labels, fromAddress } = mail;
    const removing = labels.includes(label.key);
    const keys = removing
      ? labels.filter((key) => key !== label.key)
      : own(label.key)
        ? [...labels, label.key]
        : [label.key, ...labels.filter(own)];
    if (automatic && !(await run('correct', { previewId, id, labels: keys })))
      return;
    const row = {
      ...mail,
      labels: keys,
      alreadySorted: automatic,
      skipsInbox: false,
    };
    setChanges([row, ...changes.filter((m) => m.id !== id)]);
    const message = automatic
      ? t`Applied ${label.name} in Gmail. Kept in inbox.`
      : removing
        ? t`Removed ${label.name}`
        : t`Labelled ${label.name}`;
    const host = fromAddress.split('@')[1];
    const sender = publicMail.test(host) ? fromAddress : host;
    const undo = () => {
      setChanges(changes);
      setOffer(undefined);
    };
    setOffer({
      label,
      sender: previewId && !removing ? sender : undefined,
      message,
      undo: automatic ? undefined : undo,
    });
    return true;
  };
  const rows = review.mails.map((mail) => {
    const saved =
      changes.find((m) => m.id === mail.id) ??
      initial.mails.find((m) => m.id === mail.id && m.alreadySorted);
    if (!saved || saved.alreadySorted)
      return { ...(saved ?? mail), corrected: false };
    const labels = saved.labels.filter((key) =>
      current.some((l) => l.key === key && l.on),
    );
    return { ...mail, labels, skipsInbox: false, corrected: true };
  });
  const teach = async () => {
    if (!offer?.sender) return;
    const { label, sender } = offer;
    const contains = sender.includes('@') ? sender : '@' + sender;
    setOffer(undefined);
    const when = label.when ?? [];
    const next = replace({
      ...label,
      when: [...when, { field: 'from', contains }],
    });
    const data = await decide(next, false, true);
    if (!data) return;
    const after = new Map(data.mails.map((m) => [m.id, m]));
    const affected = rows.filter(
      (m) =>
        m.inInbox &&
        !m.corrected &&
        !m.alreadySorted &&
        after.get(m.id)?.labels.includes(label.key),
    );
    const matched = affected.filter((m) => !m.labels.includes(label.key));
    const leaving = affected.filter(
      (m) => !m.skipsInbox && after.get(m.id)?.skipsInbox,
    ).length;
    setOffer({
      label,
      message: automatic
        ? t`New mail from ${sender} gets ${label.name}.`
        : t`${matched.length} labelled ${label.name} · ${leaving} leaving the inbox`,
    });
  };
  const corrected = rows
    .filter((m) => m.corrected)
    .map((m) => [m.id, m.labels]);
  const start = {
    ...input,
    config: { model: initial.config?.model, labels },
    manual: Object.fromEntries(corrected),
  };
  return {
    standard,
    own,
    rows,
    review,
    draft,
    setDraft,
    change,
    close,
    correct,
    offer,
    setOffer,
    teach,
    start,
    check: () => decide(labels, true),
    existing: labels.some((l) => l.key === draft?.key),
    current,
    invalid,
    waiting: !!pending,
    error,
    description: draft && descriptions()[draft.key],
  };
};
