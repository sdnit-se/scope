import { type UpgradeStep } from 'src/engine/core-modules/upgrade/services/upgrade-sequence-reader.service';
import { extractVersionFromCommandNameOrThrow } from 'src/engine/core-modules/upgrade/utils/extract-version-from-command-name-or-throw.util';

export type UpgradeScope = 'instance' | 'workspace';

const sortKey = (name: string) => [
  ...extractVersionFromCommandNameOrThrow(name).split('.').map(Number),
  Number(name.slice(name.lastIndexOf('_') + 1)),
];

export const getLastUpgradeStepName = (
  sequence: UpgradeStep[],
  scope: UpgradeScope,
): string =>
  sequence
    .filter(({ kind }) => (kind === 'workspace') === (scope === 'workspace'))
    .reverse()[0]?.name ?? '';

// A step this build does not know, named after its last step of the same scope:
// a later version, or the same version with a later epoch-ms suffix.
export const isUpgradeStepPastSequence = ({
  sequence,
  stepName,
  scope,
}: {
  sequence: UpgradeStep[];
  stepName: string;
  scope: UpgradeScope;
}): boolean => {
  const last = getLastUpgradeStepName(sequence, scope);

  if (last === '' || sequence.some(({ name }) => name === stepName)) {
    return false;
  }

  const [step, final] = [sortKey(stepName), sortKey(last)];
  const index = step.findIndex((part, position) => part !== final[position]);

  return index !== -1 && step[index] > final[index];
};
