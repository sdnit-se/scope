import { t } from '@lingui/core/macro';
import { useEffect, useState } from 'react';

import { REACT_APP_SERVER_BASE_URL } from '~/config';

import { type SortingChoices } from './MailSortingStart';

export type SortingStatus = {
  available: boolean;
  account?: string;
  canLabel: boolean;
  automatic: boolean;
  savedNames?: Record<string, string>;
  interrupted?: boolean;
  undoCount: number;
  plan?: { id: string; count: number; future: boolean; names: string[] };
};

type Command =
  | { action: 'connect' | 'cancel' | 'status' }
  | ({ action: 'start'; previewId: string } & SortingChoices)
  | { action: 'confirm'; id: string }
  | { action: 'stop' | 'disconnect' | 'undo' | 'reconnect'; account: string };

export const sortingEndpoint = `${REACT_APP_SERVER_BASE_URL}/rest/metadata/mail-sorting`;

const send = async (
  command: Command,
  signal?: AbortSignal,
): Promise<SortingStatus & { url?: string }> => {
  const response = await fetch(sortingEndpoint, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal,
  });

  if (!response.ok) throw new Error();

  return response.json();
};

const returnMessage = () => {
  const result = new URLSearchParams(window.location.search).get('sortera');

  if (result === 'failed')
    return t`Could not connect. Choose the same Google account and allow the requested access.`;
  if (result === 'cancelled')
    return t`Google connection cancelled. Nothing changed in Gmail.`;
  if (result === 'connected')
    return t`Gmail connected. You can now preview your messages.`;

  return '';
};

export const useMailSorting = (enabled: boolean) => {
  const [status, setStatus] = useState<SortingStatus>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(returnMessage);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!enabled) return;
    const request = new AbortController();

    void send({ action: 'status' }, request.signal)
      .then((result) => {
        if (!request.signal.aborted) setStatus(result);
      })
      .catch(() => {
        if (!request.signal.aborted)
          setError(t`Could not load sorting settings.`);
      });

    return () => request.abort();
  }, [enabled]);

  const run = async (command: Command) => {
    if (busy) return false;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      let result = await send(command);

      if (result.url) {
        window.location.assign(result.url);

        return false;
      }

      setStatus(result);
      while (command.action === 'undo' && result.undoCount > 0) {
        const previous = result.undoCount;
        result = await send(command);
        if (result.undoCount >= previous) throw new Error();
        setStatus(result);
      }
      if (command.action === 'undo')
        setNotice(
          t`Sorting stopped. Labels on messages you changed later were left alone.`,
        );
      if (command.action === 'confirm')
        setNotice(
          t`Sorting saved. Existing labels and messages outside the inbox were left alone.`,
        );
      if (command.action === 'disconnect')
        setNotice(
          t`Sortera disconnected. Gmail and your other connections are unchanged.`,
        );

      return true;
    } catch {
      if (command.action === 'confirm' || command.action === 'undo') {
        // A failed batch may have already saved changes the seller can undo.
        await send({ action: 'status' }).then(setStatus, () => undefined);
      }
      setError(
        command.action === 'start' || command.action === 'confirm'
          ? t`Could not finish sorting. Check the latest status and try a fresh preview.`
          : t`Could not complete the request. Check the latest status and try again.`,
      );

      return false;
    } finally {
      setBusy(false);
    }
  };

  return { status, busy, error, notice, run };
};
