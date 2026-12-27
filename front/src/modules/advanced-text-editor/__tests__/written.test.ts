import { readFileSync, writeFileSync } from 'node:fs';

import { Editor, type JSONContent } from '@tiptap/core';
import { tipTapDocumentToMarkdown } from 'twenty-shared/utils';

import { isAllSaid } from '@/activities/isAllSaid';
import { buildAdvancedTextEditorExtensions } from '@/advanced-text-editor/utils/buildAdvancedTextEditorExtensions';
import { serializeJsonContentAsAdvancedTextEditorDocument } from '@/advanced-text-editor/utils/serializeJsonContentAsAdvancedTextEditorDocument';
import { RICH_TEXT_FIELD_EDITOR_PROFILE } from '@/object-record/record-field/ui/meta-types/input/constants/RichTextFieldEditorProfile';

jest.mock('@tiptap/react', () => ({
  ...jest.requireActual('@tiptap/react'),
  ReactNodeViewRenderer: () => () => ({}),
}));

/**
 * Every block, mark and attribute that this editor can make, and what it keeps of each. The new screens are held against it
 * (`screens/part/text_tests.blood`), so that no note loses anything there. `WRITE=1` writes the file anew.
 */
const FILE = `${__dirname}/../../../../../screens/part/written.json`;

const words = (text: string, ...marks: (string | object)[]): JSONContent => ({
  type: 'text',
  text,
  ...(marks.length > 0 && {
    marks: marks.map((one) =>
      typeof one === 'string' ? { type: one } : one,
    ) as JSONContent['marks'],
  }),
});
const node = (
  type: string,
  attrs: object | undefined,
  ...content: (JSONContent | string)[]
): JSONContent => ({
  type,
  ...(attrs && { attrs }),
  ...(content.length > 0 && {
    content: content.map((one) => (typeof one === 'string' ? words(one) : one)),
  }),
});
const p = (...content: (JSONContent | string)[]) =>
  node('paragraph', undefined, ...content.filter((one) => one !== ''));
const item = (...content: JSONContent[]) =>
  node('listItem', undefined, ...content);
const task = (checked: boolean, ...content: JSONContent[]) =>
  node('taskItem', { checked }, ...content);
const link = (href: string) => ({ type: 'link', attrs: { href } });
const colour = (textColor?: string, backgroundColor?: string) => ({
  type: 'textStyle',
  attrs: { textColor, backgroundColor },
});
const br: JSONContent = { type: 'hardBreak' };
const KIM = '20202020-0000-4000-8000-000000000001';
const kim = node('mentionTag', {
  recordId: KIM,
  objectNameSingular: 'person',
  label: 'Kim Lund',
});
const cell = (text: string, attrs?: object) =>
  node('tableCell', attrs, p(text));
const header = (text: string) => node('tableHeader', undefined, p(text));

const MARKS = ['bold', 'italic', 'underline', 'strike', 'code'];
const COLOURS =
  'gray brown red orange yellow green blue purple pink'.split(' ');
const INDENTED: [string, JSONContent][] = [
  ['paragraph', p('in')],
  ['heading', node('heading', { level: 2 }, 'in')],
  ['blockquote', node('blockquote', undefined, p('in'))],
  ['codeBlock', node('codeBlock', undefined, 'in')],
  ['bulletList', node('bulletList', undefined, item(p('in')))],
  ['orderedList', node('orderedList', undefined, item(p('in')))],
  ['taskList', node('taskList', undefined, task(false, p('in')))],
  ['toggle', node('toggle', { id: KIM }, p('in'), p('below'))],
];

