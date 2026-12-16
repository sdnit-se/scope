import { styled } from '@linaria/react';
import { Trans } from '@lingui/react/macro';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledLinksContainer = styled.div`
  align-items: center;
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  flex-wrap: nowrap;
  font-size: ${themeCssVariables.font.size.sm};
  gap: ${themeCssVariables.spacing[2]};
  justify-content: center;
  max-width: 100%;
  text-align: center;
  white-space: nowrap;

  & > a {
    color: ${themeCssVariables.font.color.tertiary};
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

export const FooterNote = () => (
  <StyledLinksContainer>
    <a
      href="https://shebang.se/integritetspolicy"
      target="_blank"
      rel="noopener noreferrer"
    >
      <Trans>Privacy Policy</Trans>
    </a>
    <span aria-hidden>·</span>
    <a
      href="https://github.com/sdnit-se/scope"
      target="_blank"
      rel="noopener noreferrer"
    >
      <Trans>Source code</Trans>
    </a>
  </StyledLinksContainer>
);
