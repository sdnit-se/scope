import { LocalDriver } from 'src/engine/core-modules/logic-function/logic-function-drivers/drivers/local.driver';
import { type LocalDriverOptions } from 'src/engine/core-modules/logic-function/logic-function-drivers/drivers/local/types/local-driver.type';
import { LogicFunctionRuntime } from 'src/engine/metadata-modules/logic-function/logic-function.entity';

const driverOptions: LocalDriverOptions = {
  logicFunctionResourceService: jest.createMockFromModule<
    typeof import('src/engine/core-modules/logic-function/logic-function-resource/logic-function-resource.service')
  >(
    'src/engine/core-modules/logic-function/logic-function-resource/logic-function-resource.service',
  ).LogicFunctionResourceService.prototype,
  sdkClientArchiveService: jest.createMockFromModule<
    typeof import('src/engine/core-modules/sdk-client/sdk-client-archive.service')
  >('src/engine/core-modules/sdk-client/sdk-client-archive.service')
    .SdkClientArchiveService.prototype,
  workspaceCacheService: jest.createMockFromModule<
    typeof import('src/engine/workspace-cache/services/workspace-cache.service')
  >('src/engine/workspace-cache/services/workspace-cache.service')
    .WorkspaceCacheService.prototype,
  cacheLockService: jest.createMockFromModule<
    typeof import('src/engine/core-modules/cache-lock/cache-lock.service')
  >('src/engine/core-modules/cache-lock/cache-lock.service').CacheLockService
    .prototype,
};

describe('LocalDriver', () => {
  it.each([LogicFunctionRuntime.NODE18, LogicFunctionRuntime.NODE22])(
    'builds Node code for %s with package imports external',
    async (targetRuntime) => {
      const driver = new LocalDriver(driverOptions);
      const result = await driver.transpile({
        targetRuntime,
        sourceCode:
          'import { value } from "external-package"; export const handler = (input: number) => value + input;',
        sourceFileName: 'src/handler.ts',
        builtFileName: 'dist/handler.mjs',
      });
      expect(result.builtCode).toContain('from "external-package"');
      expect(result.builtCode).toContain('sourceMappingURL=handler.mjs.map');
      expect(result.builtCode).not.toContain('input: number');
    },
  );
});
