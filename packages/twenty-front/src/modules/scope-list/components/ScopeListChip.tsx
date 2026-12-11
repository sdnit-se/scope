import { css } from '@linaria/core';
import { type MouseEvent, type ReactNode } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

import { getChipLabel } from '@/ui/field/display/utils/getChipLabel';

// Twenty's small chip (twenty-ui Chip.module.scss) without the tooltip every Chip label mounts; its default
// max width lets the label run into the end padding, which the cell then clips
const chipClassName = css`
  align-items: center;
  background: ${themeCssVariables.background.transparent.light};
  border-radius: ${themeCssVariables.border.radius.smRound};
  box-sizing: content-box;
  color: ${themeCssVariables.font.color.primary};
  corner-shape: round;
  display: inline-flex;
  gap: ${themeCssVariables.spacing[1]};
  height: ${themeCssVariables.spacing[3]};
  max-width: 100%;
  padding: ${themeCssVariables.spacing[1]};
  user-select: none;

  &[data-variant='plain'] {
    background: transparent;
    padding-left: 0;
  }

  &[data-clickable]:hover {
    background: ${themeCssVariables.background.transparent.medium};
  }
`;

const labelClassName = css`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

type ScopeListChipProps = {
  name: string;
  avatar: ReactNode;
  variant: 'soft' | 'plain';
  isClickable?: boolean;
  onClick?: () => void;
};

export const ScopeListChip = ({
  name,
  avatar,
  variant,
  onClick,
  isClickable = isDefined(onClick),
}: ScopeListChipProps) => (
  <span
    className={chipClassName}
    data-variant={variant}
    data-clickable={isClickable || undefined}
    onClick={
      isDefined(onClick)
        ? (event: MouseEvent) => {
            event.stopPropagation();
            onClick();
          }
        : undefined
    }
  >
    {avatar}
    <span className={labelClassName}>{getChipLabel(name).content}</span>
  </span>
);
