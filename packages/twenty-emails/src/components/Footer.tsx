import { Container } from 'react-email';
import { doNotTranslate } from 'twenty-shared/i18n';
import { Link } from 'src/components/Link';
import { ShadowText } from 'src/components/ShadowText';

type FooterProps = {
  origin: string;
};

export const Footer = ({ origin }: FooterProps) => (
  <Container style={{ marginTop: '12px' }}>
    <ShadowText>
      <>
        <Link href={origin} value={doNotTranslate('Scope')} />
        {' · '}
        <Link
          href="https://github.com/sdnit-se/scope"
          value={doNotTranslate('GitHub')}
        />
      </>
    </ShadowText>
  </Container>
);
