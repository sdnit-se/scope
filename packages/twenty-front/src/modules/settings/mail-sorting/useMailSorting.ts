import { t } from '@lingui/core/macro';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { REACT_APP_SERVER_BASE_URL } from '~/config';

const text = z.string();
const flag = z.boolean();
const keys = z.array(text);
const rule = z.object({
  field: z.enum(['from', 'to', 'subject']),
  contains: text,
});
const label = z.object({
  key: text.min(1),
  name: text,
  on: flag,
  action: z.enum(['label', 'skipInbox']),
  when: z.array(rule).optional(),
  ask: text.optional(),
});
const config = z.object({ labels: z.array(label), model: text.optional() });
const mail = z.object({
  id: text.min(1),
  threadId: text,
  fromName: text,
  fromAddress: text,
  subject: text,
  snippet: text,
  date: text,
  inInbox: flag,
  alreadySorted: flag.optional(),
  corrected: flag.optional(),
  labels: keys,
  skipsInbox: flag,
  outcome: z.enum(['alone', 'labelled', 'undecided']),
  held: text.nullable(),
  why: z.object({
    who: text.nullable(),
    what: text.nullable(),
    by: z.record(text, z.enum(['kind', 'rule', 'ask'])),
  }),
  evidence: z.looseObject({
    mail: z.looseObject({ id: text }),
    facts: z.looseObject({ sender: text }).optional(),
  }),
});
const savedReview = z.object({
  previewId: text.min(1),
  readAt: z.int().positive(),
  account: text.min(1),
  automatic: flag,
  factsScope: text.optional(),
  config: config.optional(),
  labels: z.array(label.extend({ canSkipInbox: flag })),
  mails: z
    .array(mail.refine((row) => row.id === row.evidence.mail.id))
    .max(200),
  unasked: keys,
  unread: z.int().nonnegative(),
  total: z.int().nonnegative(),
});
export type Rule = z.infer<typeof rule>;
export type Label = z.infer<typeof label>;
export type Mail = z.infer<typeof mail>;
type Saved = z.infer<typeof savedReview>;
export type Review = Partial<Saved> &
  Pick<Saved, 'labels' | 'mails' | 'unasked'>;