const DOCUMENTS: Record<string, JSONContent[]> = {
  nothing: [p()],
  'plain lines': [p('Called Åsa 🙂 about the boats.'), p(), p('She wants two.')],
  'lines in a paragraph': [p('one', br, 'two', br, br, 'three'), p(br)],
  ...Object.fromEntries(
    MARKS.map((one) => [one, [p('a ', words('word', one), ' b')]]),
  ),
  'marks in marks': [
    p(
      words('all', 'bold', 'italic', 'underline', 'strike'),
      words('two', 'bold', 'italic'),
      words('linked', link('https://boats.example/a_(b c)?x=1&y=2'), 'bold'),
      words('red', colour('red')),
      words('both', 'bold', colour('blue', 'yellow'), link('https://a.example')),
    ),
    p(words('bold', 'bold'), { ...br, marks: [{ type: 'bold' }] }, words('over', 'bold')),
  ],
  colours: COLOURS.map((one) =>
    p(words('ink', colour(one)), ' ', words('ground', colour(undefined, one))),
  ),
  code: [
    p(words('a`b', 'code'), ' ', words('`', 'code'), ' ', words('x **y**', 'code')),
    node('codeBlock', { language: null }, 'let a = 1\n\n  ```\nb  '),
    node('codeBlock', { language: 'ts' }, 'const a = `*b*`'),
    node('codeBlock', undefined),
  ],
  headings: [1, 2, 3, 4, 5, 6].map((level) =>
    node('heading', { level }, `Heading ${level}`),
  ),
  'an empty heading': [node('heading', { level: 1 }), p('x')],
  alignment: ['left', 'center', 'right', 'justify'].flatMap((textAlign) => [
    p2(textAlign),
    node('heading', { level: 3, textAlign }, textAlign),
  ]),
  indent: INDENTED.flatMap(([, one]) => [
    { ...one, attrs: { ...one.attrs, indent: 1 } },
    { ...one, attrs: { ...one.attrs, indent: 8 } },
  ]),
  lists: [
    node('bulletList', undefined, item(p('one')), item(p('two'), p('and more')), item(p())),
    node('orderedList', undefined, item(p('first')), item(p('second'))),
    node('orderedList', { start: 3 }, item(p('third'))),
    node('orderedList', { start: 1, type: 'a' }, item(p('letter'))),
    node('taskList', undefined, task(true, p('done')), task(false, p('not')), task(false, p())),
  ],
  'lists in lists': [
    node(
      'bulletList',
      undefined,
      item(p('one'), node('bulletList', undefined, item(p('a'), node('orderedList', undefined, item(p('deep'))))), p('after')),
      item(p('two'), node('taskList', undefined, task(true, p('b'), node('taskList', undefined, task(false, p('c'))))),),
    ),
  ],
  'blocks in lists': [
    node(
      'bulletList',
      undefined,
      item(p('one'), node('codeBlock', undefined, 'x\ny'), node('blockquote', undefined, p('q')), node('heading', { level: 2 }, 'h')),
    ),
  ],
  quotes: [
    node('blockquote', undefined, p('one')),
    node('blockquote', undefined, p('one', br, 'two'), p('three')),
    node('blockquote', undefined, p()),
  ],
  dividers: [p('a'), node('divider', undefined), node('divider', undefined), p('b')],
  mentions: [p('Ask ', kim, ' and ', node('mentionTag', { recordId: KIM, objectNameSingular: 'company', label: 'A:b]', imageUrl: '/file/x', isConversationTarget: true, shouldAddAsParticipant: true }), '.')],
  pictures: [
    node('image', { src: '/file/20202020-0000-4000-8000-000000000002' }),
    node('image', { src: 'https://boats.example/a (1).png', alt: 'a [boat]', title: 'Boat', width: 320, height: 200, align: 'center', fileId: 'x', href: 'https://boats.example' }),
    node('image', { src: '/file/y', align: 'right' }),
  ],
  files: [
    node('file', { url: '/file/20202020-0000-4000-8000-000000000003', name: 'Quote [1].pdf' }),
    node('file', { url: 'https://boats.example/a.pdf', name: '' }),
    node('file', undefined),
  ],
  tables: [
    node(
      'table',
      undefined,
      node('tableRow', undefined, header('Boat'), header('Price')),
      node('tableRow', undefined, cell('Two'), node('tableCell', undefined, p('5'), p('kr'))),
      node('tableRow', undefined, cell(''), cell('a|b')),
    ),
    node(
      'table',
      undefined,
      node('tableRow', undefined, cell('wide', { colspan: 2, rowspan: 1, colwidth: [120, 80] }), cell('tall', { colspan: 1, rowspan: 2, colwidth: null })),
      node('tableRow', undefined, header('side'), node('tableCell', { align: 'right' }, node('bulletList', undefined, item(p('in a cell'))))),
    ),
  ],
  folds: [
    node('toggle', { id: 'one' }, p('Closed'), p('inside'), node('bulletList', undefined, item(p('x')))),
    node('toggle', { id: 'two' }, node('heading', { level: 2 }, 'Heading'), node('toggle', { id: 'three' }, p('In it'), p('deep'))),
    node('toggle', { id: 'four' }, p()),
  ],
  'signs that look like marks': [
    p('1. not a list'), p('- nor this'), p('# nor a heading'), p('> nor a quote'), p('+ x'), p('2) y'), p('---'), p('-- x'), p('- '),
    p('*a* _b_ `c` ~d~ [e](f) <g> | & \\ {h} !'), p('a', br, '- b', br, '3. c', br, '# d'), p('   three before and two after  '), p('snake_case_word and 2*3*4'),
    p('www.boats.example and https://boats.example/x_y and kim@boats.example'), p('a & b &amp; c < d > e'), p('\ta tab'), p('\u00a0a hard space'),
  ],
};
function p2(textAlign: string) {
  return node('paragraph', { textAlign }, textAlign);
}

