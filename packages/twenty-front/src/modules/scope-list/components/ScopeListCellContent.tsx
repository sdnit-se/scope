import { styled } from '@linaria/react';
import { Tag } from 'twenty-ui/primitives/data-display';
import { themeCssVariables } from 'twenty-ui/theme';

import { type ScopeListCell } from '@/scope-list/types/ScopeListCell';

const StyledText = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledChip = styled.span`
  align-items: center;
  border-radius: ${themeCssVariables.border.radius.sm};
  display: inline-flex;
  gap: ${themeCssVariables.spacing[1]};
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
`;

const StyledInitial = styled.span`
  background: ${themeCssVariables.background.tertiary};
  border-radius: 2px;
  color: ${themeCssVariables.font.color.secondary};
  flex-shrink: 0;
  font-size: ${themeCssVariables.font.size.xs};
  height: 14px;
  line-height: 14px;
  text-align: center;
  width: 14px;
`;

const StyledLink = styled.a`
  background: ${themeCssVariables.background.transparent.light};
  border: 1px solid ${themeCssVariables.border.color.medium};
  border-radius: 50px;
  color: ${themeCssVariables.font.color.secondary};
  max-width: 100%;
  overflow: hidden;
  padding: 0 ${themeCssVariables.spacing[2]};
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledTags = styled.span`
  display: flex;
  gap: ${themeCssVariables.spacing[1]};
  overflow: hidden;
`;

const stopRowClick = (event: React.MouseEvent) => event.stopPropagation();

export const ScopeListCellContent = ({ cell }: { cell: ScopeListCell }) => {
  switch (cell.kind) {
    case 'chip':
      return (
        <StyledChip>
          <StyledInitial>{cell.text[0]?.toLocaleUpperCase()}</StyledInitial>
          <StyledText>{cell.text}</StyledText>
        </StyledChip>
      );
    case 'link':
      return (
        <StyledLink
          href={cell.href}
          target="_blank"
          rel="noreferrer"
          onClick={stopRowClick}
        >
          {cell.text}
        </StyledLink>
      );
    case 'tags':
      return (
        <StyledTags>
          {cell.tags?.map((tag) => (
            <Tag key={tag.label} color={tag.color}>
              {tag.label}
            </Tag>
          ))}
        </StyledTags>
      );
    default:
      return <StyledText>{cell.text}</StyledText>;
  }
};
