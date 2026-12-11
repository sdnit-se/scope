import { type ThemeColor } from 'twenty-ui/theme';

export type ScopeListCell = {
  kind: 'text' | 'chip' | 'link' | 'tags';
  text: string;
  sortKey: string | number | null;
  href?: string;
  tags?: { label: string; color: ThemeColor }[];
};
