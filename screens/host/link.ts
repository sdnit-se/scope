export const href = (mount: string, value: string): string | undefined => {
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return
  if (value.startsWith('/file/') || value.startsWith('/auth/') || value === '/privacy') return value
  if (value.startsWith('/') && !value.startsWith('//')) return mount + value
  if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value
}
