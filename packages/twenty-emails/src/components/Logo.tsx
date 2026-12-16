import { type I18n } from '@lingui/core';
import { Img } from 'react-email';

const logoStyle = {
  marginBottom: '40px',
};

type LogoProps = {
  i18n: I18n;
  origin: string;
};

export const Logo = ({ i18n, origin }: LogoProps) => {
  return (
    <Img
      src={`${origin}/images/scope/icon-192.png`}
      alt={i18n._('Scope logo')}
      width="48"
      height="48"
      style={logoStyle}
    />
  );
};
