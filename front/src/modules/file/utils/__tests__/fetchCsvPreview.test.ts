import { fetchCsvPreview } from '@/file/utils/fetchCsvPreview';

const mockFetch = (text: string | Uint8Array) => {
  const { buffer } =
    typeof text === 'string' ? new TextEncoder().encode(text) : text;
  global.fetch = jest.fn(() =>
    Promise.resolve({
      arrayBuffer: () => Promise.resolve(buffer),
    } as unknown as Response),
  );
};

describe('fetchCsvPreview', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should parse headers and rows from CSV', async () => {
    mockFetch('Name,Age,City\nAlice,30,Paris\nBob,25,London\n');

    const result = await fetchCsvPreview('https://example.com/file.csv');

    expect(result.headers).toEqual(['Name', 'Age', 'City']);
    expect(result.rows).toEqual([
      ['Alice', '30', 'Paris'],
      ['Bob', '25', 'London'],
    ]);
  });

  it('should return empty headers and rows for empty CSV', async () => {
    mockFetch('');

    const result = await fetchCsvPreview('https://example.com/empty.csv');

    expect(result.headers).toEqual([]);
    expect(result.rows).toEqual([]);
  });

  it('should return headers with no rows when CSV has only a header line', async () => {
    mockFetch('Name,Age,City\n');

    const result = await fetchCsvPreview('https://example.com/header-only.csv');

    expect(result.headers).toEqual(['Name', 'Age', 'City']);
    expect(result.rows).toEqual([]);
  });

  it('should skip empty lines', async () => {
    mockFetch('Name,Age\n\nAlice,30\n\nBob,25\n');

    const result = await fetchCsvPreview('https://example.com/file.csv');

    expect(result.rows).toEqual([
      ['Alice', '30'],
      ['Bob', '25'],
    ]);
  });

  it('should handle rows with inconsistent column counts', async () => {
    mockFetch('Name,Age,City\nAlice,30\nBob,25,London,Extra\n');

    const result = await fetchCsvPreview('https://example.com/malformed.csv');

    expect(result.headers).toEqual(['Name', 'Age', 'City']);
    expect(result.rows).toEqual([
      ['Alice', '30'],
      ['Bob', '25', 'London', 'Extra'],
    ]);
  });

  it('should limit rows to the preview amount', async () => {
    const lines = ['Name'];
    for (let i = 0; i < 100; i++) {
      lines.push(`Person${i}`);
    }
    mockFetch(lines.join('\n'));

    const result = await fetchCsvPreview('https://example.com/large.csv');

    expect(result.headers).toEqual(['Name']);
    expect(result.rows).toHaveLength(50);
    expect(result.more).toBe(true);
  });

  it('should not promise more where there is none', async () => {
    mockFetch(['Name', ...Array.from({ length: 50 }, (_, i) => `${i}`)].join('\n'));

    const result = await fetchCsvPreview('https://example.com/just.csv');

    expect(result.rows).toHaveLength(50);
    expect(result.more).toBe(false);
  });

  it('should count the rows that it shows, and no empty line among them', async () => {
    mockFetch(
      ['Name', '', ...Array.from({ length: 60 }, (_, i) => `${i}`)].join('\n'),
    );

    const result = await fetchCsvPreview('https://example.com/gap.csv');

    expect(result.rows).toHaveLength(50);
    expect(result.rows[49]).toEqual(['49']);
    expect(result.more).toBe(true);
  });

  it('should read the letters of an older Excel', async () => {
    mockFetch(Uint8Array.from('F\xf6retag;Ort\n\xc5kers;Sk\xf6vde', (c) => c.charCodeAt(0)));

    const result = await fetchCsvPreview('https://example.com/old.csv');

    expect(result.headers).toEqual(['Företag', 'Ort']);
    expect(result.rows).toEqual([['Åkers', 'Skövde']]);
  });
});
