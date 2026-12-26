const beginOf = (bytes: ArrayBuffer) =>
  String.fromCharCode(...new Uint8Array(bytes).slice(0, 2));

/** What stands in a file of text. Letters of an older Excel are tried when they are not the usual ones. */
export const textOf = (bytes: ArrayBuffer) => {
  if (beginOf(bytes) === '\xff\xfe')
    return new TextDecoder('utf-16le').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
};
