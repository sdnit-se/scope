import { getDataSourceToken } from '@nestjs/typeorm';
import { type DataSource } from 'typeorm';
import { WorkspaceService } from 'src/engine/core-modules/workspace/services/workspace.service';
import { ApplicationService } from 'src/engine/core-modules/application/application.service';
import { UserWorkspaceService } from 'src/engine/core-modules/user-workspace/user-workspace.service';
import { type INestApplication } from '@nestjs/common';

import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { WorkflowTriggerJob } from 'src/modules/workflow/workflow-trigger/jobs/workflow-trigger.job';
import { RunWorkflowJob } from 'src/modules/workflow/workflow-runner/jobs/run-workflow.job';
import { WorkflowCronTriggerCronJob } from 'src/modules/workflow/workflow-trigger/automated-trigger/crons/jobs/workflow-cron-trigger-cron.job';
import { WorkflowThrottlingWorkspaceService } from 'src/modules/workflow/workflow-runner/workflow-run-queue/workspace-services/workflow-throttling.workspace-service';

export const createWorkflowTestServices = (app: INestApplication) => ({
  coreDataSource: app.get<DataSource>(getDataSourceToken()),
  workspace: app.get(WorkspaceService),
  application: app.get(ApplicationService),
  userWorkspace: app.get(UserWorkspaceService),
  workspaceCache: app.get(WorkspaceCacheService),
  triggerJob: () => app.resolve(WorkflowTriggerJob),
  runJob: () => app.resolve(RunWorkflowJob),
  cron: app.get(WorkflowCronTriggerCronJob),
  throttling: app.get(WorkflowThrottlingWorkspaceService),
});
