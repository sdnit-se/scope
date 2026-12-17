import { t } from '@lingui/core/macro';
import { useEffect, useState } from 'react';
import { REACT_APP_SERVER_BASE_URL } from '~/config';

export type Rule = { field: 'from' | 'to' | 'subject'; contains: string };
export type Label = {
  key: string;
  name: string;
  on: boolean;
  action: 'label' | 'skipInbox';
  when?: Rule[];
  ask?: string;
};
export type Config = { labels: Label[]; model?: string };
export type Mail = {
  id: string;
  threadId: string;
  fromName: string;
  fromAddress: string;
  subject: string;
  snippet: string;
  date: string;
  inInbox: boolean;
  alreadySorted?: boolean;
  corrected?: boolean;
  labels: string[];
  skipsInbox: boolean;
  outcome: 'alone' | 'labelled' | 'undecided';
  held: string | null;
  why: {
    who: string | null;
    what: string | null;
    by: Record<string, 'kind' | 'rule' | 'ask'>;
  };
  evidence: object;
};
export type Review = {
  previewId?: string;
  readAt?: number;
  account?: string;
  automatic?: boolean;
  config?: Config;
  labels: (Label & { canSkipInbox: boolean })[];
  mails: Mail[];
  unasked: string[];
  unread?: number;
  total?: number;
};
export type Status = {
  available: boolean;
  account?: string;
  canLabel?: boolean;
  automatic?: boolean;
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
    if (review === undefined)
      return JSON.parse(sessionStorage.getItem(key) ?? 'null') as Review | null;
    sessionStorage.removeItem(key);
    if (review) sessionStorage.setItem(key, JSON.stringify(review));
  } catch {
    return;
  }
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
  if (response.status === 409 && 'previewId' in body) tabPreview(null);
  if (!response.ok) throw new Error();
  return response;
};
export const send = <Result>(body: object, signal?: AbortSignal) =>
  post(body, signal).then((response): Promise<Result> => response.json());

const load = (signal?: AbortSignal) =>
  send<Status>({ action: 'status' }, signal).catch(() => null);

export const useMailSorting = (initial?: Status) => {
  const [request, setRequest] = useState<AbortController>();
  useEffect(() => () => request?.abort(), [request]);
  const [status, setStatus] = useState<Status | null | undefined>(initial);
  const [preview, setPreview] = useState<Review | null | Reset>();
  const [partial, setPartial] = useState(0);
  const read = async (account?: Status, keep = 0) => {
    setPartial(0);
    const controller = new AbortController();
    const { signal } = controller;
    setRequest(controller);
    if (!account) setStatus(undefined);
    const state = account ?? (await load(signal));
    if (signal.aborted) return;
    setStatus(state);
    const saved =
      account || !state?.account || state.plan ? null : tabPreview();
    if (
      saved?.previewId &&
      saved.account === state?.account &&
      saved.automatic === state?.automatic &&
      saved.readAt &&
      Date.now() - saved.readAt < 600_000 &&
      [saved.mails, saved.labels, saved.unasked].every(Array.isArray)
    )
      return setPreview(saved);
    if (state) tabPreview(null);
    if (!keep) setPreview(undefined);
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
      const { body } = await post({}, signal);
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
      const { account, automatic } = state;
      if (!review.unread)
        Object.assign(review, { account, automatic, readAt: Date.now() });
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
  const [dialog, setDialog] = useState<Operation>();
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
      const reset = action !== 'correct' && action !== 'save';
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
      setStatus(await load(signal));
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
  const retry = () => read(status ?? undefined, partial);
  const cancelRead = () => clear('cancelled');
  const actions = { run, retry, partial, cancelRead, setDialog };
  return { status, busy, notice, preview, dialog, ...actions };
};
export type Controls = ReturnType<typeof useMailSorting>;
