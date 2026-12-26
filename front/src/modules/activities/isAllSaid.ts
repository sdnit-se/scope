import { createDocument, type Editor, type JSONContent } from '@tiptap/core';

import { deserializeAdvancedTextEditorDocument } from '@/advanced-text-editor/utils/deserializeAdvancedTextEditorDocument';
import { parseLegacyMarkdownDocument } from '@/advanced-text-editor/utils/parseLegacyMarkdownDocument';

/** Above this many letters it is not asked, since it is asked while somebody writes. Hardly any note is as long. */
const AT_MOST = 20_000;

/** Without the spaces that a line ends with. Nobody sees them, and whoever stops to think has mostly just written one. */
const withoutEnds = (node: JSONContent): JSONContent => {
  const { content } = node;
  const last = content?.at(-1);
  if (content === undefined || last === undefined || node.type === 'codeBlock')
    return node;
  if (last.type !== 'text')
    return { ...node, content: content.map(withoutEnds) };
  const text = last.text?.replace(/ +$/, '');

  return {
    ...node,
    content: [...content.slice(0, -1), ...(text ? [{ ...last, text }] : [])],
  };
};

/**
 * Whether a text opens from its words alone as the very document that it is. Then they are all that has to be kept of it. The document says the
 * same with some five times the bytes.
 */
export const isAllSaid = (
  { schema, options }: Editor,
  document: JSONContent,
  words: string,
) =>
  words.length <= AT_MOST &&
  createDocument(
    deserializeAdvancedTextEditorDocument({
      serializedDocument: words,
      parseLegacyDocument: parseLegacyMarkdownDocument,
    }),
    schema,
    options.parseOptions,
  ).eq(schema.nodeFromJSON(withoutEnds(document)));
