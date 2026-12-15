import { ServiceUnavailableException } from '@nestjs/common';

import { execFile } from 'node:child_process';
import { type Auth } from 'googleapis';
import { z } from 'zod';

const selection = z.object({
  id: z.string().min(1),
  label: z.string().nullable(),
});

export const reviewSchema = z.object({
  labels: z.array(z.looseObject({ key: z.string(), name: z.string() })),
  mails: z.array(selection.extend({ inInbox: z.boolean() }).loose()).max(200),
});

export const updatesSchema = z.object({
  historyId: z.string().regex(/^\d+$/),
  mails: z.array(selection.extend({ label: z.string() })),
});

export const sortera = async (
  client: Auth.OAuth2Client,
  account: string,
  options: { since: string } | { signal: AbortSignal },
): Promise<unknown> => {
  const { SORTERA_ACCOUNT_ID, SORTERA_TOKEN_FILE } = process.env;

  if (!SORTERA_ACCOUNT_ID || !SORTERA_TOKEN_FILE) {
    throw new ServiceUnavailableException();
  }

  const { token } = await client.getAccessToken();

  if (!token) throw new ServiceUnavailableException();

  // Keep the Google token off the command line and pass no other server secrets.
  const output = await new Promise<string>((resolve, reject) => {
    const child = execFile(
      '/usr/local/bin/sortera',
      ['review'],
      {
        env: {
          CLOUDFLARE_ACCOUNT_ID: SORTERA_ACCOUNT_ID,
          CLOUDFLARE_API_TOKEN_FILE: SORTERA_TOKEN_FILE,
        },
        signal: 'signal' in options ? options.signal : undefined,
        timeout: 90000,
        maxBuffer: 2 * 1024 * 1024,
      },
      (error, stdout) => (error ? reject(error) : resolve(stdout)),
    );

    child.stdin?.on('error', reject);
    child.stdin?.end(
      JSON.stringify({
        account,
        accessToken: token,
        since: 'since' in options ? options.since : undefined,
      }),
    );
  });

  return JSON.parse(output);
};
