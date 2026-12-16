import { type I18n } from '@lingui/core';
import { MainText } from 'src/components/MainText';
import { SubTitle } from 'src/components/SubTitle';

type WhatIsScopeProps = {
  i18n: I18n;
};

export const WhatIsScope = ({ i18n }: WhatIsScopeProps) => {
  return (
    <>
      <SubTitle value={i18n._('What is Scope?')} />
      <MainText>
        {i18n._(
          "It's a CRM, a software to help businesses manage their customer data and relationships efficiently.",
        )}
      </MainText>
    </>
  );
};
