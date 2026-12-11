import { type MessageQueueWorkerOptions } from 'src/engine/core-modules/message-queue/interfaces/message-queue-worker-options.interface';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';

// Single source of truth to pilot worker behavior per queue. Every value is
// explicit on purpose (Record + Required): adding a queue without declaring
// its full configuration is a compile error, and no queue silently relies on
// implicit BullMQ defaults.
//
// concurrency: max jobs processed in parallel per worker process
// globalConcurrency: optional, max jobs processed in parallel across all
//   worker processes
// rateLimit: optional, max jobs started per durationMs across all workers
// lockDuration: ms a job may run before BullMQ considers it stalled
// maxStalledCount: times a stalled job is re-queued before failing permanently

export type MessageQueueWorkerConfig = {
  workerOptions: Required<
    Omit<MessageQueueWorkerOptions, 'globalConcurrency' | 'rateLimit'>
  > &
    Pick<MessageQueueWorkerOptions, 'globalConcurrency' | 'rateLimit'>;
};

export const MESSAGE_QUEUE_WORKER_CONFIG: Record<
  MessageQueue,
  MessageQueueWorkerConfig
> = {
  [MessageQueue.recordExportQueue]: {
    workerOptions: {
      concurrency: 1,
      globalConcurrency: 2,
      lockDuration: 60_000,
      maxStalledCount: 0,
    },
  },
  [MessageQueue.workspaceDataExportQueue]: {
    workerOptions: {
      concurrency: 1,
      globalConcurrency: 1,
      lockDuration: 60_000,
      maxStalledCount: 2,
    },
  },
  [MessageQueue.taskAssignedQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.messagingQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.webhookQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.cronQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.emailQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.campaignQueue]: {
    workerOptions: {
      concurrency: 10,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.campaignSendQueue]: {
    workerOptions: {
      concurrency: 10,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.campaignEngagementQueue]: {
    workerOptions: {
      concurrency: 50,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.calendarQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.connectedAccountSyncWebhookQueue]: {
    workerOptions: {
      concurrency: 5,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.contactCreationQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.billingQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.workspaceQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.workspaceDestroyQueue]: {
    workerOptions: {
      concurrency: 1,
      globalConcurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.entityEventsToDbQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.eventLogQueue]: {
    workerOptions: {
      concurrency: 3,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.delayedJobsQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.deleteCascadeQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.logicFunctionQueue]: {
    workerOptions: {
      concurrency: 20,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.lambdaManagementQueue]: {
    workerOptions: {
      concurrency: 2,
      rateLimit: { max: 2, durationMs: 1_000 },
      lockDuration: 60_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.applicationLifecycleHookQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.applicationUpgradeQueue]: {
    workerOptions: {
      concurrency: 2,
      lockDuration: 60_000,
      maxStalledCount: 1,
    },
  },
  [MessageQueue.triggerQueue]: {
    workerOptions: {
      concurrency: 1,
      lockDuration: 30_000,
      maxStalledCount: 1,
    },
  },
};
