import { t } from '@lingui/core/macro';
import { useCallback, useEffect } from 'react';
import { whenMissed } from 'scope';
import { useToast } from 'twenty-ui/components/feedback';

import { whenDropped } from '@/records/keepTyped';

export type Unwritten = { readonly hasText: boolean; write: (letters: string) => void };

/** One warning for all that somebody types, also when the rest of it is still to come. */
export const useUnwritten = () => {
  const { enqueueToast, updateToast } = useToast();

  return useCallback((): Unwritten => {
    let description = '';
    let id: string | undefined;
    return {
      get hasText() { return description !== ''; },
      write(letters: string) {
        description += letters;
        if (id) return updateToast({ id, description });
        id = enqueueToast({
          status: 'error',
          children: t`What you typed is not saved, since its field had not come. You can copy it from here:`,
          description,
          duration: 0,
          onClose: () => { id = undefined; },
        });
      },
    };
  }, [enqueueToast, updateToast]);
};

/** Tells whoever writes that this goes nowhere: they have pressed a row just as it moved, or gone on before the box for it had come. */
export const Missed = () => {
  const { enqueueToast } = useToast();
  const unwritten = useUnwritten();
  useEffect(
    () =>
      whenMissed(() =>
        enqueueToast({
          status: 'warning',
          children: t`What you type is not saved anywhere`,
          description: t`The row moved just as you pressed it. Press it again.`,
        }),
      ),
    [enqueueToast],
  );
  useEffect(() => whenDropped((letters) => unwritten().write(letters)), [unwritten]);

  return null;
};
