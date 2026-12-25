import { type Id } from 'scope';

/** How many are remembered. A seller speaks with some twenty customers a day. */
const MANY = 50;
const KEY = 'scope-lately';

/** The records that somebody has opened in this browser, the latest first. Among those called alike a search shows them first. */
export const lately = (): Id[] => {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');

    return Array.isArray(kept)
      ? kept.filter((id): id is Id => typeof id === 'string')
      : [];
  } catch {
    // The browser keeps nothing here.
    return [];
  }
};

export const opened = (id: Id) => {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify(
        [id, ...lately().filter((other) => other !== id)].slice(0, MANY),
      ),
    );
  } catch {
    // Then nobody stands first for it, and nothing else is lost.
  }
};
