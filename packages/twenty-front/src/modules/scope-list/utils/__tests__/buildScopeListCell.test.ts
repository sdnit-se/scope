import { FieldMetadataType } from 'twenty-shared/types';

import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { buildScopeListCell } from '@/scope-list/utils/buildScopeListCell';

const field = (
  type: FieldMetadataType,
  extra: Partial<FieldMetadataItem> = {},
) =>
  ({
    id: 'field',
    name: 'field',
    label: 'Field',
    type,
    ...extra,
  }) as FieldMetadataItem;

const build = (value: unknown, fieldMetadataItem: FieldMetadataItem) =>
  buildScopeListCell({
    value,
    fieldMetadataItem,
    isLabelIdentifier: false,
    formatDate: (isoDate) => `formatted ${isoDate}`,
  });

describe('buildScopeListCell', () => {
  it('shows a relation and a full name by name, sorted by that name', () => {
    expect(
      build({ id: 'id', name: 'Ada' }, field(FieldMetadataType.RELATION)),
    ).toEqual({ kind: 'chip', text: 'Ada', sortKey: 'Ada' });
    expect(
      build(
        { firstName: 'Ada', lastName: 'Lovelace' },
        field(FieldMetadataType.FULL_NAME),
      ).text,
    ).toBe('Ada Lovelace');
  });

  it('shows a select as a tag in its colour, sorted by the option order', () => {
    const select = field(FieldMetadataType.SELECT, {
      options: [
        { id: '1', value: 'LEAD', label: 'Lead', color: 'blue', position: 0 },
        { id: '2', value: 'WON', label: 'Won', color: 'green', position: 1 },
      ],
    });

    expect(build('WON', select)).toEqual({
      kind: 'tags',
      text: 'Won',
      sortKey: 1,
      tags: [{ label: 'Won', color: 'green' }],
    });
  });

  it('links a domain without a scheme and shows it without one', () => {
    expect(
      build({ primaryLinkUrl: 'example.se' }, field(FieldMetadataType.LINKS)),
    ).toEqual({
      kind: 'link',
      text: 'example.se',
      sortKey: 'example.se',
      href: 'https://example.se',
    });
  });

  it('sorts money and dates by value, not by their text', () => {
    expect(
      build(
        { amountMicros: 1_500_000_000, currencyCode: 'SEK' },
        field(FieldMetadataType.CURRENCY),
      ).sortKey,
    ).toBe(1500);
    expect(
      build('2026-12-11T10:00:00Z', field(FieldMetadataType.DATE_TIME)),
    ).toEqual({
      kind: 'text',
      text: 'formatted 2026-12-11T10:00:00Z',
      sortKey: Date.parse('2026-12-11T10:00:00Z'),
    });
  });

  it('shows money with the decimals its field is set to', () => {
    const fullWithCents = field(FieldMetadataType.CURRENCY, {
      settings: { format: 'full', decimals: 2 },
    });

    expect(
      build({ amountMicros: 1_500_000, currencyCode: 'USD' }, fullWithCents)
        .text,
    ).toMatch(/1[.,]50/);
  });

  it('leaves an empty value empty, so it sorts last', () => {
    expect(build(undefined, field(FieldMetadataType.TEXT)).sortKey).toBeNull();
    expect(
      build({ addressCity: '' }, field(FieldMetadataType.ADDRESS)).sortKey,
    ).toBeNull();
  });
});
