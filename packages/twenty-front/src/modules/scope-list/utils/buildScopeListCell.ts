import { t } from '@lingui/core/macro';
import { isNonEmptyString, isNumber, isObject, isString } from '@sniptt/guards';
import { FieldMetadataType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { type ThemeColor } from 'twenty-ui/theme';

import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { type ScopeListCell } from '@/scope-list/types/ScopeListCell';

type CompositeValue = Record<string, unknown>;

const EMPTY_CELL: ScopeListCell = { kind: 'text', text: '', sortKey: null };

const part = (value: CompositeValue, name: string) =>
  isString(value[name]) ? value[name] : '';

const joined = (texts: string[], separator = ' ') =>
  texts.filter(isNonEmptyString).join(separator);

const textCell = (
  text: string,
  sortKey: string | number | null = text,
): ScopeListCell =>
  text === '' ? EMPTY_CELL : { kind: 'text', text, sortKey };

const chipCell = (text: string): ScopeListCell =>
  text === '' ? EMPTY_CELL : { kind: 'chip', text, sortKey: text };

const linkCell = (text: string, href: string): ScopeListCell =>
  text === '' ? EMPTY_CELL : { kind: 'link', text, sortKey: text, href };

const tagsCell = (
  values: unknown[],
  fieldMetadataItem: FieldMetadataItem,
): ScopeListCell => {
  const options = (fieldMetadataItem.options ?? []).filter((option) =>
    values.includes(option.value),
  );

  if (options.length === 0) {
    return EMPTY_CELL;
  }

  return {
    kind: 'tags',
    text: options.map((option) => option.label).join(', '),
    sortKey: options[0].position,
    tags: options.map((option) => ({
      label: option.label,
      color: option.color as ThemeColor,
    })),
  };
};

// The server sends each composite with the part names of Twenty's API (see records.find)
export const buildScopeListCell = ({
  value,
  fieldMetadataItem,
  isLabelIdentifier,
  formatDate,
}: {
  value: unknown;
  fieldMetadataItem: FieldMetadataItem;
  isLabelIdentifier: boolean;
  formatDate: (isoDate: string, fieldMetadataItem: FieldMetadataItem) => string;
}): ScopeListCell => {
  if (!isDefined(value)) {
    return EMPTY_CELL;
  }

  const composite: CompositeValue = isObject(value)
    ? (value as CompositeValue)
    : {};

  switch (fieldMetadataItem.type) {
    case FieldMetadataType.FULL_NAME:
      return chipCell(
        joined([part(composite, 'firstName'), part(composite, 'lastName')]),
      );
    case FieldMetadataType.RELATION:
    case FieldMetadataType.ACTOR:
      return chipCell(part(composite, 'name'));
    case FieldMetadataType.SELECT:
      return tagsCell([value], fieldMetadataItem);
    case FieldMetadataType.MULTI_SELECT:
      return tagsCell(Array.isArray(value) ? value : [], fieldMetadataItem);
    case FieldMetadataType.LINKS: {
      const url = part(composite, 'primaryLinkUrl');
      const label = part(composite, 'primaryLinkLabel');

      return linkCell(
        label || url.replace(/^https?:\/\//, ''),
        /^https?:\/\//.test(url) ? url : `https://${url}`,
      );
    }
    case FieldMetadataType.EMAILS: {
      const email = part(composite, 'primaryEmail');

      return linkCell(email, `mailto:${email}`);
    }
    case FieldMetadataType.PHONES: {
      const phone = joined([
        part(composite, 'primaryPhoneCallingCode'),
        part(composite, 'primaryPhoneNumber'),
      ]);

      return linkCell(phone, `tel:${phone.replace(/\s/g, '')}`);
    }
    case FieldMetadataType.CURRENCY: {
      const amountMicros = Number(composite.amountMicros);
      const currencyCode = part(composite, 'currencyCode');

      if (!Number.isFinite(amountMicros) || composite.amountMicros === null) {
        return EMPTY_CELL;
      }

      const amount = amountMicros / 1_000_000;
      const decimals = fieldMetadataItem.settings?.decimals ?? 0;

      // As Twenty's currency display: short unless the field is set to full, then with its decimals
      return textCell(
        amount.toLocaleString(undefined, {
          ...(isNonEmptyString(currencyCode) && {
            style: 'currency',
            currency: currencyCode,
          }),
          ...(fieldMetadataItem.settings?.format === 'full'
            ? {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals,
              }
            : { notation: 'compact', maximumFractionDigits: 1 }),
        }),
        amount,
      );
    }
    case FieldMetadataType.ADDRESS:
      return textCell(
        joined(
          [
            part(composite, 'addressStreet1'),
            part(composite, 'addressStreet2'),
            part(composite, 'addressCity'),
            part(composite, 'addressCountry'),
          ],
          ', ',
        ),
      );
    case FieldMetadataType.DATE:
    case FieldMetadataType.DATE_TIME:
      return isString(value)
        ? textCell(formatDate(value, fieldMetadataItem), Date.parse(value))
        : EMPTY_CELL;
    case FieldMetadataType.BOOLEAN:
      return textCell(value === true ? t`True` : t`False`);
    case FieldMetadataType.NUMBER:
    case FieldMetadataType.NUMERIC:
      return isNumber(value) || isString(value)
        ? textCell(Number(value).toLocaleString(), Number(value))
        : EMPTY_CELL;
    case FieldMetadataType.RATING:
      return isString(value)
        ? textCell('★'.repeat(Number(value.replace('RATING_', ''))))
        : EMPTY_CELL;
    case FieldMetadataType.ARRAY:
      return textCell(
        Array.isArray(value) ? joined(value.filter(isString), ', ') : '',
      );
    case FieldMetadataType.RICH_TEXT:
      return textCell(part(composite, 'markdown').split('\n')[0] ?? '');
    default: {
      const text = isString(value) || isNumber(value) ? String(value) : '';

      return isLabelIdentifier ? chipCell(text) : textCell(text);
    }
  }
};
