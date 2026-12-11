import { type UpgradeStep } from 'src/engine/core-modules/upgrade/services/upgrade-sequence-reader.service';
import { isUpgradeStepPastSequence } from 'src/engine/core-modules/upgrade/utils/is-upgrade-step-past-sequence.util';

const sequence = [
  {
    kind: 'fast-instance',
    name: '2.54.0_AddColumnFastInstanceCommand_1793000000000',
  },
  {
    kind: 'slow-instance',
    name: '2.54.0_BackfillSlowInstanceCommand_1793100000000',
  },
  {
    kind: 'workspace',
    name: '2.54.0_RemoveAiAndWorkflowMetadataCommand_1796968786894',
  },
] as UpgradeStep[];

describe('isUpgradeStepPastSequence', () => {
  it.each([
    ['2.54.0_LaterWorkspaceCommand_1797000000000', 'workspace', true],
    ['2.55.0_NextVersionCommand_1700000000000', 'workspace', true],
    ['2.54.0_LaterSlowInstanceCommand_1793200000000', 'instance', true],
    [
      '2.54.0_RemoveAiAndWorkflowMetadataCommand_1796968786894',
      'workspace',
      false,
    ],
    ['2.54.0_EarlierWorkspaceCommand_1796000000000', 'workspace', false],
    ['2.53.0_OlderVersionCommand_1799000000000', 'workspace', false],
    ['2.54.0_EarlierInstanceCommand_1792000000000', 'instance', false],
  ] as const)('%s past the %s steps: %s', (stepName, scope, expected) => {
    expect(isUpgradeStepPastSequence({ sequence, stepName, scope })).toBe(
      expected,
    );
  });
});
