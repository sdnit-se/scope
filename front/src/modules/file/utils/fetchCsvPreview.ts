import Papa from 'papaparse';

import { textOf } from '@/file/utils/textOf';

export const PREVIEW_ROWS = 50;

export type CsvPreviewData = {
  headers: string[];
  rows: string[][];
  /** Whether there are more rows than these. */
  more: boolean;
};

export const fetchCsvPreview = async (url: string): Promise<CsvPreviewData> => {
  const response = await fetch(url);
  const read: string[][] = [];

  Papa.parse<string[]>(textOf(await response.arrayBuffer()), {
    // The row above them, and one more to see whether there is one. Papa's own `preview` counts the empty lines too, which nobody is shown.
    step: ({ data }, parser) => {
      if (read.push(data) === PREVIEW_ROWS + 2) parser.abort();
    },
    skipEmptyLines: true,
    header: false,
  });

  const [headers = [], ...rows] = read;

  return {
    headers,
    rows: rows.slice(0, PREVIEW_ROWS),
    more: rows.length > PREVIEW_ROWS,
  };
};
