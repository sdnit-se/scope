import { createContext } from 'react';

export type FieldWriteGate = {
  canWrite: () => boolean;
  onOptimisticWrite?: (result: Promise<unknown>, value?: unknown) => void;
};

export const FieldWriteGateContext = createContext<FieldWriteGate>({
  canWrite: () => true,
});
