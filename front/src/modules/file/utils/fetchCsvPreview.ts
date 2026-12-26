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

  const result = Papa.parse<string[]>(textOf(await response.arrayBuffer()), {
    // The row above them, and one more to see whether there is one.
    preview: PREVIEW_ROWS + 2,
    skipEmptyLines: true,
    header: false,
  });

  const [headers = [], ...rows] = result.data;

  return {
    headers,
    rows: rows.slice(0, PREVIEW_ROWS),
    more: rows.length > PREVIEW_ROWS,
  };
};
