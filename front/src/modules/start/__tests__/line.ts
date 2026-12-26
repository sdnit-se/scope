/**
 * The line by which the server says what was touched, as a page has it. It is let in at once, answers whoever asks whether it is still there, and
 * else says only what it is told to.
 */
export class Line {
  onopen?: () => void;
  onmessage?: (said: { data: string }) => void;
  onclose?: () => void;

  constructor() {
    lines.push(this);
    queueMicrotask(() => this.onopen?.());
  }

  say(words: string) {
    this.onmessage?.({ data: words });
  }

  send() {
    this.say('pong');
  }

  close() {
    queueMicrotask(() => this.onclose?.());
  }
}

const lines: Line[] = [];

/** Has the pages of a test hear by such lines, and gives back those that they open, the first first. */
export const linesHere = () => {
  lines.length = 0;
  globalThis.WebSocket = Line as unknown as typeof WebSocket;

  return lines;
};