export type Status = {
  available: boolean;
  account?: string;
  canLabel?: boolean;
  automatic?: boolean;
  factsScope?: string;
  interrupted?: boolean;
  undoCount?: number;
  plan?: { id: string; count: number; leaving: number; future: boolean };
};
export type Operation = 'stop' | 'undo' | 'disconnect' | 'reconnect' | 'start';
type Reset = 'cancelled' | 'refresh';
type Action = 'confirm' | 'cancel' | 'connect' | 'save' | 'correct';
export const tabPreview = (review?: Review | null) => {
  const key = 'mail-sorting.preview';
  try {
    if (review === undefined) {
      const saved = sessionStorage.getItem(key);
      return saved ? savedReview.parse(JSON.parse(saved)) : undefined;
    }
    sessionStorage.removeItem(key);
    if (review) sessionStorage.setItem(key, JSON.stringify(review));
  } catch {
    return;
  }
};
export const useMailSorting = (initial?: Status) => {
  const [request, setRequest] = useState<AbortController>();
  useEffect(() => () => request?.abort(), [request]);
  const [status, setStatus] = useState<Status | null | undefined>(initial);
  const [preview, setPreview] = useState<Review | null | Reset>();
  const [partial, setPartial] = useState(0);
  const [dialog, setDialog] = useState<Operation>();
  const discard = () => {
    tabPreview(null);
    setPreview('refresh');
    setDialog(undefined);
  };
  const post = async (body: object, signal?: AbortSignal) => {
    const url = `${REACT_APP_SERVER_BASE_URL}/rest/metadata/mail-sorting`;
    const response = await fetch('action' in body ? url : url + '/personal', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });

    if (
      !signal?.aborted &&
      [400, 409].includes(response.status) &&
      'previewId' in body
    )
      discard();
    if (!response.ok) throw new Error();
    return response;
  };
  const send = <Result>(body: object, signal?: AbortSignal) =>
    post(body, signal).then((response): Promise<Result> => response.json());
  const load = (signal?: AbortSignal) =>
    send<Status>({ action: 'status' }, signal).catch(() => null);
  const matches = (next?: Partial<Status> | null, current = status) =>
    next?.account === current?.account &&
    next?.automatic === current?.automatic &&
    next?.factsScope === current?.factsScope;
  const read = async (refresh = false, keep = 0) => {
    setPartial(0);
    const controller = new AbortController();
    const { signal } = controller;
    setRequest(controller);
    if (!keep) setPreview(undefined);
    const state = await load(signal);
    if (signal.aborted) return;
    if (keep && !matches(state)) {
      keep = 0;
      setPreview(undefined);
    }
    setStatus(state);
    const saved =
      refresh || !state?.account || state.plan ? null : tabPreview();
    if (
      saved &&
      matches(saved, state) &&
      !saved.unread &&
      saved.total === saved.mails.length &&
      saved.readAt <= Date.now() &&
      Date.now() - saved.readAt < 600_000
    )
      return setPreview(saved);
    if (state) tabPreview(null);
    if (!state?.account || state.plan) return;
    const review: Review = { labels: [], mails: [], unasked: [] };
    const { mails } = review;
    let frame = 0;
    const show = () => {
      frame = 0;
      if (signal.aborted) return;
      if (review.previewId || (mails.length && mails.length >= keep))
        setPreview({ ...review, mails: mails.slice() });
    };
    try {
      const { account, automatic } = state;
      const { body } = await post({ account, automatic }, signal);
      const reader = body?.pipeThrough(new TextDecoderStream()).getReader();
      let rest = '';
      let summary: Partial<Review> | undefined;
      while (reader && !signal.aborted) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = (rest + value).split('\n');
        rest = lines.pop() ?? '';
        if (!frame) frame = requestAnimationFrame(show);
        for (const line of lines) {
          const { mail, ...fields }: Partial<Review> & { mail?: Mail } =
            JSON.parse(line);
          if (summary || 'failed' in fields) throw new Error();
          if (mail) mails.push(mail);
          else if (fields.previewId) summary = fields;
          else Object.assign(review, fields);
        }
      }
      if (signal.aborted || rest || !summary) throw new Error();
      Object.assign(review, summary);
      if (!review.unread)
        Object.assign(review, {
          account,
          automatic,
          factsScope: state.factsScope,
          readAt: Date.now(),
        });
      if (!frame) requestAnimationFrame(show);
    } catch {
      if (signal.aborted) return;
      if (mails.length || keep) setPartial(Math.max(keep, mails.length));
      else setPreview(null);
    }
  };
  useEffect(() => {
    if (initial) return;
    const timer = setTimeout(read, 0);
    return () => clearTimeout(timer);
  }, [initial]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(() => {
    const result = new URLSearchParams(location.search).get('sortera');
    if (result === 'failed')
      return t`Could not connect. Choose the same Google account and allow the requested access.`;
    if (result === 'cancelled')
      return t`Google connection cancelled. Nothing changed in Gmail.`;
    return '';
  });
  const run = async (action: Operation | Action, options: object = {}) => {
    if (busy) return false;
    setBusy(true);
    setNotice('');
    const signal = request?.signal;
    const command = { action, account: status?.account, ...options };
    try {
      let result = await send<Status & { url?: string }>(command, signal);
      const reset =
        !matches(result) || (action !== 'correct' && action !== 'save');
      if (reset) tabPreview(null);
      if (result.url) {
        location.assign(result.url);
        return false;
      }
      while (action === 'undo' && result.undoCount) {
        const previous = result.undoCount;
        result = await send<Status>(command, signal);
        if ((result.undoCount ?? 0) >= previous) throw new Error();
      }
      if (signal?.aborted) return false;
      setDialog(undefined);
      if (action === 'undo')
        setNotice(t`Sorting paused. Your label and inbox changes were kept.`);
      if (action === 'start' || action === 'confirm')
        setNotice(t`Sorting saved. You can undo sorting here.`);
      if (action === 'disconnect')
        setNotice(t`Gmail disconnected. Your mail and CRM sync are unchanged.`);
      if (reset) clear('refresh');
      setStatus(result);
      return true;
    } catch {
      if (signal?.aborted) return false;
      const latest = await load(signal);
      if (signal?.aborted) return false;
      if (!matches(latest)) discard();
      setStatus(latest);
      setDialog(undefined);
      setNotice(
        t`Could not complete the request. Check the latest status and try again.`,
      );
      return false;
    } finally {
      setBusy(false);
    }
  };
  const clear = (reason: Reset) => {
    request?.abort();
    setRequest(new AbortController());
    setPreview(reason);
  };
  const retry = () => read(true, partial);
  const cancelRead = () => clear('cancelled');
  const actions = { send, run, retry, partial, cancelRead, setDialog };
  return { status, busy, notice, preview, dialog, ...actions };
};
export type Controls = ReturnType<typeof useMailSorting>;
