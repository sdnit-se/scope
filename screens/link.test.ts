import { expect, test } from 'bun:test'
import { href } from './host/link.ts'

test('only Scope links take the prefix, and only web, mail and phone links leave the page', () => {
  expect(href('/next', '/people?words=kim')).toBe('/next/people?words=kim')
  expect(href('/next', '/file/0a?save=1')).toBe('/file/0a?save=1')
  expect(href('/next', '/auth/google?back=%2Fnext%2Fdeal')).toBe('/auth/google?back=%2Fnext%2Fdeal')
  for (const link of ['https://example.test', 'http://example.test', 'mailto:kim@example.test', 'tel:+46123']) expect(href('/next', link)).toBe(link)
  for (const link of ['//example.test', '/\\example.test', '/\t/example.test', 'javascript:', 'data:', 'file:', 'people']) expect(href('/next', link)).toBeUndefined()
})
