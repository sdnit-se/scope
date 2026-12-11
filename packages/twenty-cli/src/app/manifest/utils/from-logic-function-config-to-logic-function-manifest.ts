import { type LogicFunctionConfig } from '@/app/manifest/types/logic-function-config.type';
import { type LogicFunctionManifest } from 'twenty-shared/application';

export const fromLogicFunctionConfigToLogicFunctionManifest = async ({
  logicFunctionConfig,
  sourcePath,
}: {
  logicFunctionConfig: LogicFunctionConfig;
  sourcePath: string;
}): Promise<LogicFunctionManifest> => {
  const { handler: _, ...rest } = logicFunctionConfig;

  return {
    ...rest,
    handlerName: 'default.config.handler',
    sourceHandlerPath: sourcePath,
    builtHandlerPath: sourcePath.replace(/\.tsx?$/, '.mjs'),
    builtHandlerChecksum: '[default-checksum]',
  };
};
