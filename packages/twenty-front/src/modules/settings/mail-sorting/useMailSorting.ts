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
  config?: Config;
  labels: (Label & { canSkipInbox: boolean })[];
  mails: Mail[];
  unasked: string[];
  unread?: number;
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
type Action = 'confirm' | 'cancel' | 'connect' | 'save' | 'correct';
export const send = async <Result>(
  body: object,
  signal?: AbortSignal,
): Promise<Result> => {
  const url = `${REACT_APP_SERVER_BASE_URL}/rest/metadata/mail-sorting`;
  const response = await fetch('action' in body ? url : url + '/personal', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new Error();
  return response.json();
};

const load = (signal?: AbortSignal) =>
  send<Status>({ action: 'status' }, signal).catch(() => null);

export const useMailSorting = (initial?: Status) => {
  const [request, setRequest] = useState<AbortController>();
  useEffect(() => () => request?.abort(), [request]);
  const [status, setStatus] = useState<Status | null | undefined>(initial);
  const [preview, setPreview] = useState<Review | null | 'cancelled'>();
  const [partial, setPartial] = useState(false);
  const read = async (account?: Status, keep = false) => {
    setPartial(false);
    const controller = new AbortController();
    setRequest(controller);
    const { signal } = controller;
    if (!account) setStatus(undefined);
    const state = account ?? (await load(signal));
    if (signal.aborted) return;
    setStatus(state);
    if (!keep) setPreview(undefined);
    if (!state?.account || state.plan) return;
    const fetchReview = (body: object) =>
      send<Review>(body, signal).catch(() => null);
    if (!keep) {
      const sample = await fetchReview({ limit: 8 });
      if (signal.aborted) return;
      if (sample?.mails.length || sample?.previewId) setPreview(sample);
      if (sample?.previewId) return;
      keep = !!sample?.mails.length;
    }
    const full = await fetchReview({});
    if (signal.aborted) return;
    if (!full && keep) setPartial(true);
    else setPreview(full);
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
      if (['save', 'stop', 'correct'].includes(action)) setStatus(result);
      else void read(result);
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
  const cancelRead = () => {
    request?.abort();
    setRequest(new AbortController());
    setPreview('cancelled');
  };
  const retry = () => read(status ?? undefined, partial);
  const actions = { run, retry, partial, cancelRead, setDialog };
  return { status, busy, notice, preview, dialog, ...actions };
};
export type Controls = ReturnType<typeof useMailSorting>;
