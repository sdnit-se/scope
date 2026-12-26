import { type Id, type Refusal, Refused, scope, useFind } from 'scope';

/** Large files go in pieces of exactly this many bytes, the last one maybe less. */
const PART = 1_048_576;
const AT_ONCE = 3;

/** Where a file is. */
export const fileAddress = (file: Id) => `/file/${file}`;

/** Has the browser keep a file. With an address to go to it would take that for leaving the page, and ask about what is not saved there. */
export const download = (file: Id) =>
  Object.assign(document.createElement('a'), {
    href: `${fileAddress(file)}?save=1`,
    download: '',
  }).click();

const sendPart = async (file: Id, n: number, part: Blob, signal?: AbortSignal) => {
  for (const wait of [300, 1500, 0]) {
    const answer = await fetch(`${fileAddress(file)}/${n}`, {
      method: 'POST',
      body: part,
      signal,
    }).catch((e) => {
      if (signal?.aborted || wait === 0) throw e;
    });
    if (answer?.ok) return;
    if (answer && (answer.status < 500 || wait === 0))
      throw new Refused(
        await answer
          .json()
          .catch((): Refusal => ({ code: 'busy', sentence: '' })),
      );
    await new Promise((next) => setTimeout(next, wait));
  }
};

/** The browser asks whoever leaves Scope while something is on its way that would be lost with the page. */
const asks = (event: BeforeUnloadEvent) => event.preventDefault();
let under = 0;
export const whileOnItsWay = async <T>(work: () => Promise<T>): Promise<T> => {
  if (under++ === 0) window.addEventListener('beforeunload', asks);
  try {
    return await work();
  } finally {
    if (--under === 0) window.removeEventListener('beforeunload', asks);
  }
};

/**
 * Sends a file and puts it on a record, or makes it the picture of the record. Nobody else sees it before all of it is there. It gives the
 * id of the file, and fails with what the server says.
 */
export const sendFile = (
  file: File,
  on: Id,
  how: { picture?: boolean; signal?: AbortSignal } = {},
): Promise<Id> => whileOnItsWay(() => sendWhole(file, on, how));

const sendWhole = async (
  file: File,
  on: Id,
  { picture = false, signal }: { picture?: boolean; signal?: AbortSignal },
): Promise<Id> => {
  const id = crypto.randomUUID();
  await scope.make('file', { name: file.name }, id);
  let next = 0;
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (next * PART < file.size) {
        const n = next++;
        await sendPart(id, n, file.slice(n * PART, (n + 1) * PART), signal);
      }
    }),
  );
  await scope.act('file.done', { id, on, size: file.size, picture });
  return id;
};

/** The files on a record, the newest first. Its picture is not one of them. */
export const useFiles = (on: Id) =>
  useFind('file', {
    fields: ['name', 'type', 'made_at'],
    where: {
      all: [
        { field: 'on', is: on },
        { field: 'type', empty: false },
        { field: 'picture', not: true },
      ],
    },
    order: ['-made_at'],
    limit: 2000,
  });

export type KeptFile = NonNullable<ReturnType<typeof useFiles>>[number];

const NAMED = /\/file\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/g;
const namedIn = (text: string) =>
  new Set([...text.matchAll(NAMED)].map(([, id]) => id));

/** Files that stand in a text go into the trash when they are taken out of it, and come back when somebody puts the text back. One of another record stays with that. */
export const keepWithText = async (before: string, after: string, on: Id) => {
  const [was, now] = [namedIn(before), namedIn(after)];
  const changes = [
    { ids: [...was].filter((id) => !now.has(id)), trash: true },
    { ids: [...now].filter((id) => !was.has(id)), trash: false },
  ]
    .filter(({ ids }) => ids.length > 0)
    .map(({ ids, trash }) => ({
      kind: 'file',
      where: {
        all: [
          { field: 'id', is: ids },
          { field: 'on', is: on },
        ],
      },
      trash,
    }));
  if (changes.length > 0) await scope.change(changes);
};

/**
 * A file that somebody has copied from another text goes when that text does, and has its rights. So this one gets a file of its own. Gives
 * the new ones by those that they were made from.
 */
export const ownFiles = async (before: string, after: string, on: Id) => {
  const was = namedIn(before);
  const fresh = [...namedIn(after)].filter((id) => !was.has(id));
  const own = new Map<string, Id>();
  if (fresh.length === 0) return own;
  // What was cut out there is in the trash by now.
  for (const trashed of [false, true]) {
    const { rows } = await scope.find('file', {
      fields: ['name', 'on'],
      where: { field: 'id', is: fresh },
      trashed,
    });
    for (const { id, name, on: there } of rows) {
      if (there?.id === on) continue;
      const got = await fetch(fileAddress(id));
      if (!got.ok) continue;
      own.set(id, await sendFile(new File([await got.blob()], name ?? ''), on));
    }
  }
  return own;
};

/** The same address or text, with these files in place of those. */
export const withFiles = (text: string, own: Map<string, Id>) =>
  text.replace(NAMED, (address, id) => {
    const file = own.get(id);
    return file ? fileAddress(file) : address;
  });
