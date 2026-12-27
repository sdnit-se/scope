/** Only addresses within Scope belong to the current program. The browser handles the four public schemes. */
export const href = (mount: string, value: string): string | undefined => {
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return
  // What is in a file is the server's to give, and no page of ours.
  if (value.startsWith('/file/')) return value
  if (value.startsWith('/') && !value.startsWith('//')) return mount + value
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value
}
