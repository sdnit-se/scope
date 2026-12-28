#!/usr/bin/env bun
// Writes in the text of a note as people do, in one engine, and says what did not go as it should: `./start company -- screens/writing.ts`, some fifteen seconds, or one part of it by its name, such as `puts`. `BROWSER=webkit@1.60.0` before it is
// Safari 26.4 and `firefox@1.54.2` Firefox 140.
import { mkdirSync } from 'node:fs'
import { at, colleague, ends_by, engine, pictures, starts, type How, type Page } from './stage.ts'

const bad: string[] = []
let good = 0
const is = (what: string, now: unknown, wants: unknown = true) => { if (JSON.stringify(now) === JSON.stringify(wants)) good++; else bad.push(`${what}: ${JSON.stringify(now)} and not ${JSON.stringify(wants)}`) }
mkdirSync(pictures, { recursive: true })
ends_by(engine === 'chromium' ? 160 : 300, () => `${good} held\n${bad.join('\n')}`)
const browser = await starts()

/** A company, and what to write in there. Each trial of each engine has one of its own, or they would change each other's, and what is written is taken back, since a customer stands where the last note puts it. */
const opens = async (nth: number, how: How = {}) => {
  const mine = await colleague(browser, how), page = await mine.newPage()
  page.setDefaultTimeout(engine === 'chromium' ? 12_000 : 15_000)
  page.on('pageerror', (one) => { if (!/due to access control checks|^ResizeObserver loop/.test(one.message)) bad.push(`error: ${one.message} ${one.stack?.split('\n').slice(1, 8).join(' < ') ?? ''}`) })
  await page.goto(`${at}/customers?view=all`); await page.locator('[role=row] a').nth(['chromium', 'webkit', 'firefox'].indexOf(engine) * 6 + nth).click()
  await page.getByRole('textbox', { name: 'Write a note' }).waitFor()
  return page
}
/** A colleague writes another city, and that has come here. */
const changed = async (page: Page, nth: number) => {
  const other = await opens(nth, { as: 'colleague' }), name = `Trial ${Date.now() % 100_000}`
  await other.locator('aside').getByRole('link', { name: 'Details' }).click(); await other.locator('aside').getByRole('button', { name: /^City(:|$)/ }).click(); await other.getByRole('textbox', { name: 'City', exact: true }).fill(name); await other.keyboard.press('Enter')
  await page.waitForFunction((name) => document.body.innerText.includes(name), name); await other.context().close()
}
/** A note in the history is one line until somebody opens it. */
const opened = async (page: Page, words: string) => {
  const note = page.locator('aside article').filter({ hasText: words }).first(), press = note.getByRole('button', { name: words }).first(); await press.waitFor()
  if (await press.getAttribute('aria-expanded') !== 'true') await press.click()
  return note
}
const text = (page: Page) => page.getByRole('textbox', { name: 'Write a note' })
/** The lines as they stand there, and `|` where the caret is, or where what is marked begins and ends. */
const now = (page: Page) => page.evaluate(() => {
  const it = getSelection()!, all = [...document.querySelectorAll<HTMLElement>('[contenteditable=true] [data-line]')]
  const at = (line: HTMLElement, node: Node, offset: number) => { if (!line.contains(node)) return -1; const range = document.createRange(); range.setStart(line, 0); range.setEnd(node, offset); return range.toString().length }
  return all.map((line) => { let said = line.textContent!; for (const n of [...new Set([at(line, it.anchorNode!, it.anchorOffset), at(line, it.focusNode!, it.focusOffset)])].sort((a, b) => b - a)) if (n >= 0) said = `${said.slice(0, n)}|${said.slice(n)}`; return said })
})
/** What Blood holds of it. Both have to be the same after everything. */
const held = (page: Page) => page.evaluate(() => {
  const state = (globalThis as any).scope.state(), one = state.slots.map((s: any) => s.slot.value).filter((s: string) => s.startsWith('{"lines"')).map((s: string) => JSON.parse(s)).at(-1)
  return one.lines.map((l: any) => { let said = (l.runs ?? []).map((r: any) => r.text).join(''); for (const n of [...new Set([one.marked.from, one.marked.to].filter((p: any) => p.line === l.id).map((p: any) => p.at))].sort((a: any, b: any) => b - a) as number[]) said = `${said.slice(0, n)}|${said.slice(n)}`; return said })
})
const reads = async (page: Page, what: string, wants: string[]) => { await page.waitForTimeout(40); is(what, await now(page), wants); is(`${what}, in Blood`, await held(page), wants) }
/** What stands in a text that keeps more than its lines. */
const stands_now = async (page: Page, what: string, wants: string[]) => { await page.waitForTimeout(40); is(what, await now(page), wants) }
const tells = async (what: string, does: () => Promise<unknown>) => { try { await does() } catch (e) { bad.push(`${what}: ${(e as Error).message.split('\n').slice(0, 3).join(' ')}`) } }
const empties = async (page: Page) => { await text(page).click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace') }

const plain = async () => {
  const page = await opens(0), keys = page.keyboard
  await tells('plain writing', async () => {
    await text(page).click(); await reads(page, 'a press gives the keyboard to it', ['|'])
    await keys.type('Called Åsa'); await reads(page, 'letters', ['Called Åsa|'])
    for (let i = 0; i < 4; i++) await keys.press('ArrowLeft')
    await keys.type(' x'); await reads(page, 'letters in the middle', ['Called x| Åsa'])
    await keys.press('Backspace'); await keys.press('Backspace'); await reads(page, 'and taken away', ['Called| Åsa'])
    await keys.press('End'); await keys.press('Enter'); await reads(page, 'Enter', ['Called Åsa', '|'])
    await keys.type('two'); await keys.press('Enter'); await keys.type('three'); await reads(page, 'more lines', ['Called Åsa', 'two', 'three|'])
    await keys.press('Home'); await keys.press('Backspace'); await reads(page, 'the line before', ['Called Åsa', 'two|three'])
    await keys.press('Enter'); await keys.press('ArrowUp'); await keys.press('End'); await keys.press('Delete'); await reads(page, 'and the line after', ['Called Åsa', 'two|three'])
    await keys.press('Shift+Enter'); await reads(page, 'a break in a line', ['Called Åsa', 'two\n|three'])
    await keys.press('ControlOrMeta+z'); await reads(page, 'taken back', ['Called Åsa', 'two|three'])
    await keys.press('ControlOrMeta+Shift+z'); await reads(page, 'and done again', ['Called Åsa', 'two\n|three'])
    await keys.press('ControlOrMeta+a'); await keys.type('y'); await reads(page, 'all of it marked and written over', ['y|'])
    await keys.press('Backspace'); await reads(page, 'nothing is left', ['|'])
    await keys.type('🙂🇸🇪å'); await keys.press('Backspace'); await keys.press('Backspace'); await reads(page, 'a flag is one letter', ['🙂|'])
    await empties(page); await keys.type('one word'); await keys.press('ControlOrMeta+Backspace'); await reads(page, 'a word', ['one |'])
  })
  await tells('one step back', async () => {
    await empties(page); await keys.type('abcd'); await keys.press('ArrowLeft'); await keys.press('ArrowLeft'); await page.waitForTimeout(1_000)
    await keys.type('XY'); await keys.press('ControlOrMeta+z'); await reads(page, 'takes back what was typed in one go, and the caret stands where it did', ['ab|cd'])
    await keys.type('Z'); await reads(page, 'so that one writes on there', ['abZ|cd'])
  })
  await tells('a caret that never jumps', async () => {
    await empties(page); await keys.type('abcdefgh'); for (let i = 0; i < 4; i++) await keys.press('ArrowLeft')
    // As quick as a machine can, with answers from the server among them.
    for (const one of 'UVWXYZ') await keys.press(one)
    await reads(page, 'in the middle of a word, quickly', ['abcdUVWXYZ|efgh'])
    await changed(page, 0)
    await reads(page, 'when a colleague changes the company', ['abcdUVWXYZ|efgh'])
    await keys.type('1'); await reads(page, 'and on it goes', ['abcdUVWXYZ1|efgh'])
    await text(page).locator('[data-line]').first().click({ position: { x: 2, y: 8 } }); await keys.type('2'); await reads(page, 'where one presses', ['2|abcdUVWXYZ1efgh'])
  })
  await tells('back where one was', async () => {
    const plus = () => page.getByRole('button', { name: 'Insert', exact: true })
    const shut = () => page.waitForFunction(() => !document.querySelector('[popover]:popover-open'))
    // What the browser closes itself, as at Android's way back, gives the keyboard to the text and says so only later.
    const native = () => page.evaluate(() => { for (const one of document.querySelectorAll<HTMLElement>('[popover]:popover-open')) one.hidePopover() })
    const ways: [string, () => Promise<unknown>, () => Promise<unknown>][] = [
      ['the line', () => keys.press('ControlOrMeta+k'), () => keys.press('Escape')], ['a menu', () => plus().click(), () => keys.press('Escape')], ['a menu that the browser closes', () => plus().click(), native],
    ]
    for (const [what, opens, closes] of ways) {
      await empties(page); await keys.type('before after'); for (let n = 0; n < 5; n++) await keys.press('ArrowLeft')
      await opens(); await page.waitForSelector('[popover]:popover-open'); await closes(); await shut(); await page.waitForTimeout(60)
      is(`${what} gives the keyboard back`, await page.evaluate(() => (document.activeElement as HTMLElement).contentEditable), 'true')
      await keys.type('and '); await reads(page, `after ${what} one writes on where one was`, ['before and |after'])
    }
    await empties(page); await keys.type('before after'); for (let n = 0; n < 5; n++) await keys.press('ArrowLeft')
    await keys.press('Shift+Tab'); await page.waitForTimeout(60); await text(page).evaluate((it) => (it as HTMLElement).focus()); await keys.type('and '); await reads(page, 'and when the keyboard comes back to it', ['before and |after'])
    await keys.press('Shift+Tab'); await text(page).fill('all of it'); await reads(page, 'but what is marked at once when it gets the keyboard is written over', ['all of it|'])
  })
  await tells('keeping and sending', async () => {
    const first = `first ${Date.now() % 100_000}`; await empties(page); await keys.type(first); await keys.press('Enter'); await keys.type('second'); await page.reload(); await text(page).waitFor(); await page.waitForTimeout(150)
    is('what was written is there after the page was loaded anew', (await now(page)).map((one) => one.replace('|', '')), [first, 'second'])
    await text(page).click(); await keys.press('ControlOrMeta+End'); await keys.type('!'); await keys.press('ControlOrMeta+Enter'); await page.waitForSelector('text=Note saved.')
    is('it is empty once it is sent', (await now(page)).map((one) => one.replace('|', '')), [''])
    is('and stands below', (await (await opened(page, first)).innerText()).includes('second!'))
    await page.getByRole('button', { name: 'Undo' }).last().click(); await page.waitForFunction((first) => !document.querySelector('aside')?.textContent?.includes(first), first); good++
  })
  await page.context().close()
}

/** A word that is put together: には for Japanese, or any word on a phone. Only Chromium lets a script do that as an IME does. In the others the browser's own steps are done by hand. */
const composed = async () => {
  const page = await opens(1), keys = page.keyboard
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : undefined
  const puts = async (word: string) => {
    if (cdp) { await cdp.send('Input.imeSetComposition', { text: word, selectionStart: word.length, selectionEnd: word.length }); return }
    await page.evaluate((word) => {
      const it = getSelection()!, here = document.activeElement!, state = globalThis as any
      if (!state.node) {
        here.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: '' }))
        if (!it.isCollapsed) it.deleteFromDocument()
        let node = it.focusNode!
        if (!(node instanceof Text)) { const made = document.createTextNode(''); node.insertBefore(made, node.childNodes[it.focusOffset] ?? null); node = made }
        state.node = node; state.from = it.focusNode === node ? it.focusOffset : 0; state.long = 0
      }
      here.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, inputType: 'insertCompositionText', data: word, isComposing: true }))
      state.node.replaceData(state.from, state.long, word); state.long = word.length; it.collapse(state.node, state.from + word.length)
      here.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', data: word, isComposing: true }))
    }, word)
  }
  const ends = async (word: string) => {
    if (cdp) { await cdp.send('Input.insertText', { text: word }); return }
    await puts(word); await page.evaluate((word) => { delete (globalThis as any).node; document.activeElement!.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: word })) }, word)
  }
  await tells('a word that is composed', async () => {
    await text(page).click(); await puts('に'); await puts('にほ'); is('stands there while it is put together', (await now(page)).join().replace('|', ''), 'にほ')
    await ends('日本'); await reads(page, 'in an empty text', ['日本|'])
    await keys.type(' a b'); for (let i = 0; i < 2; i++) await keys.press('ArrowLeft')
    await puts('ご'); await ends('語'); await reads(page, 'in the middle of a line', ['日本 a語| b'])
    // A phone puts every word together, and Enter ends it.
    await empties(page); for (const one of ['H', 'He', 'Hej']) await puts(one)
    await ends('Hej'); await keys.press('Enter'); for (const one of ['d', 'du']) await puts(one)
    await ends('du'); await reads(page, 'word by word as on a phone', ['Hej', 'du|'])
    await empties(page); await keys.type('one'); await keys.press('Enter'); await keys.type('two'); await keys.press('Enter'); await keys.type('three')
    await keys.press('Shift+ArrowUp'); await keys.press('Shift+ArrowUp'); if (cdp) { await puts('x'); await ends('x') } else { await keys.type('x') }
    is('over what is marked across lines', (await now(page)).length < 3 && (await now(page)).join('').includes('x|'))
    is('and Blood holds the same', await held(page), await now(page))
  })
  await tells('a colleague while a word is composed', async () => {
    await empties(page); await keys.type('ab'); await keys.press('ArrowLeft'); await puts('に')
    await page.evaluate(() => { (globalThis as any).mine = document.querySelector('[contenteditable=true] [data-line]')!.firstChild })
    await changed(page, 1)
    is('nothing of the line is touched', await page.evaluate(() => (globalThis as any).mine.isConnected && document.querySelector('[contenteditable=true] [data-line]')!.firstChild === (globalThis as any).mine))
    await ends('日'); await reads(page, 'and it ends where it was', ['a日|b'])
  })
  await page.context().close()
}

