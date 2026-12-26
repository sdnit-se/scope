import { useCallback } from 'react';
import { Refused, scope, type Undo } from 'scope';
import { useToast } from 'twenty-ui/components/feedback';

/** Takes back what a call did, and says so when something of it has been erased since and could not come back. */
export const useUndo = () => {
  const { enqueueToast } = useToast();
  return useCallback(
    async (ask: Pick<Undo, 'call'> & Partial<Undo>) => {
      const { answer } = await scope.act('undo', ask);
      if (answer.says) enqueueToast({ status: 'info', children: Refused.says(answer.says) });
    },
    [enqueueToast],
  );
};