/** Plain texts, as they stand in notes that came from elsewhere, that an agent wrote or that somebody typed in the box. */
const TEXTS: Record<string, string> = {
  'typed in the box': 'Ringde Kim\nVill ha två båtar\n\nHör av sig på fredag\n\n\nTel 070-123 45 67',
  'a mail that was kept': '**From:** Kim Lund <kim@boats.example>\n**To:** Bo Ek <bo@us.example>\n**Date:** 2025-03-04 10:12\n\n---\n\nHej!\n\nSe <https://boats.example/a>.\n\n> Den 3 mars skrev Bo:\n> Hej\n>\n> Bo\n\nMvh  \nKim',
  marks: '**fet** __fet__ *lutad* _lutad_ ***båda*** ~~struken~~ `kod` <u>under</u> **a *b* c** [ord](https://boats.example "titel") ![bild](/file/x) \\*inte\\*',
  'half marks': '**fet\n2 * 3 * 4 och a_b_c och 5*\n~x~ och ~~ y',
  headings: '# En\n## Två ##\n###### Sex\n####### Sju\n#Ingen\n\nUnder\n---\nslut',
  'a row of equals signs': 'Under\n===\nEn till\n---\nslut',
  lists: '- a\n- b\n  - c\n    1. d\n- e\n\n1. x\n2. y\n\n* s\n+ t\n\n3) z',
  'loose lists': '- a\n\n- b\n\n  mer om b\n\n- [ ] att göra\n- [x] gjort',
  'a list after a line': 'Punkter:\n- a\n- b\nslut',
  code: '```ts\nlet a = 1\n```\n\n    indraget\n\n~~~\nx\n~~~',
  tables: '| a | b |\n|---|:-:|\n| 1 | **2** |\n| 3 |\n\nefter',
  html: '<p>Hej</p><p>En <b>fet</b> och <i>lutad</i><br>rad</p><ul><li>a</li><li>b</li></ul>\n\noch <span style="color:red">röd</span> <a href="https://boats.example">länk</a>',
  mentions: 'Fråga [[record:person:20202020-0000-4000-8000-000000000001:Kim Lund]] om det',
  addresses: 'www.boats.example, https://boats.example/a_b. kim@boats.example <kim@boats.example> http://a.example/(x)',
  entities: 'a &amp; b &lt;c&gt; &aring; &copy; &nbsp;x &unknown; &#229;',
  windows: 'rad ett\r\nrad två\r\n\r\nstycke',
  'spaces at the ends': '  före\nefter  \n\n   \n\nslut   ',
  lines: 'a\n\n***\n\nb\n\n- - -\n\nc\n___',
  references: '[ord][1] och [2]\n\n[1]: https://boats.example\n[2]: https://a.example "x"',
};

const opened = (content: unknown) =>
  new Editor({
    extensions: buildAdvancedTextEditorExtensions({
      profile: RICH_TEXT_FIELD_EDITOR_PROFILE,
      context: {},
      placeholder: undefined,
      readonly: false,
    }),
    content: content as JSONContent,
  });
const kept = (editor: Editor) => {
  const whole = serializeJsonContentAsAdvancedTextEditorDocument(
    editor.getJSON(),
  );
  const body = tipTapDocumentToMarkdown(whole);
  const again = opened(RICH_TEXT_FIELD_EDITOR_PROFILE.parseLegacyDocument(body));

  return {
    blocks: whole,
    body,
    isAllSaid: isAllSaid(editor, editor.getJSON(), body),
    // What stands there when only the plain text is left.
    again: serializeJsonContentAsAdvancedTextEditorDocument(again.getJSON()),
  };
};

const made = () => ({
  documents: Object.entries(DOCUMENTS).map(([name, content]) => ({
    name,
    ...kept(opened({ type: 'doc', content })),
  })),
  texts: Object.entries(TEXTS).map(([name, text]) => {
    const { blocks, body } = kept(
      opened(RICH_TEXT_FIELD_EDITOR_PROFILE.parseLegacyDocument(text)),
    );

    return { name, text, blocks, body };
  }),
});

it('is kept as the new screens expect it', () => {
  // It only warns of what it cannot take, and then holds nothing.
  jest.spyOn(console, 'warn').mockImplementation((...said) => {
    throw new Error(said.join(' '));
  });
  const text = `${JSON.stringify(made(), null, 1)}\n`;
  if (process.env.WRITE) writeFileSync(FILE, text);

  expect(text).toBe(readFileSync(FILE, 'utf8'));
});
