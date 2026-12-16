import { ServiceUnavailableException } from '@nestjs/common';
import { execFile } from 'node:child_process';
import { type Auth } from 'googleapis';
import { z } from 'zod';
const builtins = [
  'kunder',
  'uppdrag',
  'kandidater',
  'moten',
  'ekonomi',
  'aviseringar',
  'nyhetsbrev',
  'saljmail',
];
const key = z.string().regex(/^[a-z0-9-]{1,40}$/);
const label = z
  .object({
    key,
    name: z
      .string()
      .trim()
      .min(1)
      .max(32)
      .regex(/^[^/\p{Cc}]+$/u),
    on: z.boolean(),
    action: z.enum(['label', 'skipInbox']),
    when: z
      .array(
        z.object({
          field: z.enum(['from', 'to', 'subject']),
          contains: z.string().trim().min(1).max(255),
        }),
      )
      .max(50)
      .optional(),
    ask: z.string().trim().max(1000).optional(),
  })
  .refine(
    (item) => builtins.includes(item.key) || item.when?.length || item.ask,
  );
export const configSchema = z.object({
  model: z.string().optional(),
  labels: z
    .array(label)
    .min(1)
    .max(100)
    .refine(
      (items) =>
        new Set(items.map((item) => item.key)).size === items.length &&
        new Set(items.map((item) => item.name.normalize().toLowerCase()))
          .size === items.length,
    ),
});
export type Config = z.infer<typeof configSchema>;
export const selection = z.object({
  id: z.string().min(1),
  labels: z.array(key),
  skipsInbox: z.boolean(),
});
export const reviewSchema = z.object({
  labels: z.array(
    z.looseObject({ key, name: z.string(), canSkipInbox: z.boolean() }),
  ),
  unasked: z.array(key),
  mails: z
    .array(
      selection
        .extend({ inInbox: z.boolean(), evidence: z.looseObject({}) })
        .loose(),
    )
    .max(200),
});
export const updatesSchema = z.object({
  historyId: z.string().regex(/^\d+$/),
  mails: z.array(selection),
});
export const sortera = async (
  request:
    | {
        client: Auth.OAuth2Client;
        account: string;
        config?: Config;
        since?: string;
      }
    | { config: Config; mails: object[]; ask?: boolean },
  signal?: AbortSignal,
): Promise<unknown> => {
  const { SORTERA_ACCOUNT_ID, SORTERA_TOKEN_FILE } = process.env;
  if (!SORTERA_ACCOUNT_ID || !SORTERA_TOKEN_FILE)
    throw new ServiceUnavailableException();
  const review = 'client' in request;
  const input = review
    ? {
        account: request.account,
        config: request.config,
        since: request.since,
        accessToken: (await request.client.getAccessToken()).token,
      }
    : request;
  if ('accessToken' in input && !input.accessToken)
    throw new ServiceUnavailableException();
  // Keep the Google token off the command line and pass no other server secrets.
  const output = await new Promise<string>((resolve, reject) => {
    const child = execFile(
      '/usr/local/bin/sortera',
      [review ? 'review' : 'decide'],
      {
        env: {
          CLOUDFLARE_ACCOUNT_ID: SORTERA_ACCOUNT_ID,
          CLOUDFLARE_API_TOKEN_FILE: SORTERA_TOKEN_FILE,
        },
        signal,
        timeout: 90000,
        maxBuffer: 8 * 1024 * 1024,
      },
      (error, stdout) => (error ? reject(error) : resolve(stdout)),
    );
    child.stdin?.on('error', reject);
    child.stdin?.end(JSON.stringify(input));
  });
  return JSON.parse(output);
};
export const skipped = (review: z.infer<typeof reviewSchema>) =>
  review.mails
    .filter((mail) => mail.skipsInbox)
    .map((mail) => selection.parse(mail));
