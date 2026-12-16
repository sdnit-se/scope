import { t } from '@lingui/core/macro';
import { useState } from 'react';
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
type OtherAction =
  | 'confirm'
  | 'cancel'
  | 'connect'
  | 'save'
  | 'status'
  | 'correct';
export const send = async <Result>(
  body: object,
  request?: AbortController,
): Promise<Result> => {
  const response = await fetch(
    `${REACT_APP_SERVER_BASE_URL}/rest/metadata/mail-sorting${request ? '/personal' : ''}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: request?.signal,
    },
  );
  if (!response.ok) throw new Error();
  return response.json();
};

export const load = () => send<Status>({ action: 'status' }).catch(() => null);
export const read = () => {
  const request = new AbortController();
  const first = send<Review>({ limit: 8 }, request).catch(() => null);
  const data = first
    .then((sample) => (sample?.previewId ? sample : send<Review>({}, request)))
    .catch(() => null);
  return { request, first, data, id: crypto.randomUUID() };
};

export const useMailSorting = (initial: Status | null) => {
  const [status, setStatus] = useState(initial);
  const [preview, setPreview] = useState(() =>
    initial?.account && !initial.plan ? read() : undefined,
  );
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
  const run = async (action: Operation | OtherAction, options: object = {}) => {
    if (busy) return false;
    setBusy(true);
    setNotice('');
    const command = { action, account: status?.account, ...options };
    try {
      let result = await send<Status & { url?: string }>(command);
      if (result.url) {
        location.assign(result.url);
        return false;
      }
      while (action === 'undo' && result.undoCount) {
        const previous = result.undoCount;
        result = await send<Status>(command);
        if ((result.undoCount ?? 0) >= previous) throw new Error();
      }
      setStatus(result);
      setDialog(undefined);
      if (action === 'undo')
        setNotice(t`Sorting paused. Your label and inbox changes were kept.`);
      if (action === 'start' || action === 'confirm')
        setNotice(t`Sorting saved. You can undo sorting here.`);
      if (action === 'disconnect')
        setNotice(t`Gmail disconnected. Your mail and CRM sync are unchanged.`);
      if (!['save', 'stop', 'correct'].includes(action))
        setPreview(result.account ? read() : undefined);
      return true;
    } catch {
      setStatus(await load());
      setDialog(undefined);
      setNotice(
        t`Could not complete the request. Check the latest status and try again.`,
      );
      return false;
    } finally {
      setBusy(false);
    }
  };
  return {
    status,
    busy,
    notice,
    run,
    preview,
    setPreview,
    cancelRead: () => {
      preview?.request.abort();
      setPreview(undefined);
    },
    dialog,
    setDialog,
  };
};
export type Controls = ReturnType<typeof useMailSorting>;