/** Lists, marks and links: by what one types, by a key and by a button, with the keyboard in the text all the while. */
const tools = async () => {
  const page = await opens(3), keys = page.keyboard, looks = () => page.evaluate(() => document.querySelector('[contenteditable=true]')!.innerHTML.replace(/ (class|data-[a-z]+|type|style|contenteditable|role|aria-[a-z]+)="[^"]*"/g, '').replace(/<svg.*?<\/svg>|<br>/g, ''))
  const box = page.getByRole('listbox', { name: 'Results' })
  const bar = page.getByRole('toolbar', { name: 'Formatting' }), has = () => page.evaluate(() => document.activeElement?.getAttribute('contenteditable')), press = async (name: string) => { await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(40) }
  await tells('what one types makes something of a line', async () => {
    await text(page).click(); await keys.type('# Head'); await keys.press('Enter'); await keys.type('- one'); await keys.press('Enter'); await keys.type('two'); await keys.press('Tab'); await keys.press('Enter'); await keys.press('Enter'); await keys.press('Enter'); await keys.type('and **bold** too')
    is('a heading, a list in a list, and bold', await looks(), '<h3>Head</h3><ul><li><p>one</p><ul><li><p>two</p></li></ul></li></ul><p>and <span>bold</span> too</p>')
    is('and Blood holds the same', await held(page), await now(page))
  })
  await tells('a block that is moved', async () => {
    await empties(page); await keys.type('one'); await keys.press('Enter'); await keys.type('two'); await keys.press('Enter'); await keys.type('three'); await keys.press('Alt+ArrowUp'); await stands_now(page, 'Alt and an arrow move it, and the caret goes along', ['one', 'three|', 'two'])
    await keys.press('Alt+ArrowDown'); await keys.press('Shift+Home'); await press('More formatting'); await page.getByRole('menuitem', { name: 'Duplicate' }).click(); await stands_now(page, 'and it is copied from the menu', ['one', 'two', 'three', '|three'])
    await keys.press('ControlOrMeta+z'); await keys.press('ControlOrMeta+z'); await keys.press('ControlOrMeta+z'); await page.waitForTimeout(40); is('and all of it is taken back', (await now(page)).map((one) => one.replaceAll('|', '')), ['one', 'two', 'three'])
  })
  await tells('colours and sides', async () => {
    await empties(page); await keys.type('one two'); await keys.press('ControlOrMeta+Shift+ArrowLeft'); const picks = async (what: string, which: string) => { await press('More formatting'); await page.getByRole('menuitem', { name: what }).click(); await page.getByRole('option', { name: which }).or(page.getByRole('menuitemradio', { name: which })).first().click(); await page.waitForTimeout(80) }
    const looks_of = () => page.evaluate(() => { const line = document.querySelector('[contenteditable=true] [data-line]')!, one = [...line.querySelectorAll('span')].find((it) => it.textContent === 'two') ?? line, it = getComputedStyle(one); return [it.color, it.backgroundColor, getComputedStyle(line).textAlign] }), before = await looks_of()
    await picks('Text colour', 'Red'); await press('More formatting'); await page.getByRole('menuitem', { name: 'Text colour' }).click(); await page.waitForTimeout(150); await keys.press('ArrowRight'); await page.waitForTimeout(80); is('the arrows begin at the colour that is chosen', await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Orange'); await keys.press('ArrowLeft'); await keys.press('Enter'); await page.waitForTimeout(80); await picks('Background', 'Yellow'); await press('More formatting'); await page.getByRole('menuitemradio', { name: 'Centre' }).click(); await page.waitForTimeout(80); const after = await looks_of()
    is('letters get both, and the line a side', [after[0] !== before[0], after[1] !== before[1], after[2]], [true, true, 'center']); is('and what was marked stays marked', await now(page), ['one |two|']); await page.screenshot({ path: `${pictures}/colours-${engine}.png` })
  })
  await tells('a table', async () => {
    const cells = () => page.evaluate(() => [...document.querySelectorAll('[contenteditable=true] tr')].map((row) => [...row.children].map((one) => one.textContent).join(',')))
    await empties(page); await keys.type('/table'); await page.getByRole('option', { name: 'Table' }).waitFor(); await keys.press('Enter'); await page.waitForTimeout(60); await keys.type('Place'); await keys.press('Tab'); await keys.type('Masts')
    for (let i = 0; i < 2; i++) await keys.press('Tab'); await keys.type('Quay'); await keys.press('Tab'); await keys.type('3'); await page.waitForTimeout(60); is('comes after a stroke, and Tab goes through its cells', await cells(), ['Place,Masts,', 'Quay,3,', ',,'])
    await press('Insert'); await page.getByRole('menuitem', { name: 'Row below' }).click(); await page.waitForTimeout(60); await keys.type('School'); await press('Insert'); await page.getByRole('menuitem', { name: 'Column after' }).click(); await page.waitForTimeout(60); await keys.type('x')
    is('it gets a row and a column', await cells(), ['Place,,Masts,', 'Quay,,3,', 'School,x,,', ',,,']); await page.screenshot({ path: `${pictures}/table-${engine}.png` })
    const cell = () => page.evaluate(() => { const at = getSelection()!.focusNode!, it = (at instanceof Element ? at : at.parentElement)!.closest('td,th') as HTMLTableCellElement | null; return it ? [(it.parentElement as HTMLTableRowElement).rowIndex, it.cellIndex] : [] })
    await keys.press('ArrowUp'); await page.waitForTimeout(40); is('the arrow up goes to the cell above', await cell(), [1, 1]); await keys.press('ArrowDown'); await page.waitForTimeout(40); is('and the arrow down back', await cell(), [2, 1])
    // A long table goes with the caret, and a picture in a cell leads to the line under it.
    is('and what it goes to is seen', await page.evaluate(() => { const box = (getSelection()!.focusNode as Node).parentElement!.closest('td')!.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight }))
    await keys.type(' @'); await box.waitFor(); const chosen = () => box.locator('[aria-selected=true]').getAttribute('id'), first = await chosen(); await keys.press('ArrowDown'); await page.waitForTimeout(60); is('but through what is found while somebody is looked for', [await cell(), (await chosen()) !== first], [[2, 1], true]); await keys.press('Escape'); await keys.press('Backspace'); await keys.press('Backspace')
    await press('Insert'); await page.getByRole('menuitem', { name: 'Remove column' }).click(); await page.waitForTimeout(80); await keys.press('ArrowDown'); await page.waitForTimeout(80); await press('Insert'); await page.getByRole('menuitem', { name: 'Remove row' }).click(); await page.waitForTimeout(60); is('and loses them', await cells(), ['Place,Masts,', 'Quay,3,', 'School,,'])
    await keys.press('Escape'); await keys.press('Tab'); is('Escape and then Tab leaves it', await page.evaluate(() => (document.activeElement as HTMLElement).contentEditable !== 'true')); await text(page).locator('td').first().click()
    await press('Insert'); await page.getByRole('menuitem', { name: 'Remove table' }).click(); await page.waitForTimeout(60); is('and it goes as a whole', await cells(), [])
  })
  await tells('one press takes one letter', async () => {
    await empties(page); await keys.type('- abc'); await keys.press('Enter'); await keys.type('de'); await keys.press('ArrowUp'); await keys.press('Home'); await keys.press('ArrowRight'); await keys.press('Delete')
    await stands_now(page, 'Delete in a line leaves the next one', ['a|c', 'de']); await keys.press('Backspace'); await stands_now(page, 'and Backspace on the first letter', ['|c', 'de'])
    is('and the list', await looks(), '<ul><li><p>c</p></li><li><p>de</p></li></ul>')
  })
  await tells('out of an empty line at the top', async () => {
    // Safari says nothing before it deletes where nothing is.
    for (const [sign, first] of [['# ', 'h3'], ['> ', 'blockquote'], ['- ', 'ul']]) {
      await empties(page); await keys.type(`${sign}a`); is(`${sign}makes a ${first}`, (await looks()).startsWith(`<${first}`)); await keys.press('Backspace'); await keys.press('Backspace'); await page.waitForTimeout(40)
      is(`and Backspace leads out of an empty ${first}`, await looks(), '<p></p>')
    }
  })
  await tells('where the bar stands', async () => {
    // Also in a text that is longer than the window.
    await empties(page); await text(page).evaluate((it) => { (it as HTMLElement).focus() }); for (let i = 0; i < 44; i++) { await keys.type(`word${i}`); if (i < 43) await keys.press('Enter') }
    const line = text(page).locator('[data-line]').nth(30); await line.scrollIntoViewIfNeeded(); await line.dblclick({ position: { x: 10, y: 8 } }); await bar.waitFor(); await page.waitForTimeout(120)
    is('beside the word that is marked', await page.evaluate(() => { const bar = document.querySelector('[data-bar]')!.getBoundingClientRect(), words = getSelection()!.getRangeAt(0).getBoundingClientRect(); return Math.min(Math.abs(words.top - bar.bottom), Math.abs(bar.top - words.bottom)) < 24 }))
  })
  await tells('marks', async () => {
    await empties(page); await keys.type('a word here'); await page.evaluate(() => { const node = document.querySelector('[contenteditable=true] [data-line]')!.firstChild!; getSelection()!.setBaseAndExtent(node, 2, node, 6) }); await page.waitForTimeout(40)
    await keys.press('ControlOrMeta+b'); await page.waitForTimeout(40); is('Ctrl and B make bold what is marked, and nothing goes', await looks(), '<p>a <span>word</span> here</p>')
    await press('Italic'); is('a button does so too, and the keyboard stays in the text', [await looks(), await has()], ['<p>a <span>word</span> here</p>', 'true'])
    is('and what is marked stays marked', await now(page), ['a |word| here'])
    is('the button says that it is on', await page.getByRole('button', { name: 'Italic', exact: true }).getAttribute('aria-pressed'), 'true')
    await press('Link'); await page.getByRole('textbox', { name: 'Link address' }).waitFor(); await keys.type('boats.example'); await keys.press('Enter'); await page.waitForTimeout(80)
    is('a link gets its address, and one is back in the text', [await has(), await now(page), (await page.evaluate(() => (globalThis as any).scope.state().slots.map((s: any) => s.slot.value).join(' '))).includes('https://boats.example')], ['true', ['a |word| here'], true])
    await page.evaluate(() => document.execCommand('bold')); await page.waitForTimeout(40); is('and what a phone asks for by itself does the same', (await now(page)), ['a |word| here'])
  })
  await tells('what a line is', async () => {
    // What stands over marked words is gone when none are.
    await keys.press('ArrowRight'); await bar.waitFor({ state: 'hidden' }); good++; await keys.press('Shift+Home'); await bar.waitFor(); good++
    is('it stands clear of the words that are marked', await page.evaluate(() => { const bar = document.querySelector('[data-bar]')!.getBoundingClientRect(), words = getSelection()!.getRangeAt(0).getBoundingClientRect(); return bar.bottom <= words.top || bar.top >= words.bottom }))
    await press('Text style'); await page.getByRole('menuitemradio', { name: 'Quote' }).click(); await page.waitForTimeout(80)
    is('is picked from a menu, and one goes on writing', [(await looks()).startsWith('<blockquote><p>a '), await has()], [true, 'true'])
    await press('Insert'); await page.getByRole('menuitemradio', { name: 'To-do list' }).click(); await page.getByRole('checkbox', { name: 'Done' }).click(); await page.waitForTimeout(40); is('what is done is ticked', await page.getByRole('checkbox', { name: 'Done' }).getAttribute('aria-checked'), 'true')
    await keys.press('ControlOrMeta+z'); await page.waitForTimeout(40); is('and that is taken back too', await page.getByRole('checkbox', { name: 'Done' }).getAttribute('aria-checked'), 'false')
    await page.screenshot({ path: `${pictures}/writer-tools.png` })
  })
  await page.context().close()
}

/** Pasting, and what a spelling checker or a phone puts in the place of a word. */
/** The text of a note on its own page, which saves itself. */
const saves = async () => {
  const page = await opens(4), keys = page.keyboard, mine = (page: Page) => page.getByRole('textbox', { name: 'Text', exact: true })
  const plainly = async (page: Page) => (await now(page)).map((one) => one.replace('|', ''))
  const stands = (page: Page, wants: string[]) => page.waitForFunction((wants) => JSON.stringify([...document.querySelectorAll('[contenteditable=true] [data-line]')].map((one) => one.textContent)) === wants, JSON.stringify(wants)).then(() => true, async () => JSON.stringify(await plainly(page)))
  const saved = (page: Page, timeout = 15_000) => page.getByText('Saved', { exact: true }).waitFor({ timeout })
  const price = `Price > ${Date.now() % 100_000} & more`; await text(page).click(); await keys.type(price); await keys.press('Enter'); await keys.type('two'); await keys.press('ControlOrMeta+Enter'); await page.waitForSelector('text=Note saved.')
  await page.waitForTimeout(400); await (await opened(page, price)).getByRole('button', { name: /^More for/ }).click(); await page.getByRole('menuitem', { name: 'Open', exact: true }).click(); await mine(page).waitFor()
  const there = page.url()
  await tells('a text that saves itself', async () => {
    is('it stands there as it was typed', await plainly(page), [price, 'two'])
    await mine(page).click(); await keys.press('ControlOrMeta+End'); await keys.type(' three'); await stands_now(page, 'letters', [price, 'two three|'])
    await saved(page); await page.reload(); await mine(page).waitFor(); is('and are there when the page is loaded anew', await stands(page, [price, 'two three']))
  })
  await tells('without a line', async () => {
    await mine(page).click(); await keys.press('ControlOrMeta+End'); await page.context().setOffline(true); await keys.type(' four'); await page.waitForTimeout(1_600)
    await stands_now(page, 'one writes on without a line', [price, 'two three four|']); is('and it is not said to be saved', await page.getByText('Saved', { exact: true }).count(), 0)
    await page.goto('about:blank'); await page.context().setOffline(false); await page.goto(there); await mine(page).waitFor()
    is('it is there when the page is opened again', await stands(page, [price, 'two three four'])); await saved(page)
  })
  await tells('left at once', async () => {
    const left = () => page.evaluate(() => Object.entries(localStorage).filter(([name, value]) => name.includes('text note') && value.length > 4).length)
    await mine(page).click(); await keys.press('ControlOrMeta+End'); await keys.type(' five'); await page.getByRole('link', { name: 'Today', exact: true }).click(); await page.waitForURL(/today/)
    await page.waitForFunction(() => !Object.entries(localStorage).some(([name, value]) => name.includes('text note') && value.length > 4)); is('what one leaves at once is saved from another page', await left(), 0)
    // A tab that is closed in the middle of a word has it when it is opened again, whether or not that had arrived.
    await page.goto(there); await mine(page).waitFor(); is('and is there', await stands(page, [price, 'two three four five']))
    await mine(page).click(); await keys.press('ControlOrMeta+End'); for (let i = 0; i < 5; i++) await keys.press('Backspace')
    const closed = await page.context().newPage(); await page.goto('about:blank'); await closed.goto(there); await mine(closed).waitFor(); is('nor is what was taken away there again', await stands(closed, [price, 'two three four'])); await saved(closed, 7_000).catch(() => undefined); await closed.close()
    await page.goto(there); await mine(page).waitFor(); is('nor later', await stands(page, [price, 'two three four']))
  })
  await tells('a point that is ticked by mistake', async () => {
    await mine(page).click(); await keys.press('ControlOrMeta+End'); await keys.press('Enter'); await keys.type('[] call'); await saved(page)
    await page.evaluate(() => (document.activeElement as HTMLElement).blur()); const box = mine(page).getByRole('checkbox'); await page.waitForTimeout(1_200)
    await box.click(); is('a press ticks it', await box.getAttribute('aria-checked'), 'true'); await keys.press('ControlOrMeta+z')
    await page.waitForFunction(() => document.querySelector('[contenteditable=true] [role=checkbox]')?.getAttribute('aria-checked') === 'false').then(() => { good++ }, () => bad.push('Ctrl Z at once takes a tick back: it stays'))
    await mine(page).click(); await keys.press('ControlOrMeta+End'); for (let i = 0; i < 6; i++) await keys.press('Backspace'); await stands(page, [price, 'two three four']); await saved(page)
  })
  await tells('a picture in a note that is saved already', async () => {
    const has = (page: Page, many: number) => page.waitForFunction((many) => [...document.querySelectorAll<HTMLImageElement>('[contenteditable=true] img')].filter((one) => one.naturalWidth === 40).length === many, many).then(() => true, () => false)
    await mine(page).click(); await keys.press('ControlOrMeta+End'); await gives(page, 'paste', 'Boat.png', 'image/png'); is('it stands there', await has(page, 1)); await saved(page)
    const theirs = await (await colleague(browser, { as: 'colleague' })).newPage(); await theirs.goto(there); await mine(theirs).waitFor(); is('a colleague has it from the server', await has(theirs, 1))
    await keys.press('ControlOrMeta+z'); await page.waitForTimeout(1_300); await saved(page); is('taken back it is gone for them too', await has(theirs, 0))
    await keys.press('ControlOrMeta+Shift+z'); await page.waitForTimeout(1_300); await saved(page); is('and it comes back', await has(theirs, 1)); await theirs.reload(); await mine(theirs).waitFor(); is('also from the server, out of the trash', await has(theirs, 1))
    await keys.press('ControlOrMeta+z'); await page.waitForTimeout(1_300); await saved(page); await theirs.context().close(); is('and all is as it was', await stands(page, [price, 'two three four']))
  })
  await tells('in two windows', async () => {
    const other = await page.context().newPage(); await other.goto(there); await mine(other).waitFor()
    await mine(page).click(); await keys.press('ControlOrMeta+End'); await keys.type('!'); is('the other window shows it at once', await stands(other, [price, 'two three four!']))
    await mine(other).click(); await other.keyboard.press('ControlOrMeta+Home'); await saved(page); await other.keyboard.type('A '); is('whoever stands in it stands still while this one saves, and this one has what is written there', await stands(page, [`A ${price}`, 'two three four!']))
    await other.waitForTimeout(1_600); await other.close(); is('and it stays', await stands(page, [`A ${price}`, 'two three four!']))
  })
  await tells('beside a colleague', async () => {
    const theirs = await (await colleague(browser, { as: 'colleague' })).newPage(); await theirs.goto(there); await mine(theirs).waitFor(); is('a colleague sees it', await stands(theirs, [`A ${price}`, 'two three four!']))
    await mine(page).click(); await keys.press('ControlOrMeta+End'); await mine(theirs).click(); await theirs.keyboard.press('ControlOrMeta+Home')
    await Promise.all([keys.type(' from me', { delay: 30 }), theirs.keyboard.type('Their ', { delay: 30 })])
    const both = [`Their A ${price}`, 'two three four! from me']
    is('both write at once, and one has all of it', await stands(page, both)); is('and so has the other', await stands(theirs, both))
    await keys.type('.'); is('the caret stood still', (await now(page)).at(-1), 'two three four! from me.|'); await theirs.context().close()
  })
  // It leaves the company as it was.
  await saved(page); await page.getByRole('button', { name: 'More', exact: true }).first().click(); await page.getByRole('menuitem', { name: 'Move to trash' }).click(); await page.waitForTimeout(500)
  await page.context().close()
}

/** A red square, as somebody pastes what they have cut out of the screen. No script can put a file into what is pasted in Firefox, so there it is dropped. */
const gives = (page: Page, how: 'paste' | 'drop', name: string, type: string) => page.evaluate(async ([how, name, type]) => {
  const here = document.querySelector('[contenteditable=true]')!, data = new DataTransfer()
  let blob = new Blob(['a plan'], { type })
  if (type === 'image/png') { const paper = Object.assign(document.createElement('canvas'), { width: 40, height: 30 }); const pen = paper.getContext('2d')!; pen.fillStyle = 'red'; pen.fillRect(0, 0, 40, 30); blob = await new Promise((done) => paper.toBlob((it) => done(it!), type)) }
  data.items.add(new File([blob], name!, { type }))
  const line = here.querySelector('[data-line]')!, at = line.getBoundingClientRect(), more = { bubbles: true, cancelable: true }
  line.dispatchEvent(how === 'paste' && !navigator.userAgent.includes('Firefox') ? new ClipboardEvent('paste', { ...more, clipboardData: data }) : new DragEvent('drop', { ...more, dataTransfer: data, clientX: how === 'paste' ? at.right - 1 : at.left + 1, clientY: at.top + at.height / 2 }))
}, [how, name, type] as const)

/** Pictures and files in a text, whom one names after `@`, and what a line can be after `/`. */
const puts = async () => {
  const page = await opens(5), keys = page.keyboard, box = page.getByRole('listbox', { name: 'Results' })
  await tells('a picture in a note', async () => {
    const name = `Before ${Date.now() % 100_000}`; await text(page).click(); await keys.type(name); await gives(page, 'paste', 'Boat.png', 'image/png')
    const picture = text(page).locator('img'); await picture.waitFor(); await page.waitForFunction(() => (document.querySelector('[contenteditable=true] img') as HTMLImageElement)?.naturalWidth === 40); good++
    await keys.type('After'); await reads(page, 'one writes on below it', [name, '', 'After|'])
    const plans = () => page.locator('aside article').filter({ hasText: 'Plan.txt' }).count(), before = await plans()
    await gives(page, 'drop', 'Plan.txt', 'text/plain'); await text(page).getByText('Plan.txt').waitFor(); good++
    is('nothing of it is on the customer yet', await plans(), before)
    await page.waitForTimeout(600); await keys.press('ControlOrMeta+Enter'); await page.waitForSelector('text=Note saved.')
    const note = await opened(page, name); await note.locator('img').waitFor()
    await page.screenshot({ path: `${pictures}/puts-${engine}.png` })
    is('it stands in the note that was saved', await note.locator('img').count(), 1); is('and the file by its name, which can come after it', await note.getByText('Plan.txt').waitFor({ timeout: 10_000 }).then(() => note.getByText('Plan.txt').count(), () => 0), 1)
    // From the server, by somebody else.
    const theirs = await (await colleague(browser, { as: 'colleague' })).newPage(); await theirs.goto(page.url()); const there = await opened(theirs, name); await there.locator('img').waitFor()
    is('and a colleague sees the picture', await there.locator('img').evaluate(async (it) => { const one = it as HTMLImageElement; if (!one.complete) await new Promise((done) => { one.onload = done; one.onerror = done }); return one.naturalWidth }), 40); await theirs.context().close()
    await page.getByRole('button', { name: 'Undo' }).last().click({ timeout: 2_000 }).catch(() => undefined); await page.waitForTimeout(300)
  })
  await tells('a file from the plus', async () => {
    await empties(page); await keys.type('Look'); const picker = page.waitForEvent('filechooser'); await page.getByRole('button', { name: 'Insert', exact: true }).click(); await page.getByRole('menuitem', { name: 'Picture or file' }).click()
    await (await picker).setFiles({ name: 'Plan.txt', mimeType: 'text/plain', buffer: Buffer.from('a plan') }); await text(page).getByText('Plan.txt').waitFor(); await keys.type('after'); await stands_now(page, 'the menu is gone, and one writes on under it', ['Look', 'Plan.txt', 'after|'])
    for (let i = 0; i < 12 && (await now(page)).join('') !== '|'; i++) await keys.press('Backspace')
  })
  await tells('writing on where a picture is marked', async () => {
    const clears = async () => { for (let i = 0; i < 40 && await page.evaluate(() => { const it = document.querySelector('[contenteditable=true]')!; return !!it.textContent || !!it.querySelector('img') || it.querySelectorAll('[data-line]').length > 1 }); i++) await keys.press('Backspace') }
    const alone = async () => { await clears(); await gives(page, 'paste', 'Quay.png', 'image/png'); await text(page).locator('img').waitFor(); await keys.press('Backspace'); await stands_now(page, 'the empty line under a picture goes, and the picture is marked', ['|']) }
    await empties(page); await alone(); await keys.type('abc'); await reads(page, 'letters come into a line under it', ['', 'abc|'])
    await clears(); await keys.type('word'); await keys.press('Shift+Home'); await keys.press('ControlOrMeta+c')
    await alone(); await keys.press('ControlOrMeta+v'); await reads(page, 'what is pasted does too', ['', 'word|'])
    await alone(); await keys.press('Enter'); await keys.type('x'); await reads(page, 'and Enter makes one', ['', 'x|'])
    // What is done to a picture stands over it while it is marked.
    await alone(); const bar = page.getByRole('toolbar', { name: 'Formatting' }); await bar.waitFor(); await bar.getByRole('button', { name: 'Size and place' }).click(); await page.getByRole('menuitemradio', { name: 'Small' }).click(); await page.waitForTimeout(60)
    is('it gets a size', await text(page).locator('img').getAttribute('width'), '160'); is('and stays marked', await bar.isVisible()); await page.screenshot({ path: `${pictures}/picture-${engine}.png` })
    await bar.getByRole('button', { name: 'Delete' }).click(); await reads(page, 'and goes by its own sign', ['|'])
    await alone(); await keys.press('Backspace'); await reads(page, 'and Backspace takes it away', ['|'])
    for (const [what, words, wants] of [['at its end', 'some words', ['|some words', '']], ['at its front', '', ['', 'under|']]] as [string, string, string[]][]) for (const key of ['Backspace', 'y', 'z']) {
      await clears(); await keys.type(words); await gives(page, 'paste', 'Quay.png', 'image/png'); await text(page).locator('img').waitFor(); if (words) await keys.press('Backspace'); else await keys.type('under')
      await keys.press('ControlOrMeta+a'); await stands_now(page, `Ctrl A marks all of a text with a picture ${what}`, wants); await keys.press(key); await reads(page, `and ${key} takes its place`, [key === 'Backspace' ? '|' : `${key}|`])
      if (key === 'z') { await keys.press('ControlOrMeta+z'); await page.waitForTimeout(80); is('and one step back has all of it again', [(await now(page)).length, await text(page).locator('img').count()], [2, 1]) }
    }
    await clears(); await keys.type('some words'); await gives(page, 'paste', 'Quay.png', 'image/png'); await text(page).locator('img').waitFor(); await keys.press('Backspace'); await keys.press('ControlOrMeta+a')
    await keys.press('Alt+d'); await text(page).focus(); await stands_now(page, 'a key of the browser with Alt takes nothing away', ['|some words', ''])
    // What is marked up to a picture in the middle is that and no more, also when it has gone and come back.
    await clears(); await keys.type('some words'); await gives(page, 'paste', 'Quay.png', 'image/png'); await text(page).locator('img').waitFor(); await keys.type('under')
    await page.evaluate(() => { const it = document.querySelector('[contenteditable=true]')!; getSelection()!.setBaseAndExtent(it.querySelector('[data-line]')!.firstChild!, 0, it, 2) }); await page.waitForTimeout(80)
    for (const what of ['', ' again']) { await keys.press('Backspace'); await reads(page, `what is marked up to a picture goes${what}`, ['|', 'under']); if (!what) { await keys.press('ControlOrMeta+z'); await page.waitForTimeout(80) } }
    // Pasting and Enter take the place of what is marked from a picture on too.
    for (const [key, wants] of [['ControlOrMeta+v', ['word|']], ['Enter', ['', '|']]] as [string, string[]][]) { await clears(); await gives(page, 'paste', 'Quay.png', 'image/png'); await text(page).locator('img').waitFor(); await keys.type('under'); await keys.press('ControlOrMeta+a'); await keys.press(key); await reads(page, `${key} takes the place of a text with a picture at its front`, wants) }
    if (engine === 'chromium') { const cdp = await page.context().newCDPSession(page); await alone(); await cdp.send('Input.imeSetComposition', { text: 'にほ', selectionStart: 2, selectionEnd: 2 }); await cdp.send('Input.insertText', { text: '日本' }); await reads(page, 'a word that is composed as well', ['', '日本|']) }
    await clears()
  })
  await tells('a photo that is long on its way', async () => {
    const name = `Quay ${Date.now() % 100_000}`
    // Held back in the page: a request that Playwright holds in WebKit goes on without what is in it at times.
    await page.evaluate(() => { const real = window.fetch, held = new Promise<void>((done) => { (globalThis as any).go = done }); window.fetch = async (to, how) => { if (/\/file\/[^/]+\/\d+$/.test(String(to))) await held; return real(to, how) } })
    await empties(page); await keys.type(name); await gives(page, 'paste', 'Quay.png', 'image/png'); await text(page).locator('img').waitFor(); await keys.press('ControlOrMeta+Enter'); await page.waitForSelector('text=Note saved.')
    // Another window of whoever wrote it takes a text over from one that says nothing for five seconds, and this one goes on saying that it has it.
    const other = await page.context().newPage(); await other.goto(page.url())
    const theirs = await (await colleague(browser, { as: 'colleague' })).newPage(); await theirs.goto(page.url()); is('a colleague has the words meanwhile', await (await opened(theirs, name)).locator('img').count(), 0)
    await page.waitForTimeout(7_000); is('it is still said to be on its way', await page.getByText('Sending Quay.png').count(), 1); await page.evaluate(() => (globalThis as any).go())
    for (const [who, one] of [['whoever wrote it', page], ['their other window', other], ['a colleague', theirs]] as const) is(`then ${who} sees it`, await (await opened(one, name)).locator('img').waitFor({ timeout: 40_000 }).then(() => true, () => false))
    await theirs.context().close(); await other.close(); await page.getByRole('button', { name: 'Undo' }).last().click({ timeout: 2_000 }).catch(() => undefined); await page.waitForTimeout(300)
  })
  await tells('somebody named', async () => {
    await empties(page); await keys.type('Ask @'); await box.waitFor(); const first = (await box.getByRole('option').first().innerText()).trim().split('\n').at(-1)!
    await keys.type(first.slice(0, 3).toLowerCase()); await page.waitForTimeout(500); is('they are found by the first letters', (await box.innerText()).includes(first))
    is('the keyboard stays in the text', await page.evaluate(() => (document.activeElement as HTMLElement).contentEditable), 'true')
    await keys.press('Enter'); await box.waitFor({ state: 'hidden' }); await keys.type('now'); is('and stand there as one word', (await now(page))[0]!.replace('|', ''), `Ask ${first} now`)
    for (let i = 0; i < 4; i++) await keys.press('Backspace')
    await keys.press('Backspace'); is('that goes with one press', (await now(page))[0]!.replace('|', '').trim(), 'Ask')
    await keys.type(' kim@boats.example '); is('an address looks for nobody', await box.count(), 0)
  })
  await tells('what a line can be', async () => {
    await empties(page); await keys.type('/head'); await box.waitFor(); await keys.press('ArrowDown'); await keys.press('Enter'); await keys.type('Title')
    is('it becomes that, and the words that looked for it are gone', await text(page).locator('h4').innerText(), 'Title')
    await empties(page); await keys.type('/'); await box.waitFor(); await keys.press('Escape'); await box.waitFor({ state: 'hidden' }); await keys.type('5'); is('Escape leaves what was typed', (await now(page))[0], '/5|')
  })
  await tells('out of a list by the keyboard', async () => {
    await empties(page); await keys.type('- one'); await keys.press('Escape'); await keys.press('Tab'); is('Escape and then Tab leaves the text', await page.evaluate(() => (document.activeElement as HTMLElement).contentEditable !== 'true'))
    await empties(page)
  })
  await page.context().close()
}

const others = async () => {
  const page = await opens(2, { width: 950, touch: true }), keys = page.keyboard
  await tells('a finger', async () => {
    await text(page).tap(); await keys.type('Ring Kim'); await reads(page, 'a tap and letters', ['Ring Kim|'])
    await page.evaluate(() => { const line = document.querySelector('[contenteditable=true] [data-line]')!, it = getSelection()!; it.setBaseAndExtent(line.firstChild!, 5, line.firstChild!, 8) }); await page.waitForTimeout(40)
    // As a phone does it when one takes another word than the one that was typed.
    await page.evaluate(() => { document.execCommand('insertText', false, 'Kimberly') }); await reads(page, 'another word in the place of one', ['Ring Kimberly|'])
    // By finger what one does with words stands at the foot of what is seen, whether some are marked or not, and leaves the keyboard in the text.
    const bar = page.getByRole('toolbar', { name: 'Formatting' }); await bar.waitFor(); is('the bar stands at the foot of what is seen', await bar.evaluate((it) => Math.abs(it.getBoundingClientRect().bottom - (visualViewport!.offsetTop + visualViewport!.height)) < 2 && it.clientWidth >= innerWidth - 4))
    await bar.getByRole('button', { name: 'Bold' }).tap(); await keys.type(' now'); await reads(page, 'a tap there and one writes on', ['Ring Kimberly now|'])
    await page.screenshot({ path: `${pictures}/writer-950.png` })
    for (let i = 0; i < 40; i++) await keys.press('Enter'); await keys.type('low'); await page.waitForTimeout(150)
    is('no line that one writes in lies behind it', await page.evaluate(() => { const it = getSelection()!.focusNode!, line = (it instanceof Element ? it : it.parentElement)!.closest('[data-line]')!.getBoundingClientRect(); return line.bottom <= document.querySelector('[data-bar]')!.getBoundingClientRect().top + 1 }))
    await page.getByRole('button', { name: /^When/ }).tap(); await bar.waitFor({ state: 'hidden' }); good++; await keys.press('Escape')
    const ends = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--high'))
    await text(page).tap(); await bar.waitFor(); await page.waitForTimeout(60); is('the page ends where the bar begins', (await ends()) !== ''); await page.getByRole('button', { name: 'Save', exact: true }).tap(); await page.waitForSelector('text=Note saved.'); await page.waitForTimeout(120); is('and has all of its height again when that has gone', await ends(), '')
    await page.getByRole('button', { name: 'Undo' }).last().tap(); await page.waitForTimeout(200)
  })
  await tells('what is pasted', async () => {
    await empties(page); await keys.type('one'); await keys.press('Enter'); await keys.type('two'); await keys.press('ControlOrMeta+a'); await keys.press('ControlOrMeta+c')
    await keys.press('ArrowRight'); await keys.press('ControlOrMeta+v'); await reads(page, 'after what was copied', ['one', 'twoone', 'two|'])
    await keys.press('Shift+Home'); await keys.press('ControlOrMeta+x'); await reads(page, 'what is cut is gone', ['one', 'twoone', '|'])
    await keys.press('ControlOrMeta+v'); await reads(page, 'and comes back', ['one', 'twoone', 'two|'])
  })
  await page.context().close()
}

// The containers of the others draw on the processor, and for one page at a time, as in `play.ts`.
const parts: [string, () => Promise<unknown>][] = Object.entries({ plain, composed, others, tools, puts, saves })
const only = process.argv.slice(2), some = parts.filter(([name]) => !only.length || only.includes(name))
const plays = ([name, one]: [string, () => Promise<unknown>]) => one().catch((e) => bad.push(`${name} stopped: ${(e as Error).message.split('\n').slice(0, 3).join(' ')}`))
if (engine === 'chromium') await Promise.all(some.map(plays)); else for (const one of some) await plays(one)
console.log(`${engine}: ${good} held${bad.length ? `, ${bad.length} did not:\n${bad.join('\n')}` : ''}`)
await browser.close()
process.exit(bad.length ? 1 : 0)
