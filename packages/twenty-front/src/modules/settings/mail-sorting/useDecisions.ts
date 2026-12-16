import { t } from '@lingui/core/macro';
import { useState } from 'react';
import { defaults } from './getExampleReview';
import {
  type Review,
  type Label,
  type Controls,
  type Mail,
  send,
} from './useMailSorting';

export const useDecisions = (initial: Review, { status, run }: Controls) => {
  const standard = defaults();
  const [review, setReview] = useState(initial);
  const [labels, setLabels] = useState<Label[]>(() =>
    initial.labels.map(({ key, name, on, action }) => {
      const saved = initial.config?.labels.find((label) => label.key === key);
      if (saved && (saved.on || saved.name !== key)) return saved;
      return {
        key,
        name: standard.find((item) => item.key === key)?.name ?? name,
        on,
        action,
      };
    }),
  );
  const [draft, setDraft] = useState<Label>();
  const [manual, setManual] = useState<Partial<Record<string, string[]>>>({});
  const [offer, setOffer] = useState<{
    label: Label;
    domain: string;
    id: string;
  }>();

  const [error, setError] = useState('');
  const [pending, setPending] = useState<AbortController>();
  const { previewId } = initial;
  const config = { model: initial.config?.model, labels };
  const replace = (label: Label) =>
    labels.some((item) => item.key === label.key)
      ? labels.map((item) => (item.key === label.key ? label : item))
      : [...labels, label];
  const current = draft ? replace(draft) : labels;
  const invalid =
    draft &&
    (!draft.name.trim() ||
      draft.name.includes('/') ||
      current.some(
        (item) =>
          item.key !== draft.key &&
          item.name.trim().toLowerCase() === draft.name.trim().toLowerCase(),
      ))
      ? t`Give each label a different name without slashes.`
      : draft &&
          !standard.some((item) => item.key === draft.key) &&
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
      const data = await send<Review>({
        action: 'decide',
        previewId,
        config,
        mails: review.mails.map((mail) => mail.evidence),
        ask,
      });
      if (request.signal.aborted) return;
      if (
        draft &&
        !save &&
        data.labels.some((item) => item.key === draft.key && !item.canSkipInbox)
      ) {
        setDraft((current) =>
          current?.action === 'skipInbox'
            ? { ...current, action: 'label' }
            : current,
        );
      }
      if (save) {
        if (status?.automatic && !(await run('save', { config })))
          throw new Error();
        setLabels(next);
        setDraft(undefined);
      }
      setReview(data);
      return true;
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
  const correct = (mail: Mail, label: Label) => {
    const removing = mail.labels.includes(label.key);
    const own = (key: string) => !standard.some((item) => item.key === key);
    const keys = removing
      ? mail.labels.filter((key) => key !== label.key)
      : [...mail.labels.filter((key) => own(label.key) || own(key)), label.key];
    setManual({ ...manual, [mail.id]: keys });
    const domain = mail.fromAddress.split('@')[1];
    setOffer(!removing && domain ? { id: mail.id, label, domain } : undefined);
  };
  const teach = async () => {
    if (!offer) return;
    const { label, id, domain } = offer;
    const when = label.when ?? [];
    setOffer(undefined);
    const applied = await decide(
      replace({
        ...label,
        when: [...when, { field: 'from', contains: '@' + domain }],
      }),
      false,
      true,
    );
    if (applied) setManual((current) => ({ ...current, [id]: undefined }));
  };
  const rows = review.mails.map((mail) => {
    const keys = manual[mail.id]?.filter((key) =>
      current.some((item) => item.key === key && item.on),
    );
    const alreadySorted = initial.mails.find(
      (item) => item.id === mail.id,
    )?.alreadySorted;
    return {
      ...mail,
      alreadySorted,
      ...(keys ? { labels: keys, skipsInbox: false } : {}),
      corrected: !!keys,
    };
  });
  return {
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
    config,
    current,
    invalid,
    waiting: !!pending,
    error,
    standard,
  };
};
