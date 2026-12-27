import { expect, test } from 'bun:test'
import { after, pages, separate } from './later.ts'

test('a new page comes first, including another address of the same kind of page', () => {
  const all = pages(`
    web.page<page.First, page.At, str>("new"),
    web.page<page.Settings, page.At, str>("settings"),
    web.page<page.Settings, page.At, str>("me"),
    web.page<page.Figures, page.At, str>("figures"),
  `)
  expect(after(all)).toEqual([{ name: 'figures', type: 'Figures' }])
})

test('only a named page and what it alone calls can come later', () => {
  const method = 'blood$screens_page.web_Page_FiguresAt_FiguresSaid_for_Figures_ab23$f45'
  const wat = `
 (elem $0 (i32.const 1) $qfnthunk_one $qfnthunk_two $shared_table)
 (export "start" (func $start))
 (func $start
   (call $also_here)
 )
 (func $qfnthunk_one
   (call $${method})
 )
 (func $qfnthunk_two
   (return_call $shared)
 )
 (func $${method}
   (call $shared)
   (call $also_here)
   (call $shared_table)
   (ref.func $private)
 )
 (func $shared)
 (func $shared_table)
 (func $also_here)
 (func $private
   (call $private)
 )
`
  expect(separate(wat, new Set(['Figures']))).toEqual(['qfnthunk_one', method, 'private'])
  expect(separate(wat, new Set(['Figure']))).toEqual([])
  const mixed = wat.replace('(call $' + method + ')', '$& (call $blood$screens_page.web_Page_At_Said_for_First_13$e)')
  expect(separate(mixed, new Set(['Figures']))).toEqual([])
})
