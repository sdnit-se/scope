import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';

import { z } from 'zod';

import { CacheLockService } from 'src/engine/core-modules/cache-lock/cache-lock.service';
import { InjectMessageQueue } from 'src/engine/core-modules/message-queue/decorators/message-queue.decorator';
import { Process } from 'src/engine/core-modules/message-queue/decorators/process.decorator';
import { Processor } from 'src/engine/core-modules/message-queue/decorators/processor.decorator';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';
import { MessageQueueService } from 'src/engine/core-modules/message-queue/services/message-queue.service';

import { updateLabels } from './gmail-labels';
import {
  gmailProfile,
  MailSortingGoogleService,
} from './mail-sorting-google.service';
import {
  type MailboxOwner,
  MailSortingStore,
  type SortingConnection,
  type SortingPlan,
} from './mail-sorting.store';
import {
  needsPerson,
  key,
  configSchema,
  selection,
  reviewSchema,
  sortera,
  updatesSchema,
  warnFailure,
} from './sortera';

const evidence = z.looseObject({ mail: z.looseObject({ id: z.string() }) });
const previewRef = { previewId: z.uuid(), account: z.string().optional() };
const previewFields = {
  ...previewRef,
  config: configSchema,
  mails: z.array(evidence).max(200),
};
const corrections = z.array(key).max(100);
const commandSchema = z.discriminatedUnion('action', [
  z.object({ action: z.enum(['status', 'connect', 'cancel']) }),
  z.strictObject({
    action: z.literal('incoming'),
    account: z.string().min(1),
    connectionId: z.uuid().optional(),
    config: configSchema,
  }),
  z.object({
    action: z.literal('start'),
    ...previewFields,
    manual: z.record(z.string(), corrections),
    include: z.boolean(),
    future: z.boolean(),
  }),
  z.object({
    action: z.literal('decide'),
    ...previewFields,
    ask: z.boolean().optional(),
  }),
  z.object({
    action: z.literal('correct'),
    ...previewRef,
    id: z.string(),
    labels: corrections.min(1),
  }),
  z.object({
    action: z.literal('save'),
    account: z.string(),
    config: configSchema,
  }),
  z.object({ action: z.literal('confirm'), id: z.uuid() }),
  z.object({
    action: z.enum(['stop', 'undo', 'disconnect', 'reconnect']),
    account: z.string().min(1),
  }),
]);

const JOB = 'SorteraNewMail';

@Processor(MessageQueue.messagingQueue)
export class MailSortingService {
  constructor(
    private readonly store: MailSortingStore,
    private readonly google: MailSortingGoogleService,
    private readonly locks: CacheLockService,
    @InjectMessageQueue(MessageQueue.messagingQueue)
    private readonly queue: MessageQueueService,
  ) {}

  exclusive<Result>(
    owner: MailboxOwner,
    run: () => Promise<Result>,
    maxRetries?: number,
  ) {
    return this.locks.withLock(run, `sortera:${owner.userWorkspaceId}`, {
      ttl: 30000,
      maxRetries,
    });
  }

  private async status(owner: MailboxOwner, connection?: SortingConnection) {
    const plan = await this.store.recall(owner, 'plan');

    return {
      available: this.google.available,
      account: connection?.account,
      connectionId: connection?.connectionId,
      config: plan?.config ?? connection?.config,
      canLabel: connection?.scope === 'modify',
      automatic: Boolean(connection?.historyId),
      interrupted: connection?.interrupted,
      undoCount: connection ? await this.store.undoCount(owner) : 0,
      plan:
        plan?.config && plan.account === connection?.account
          ? {
              id: plan.id,
              count: plan.choices.filter((m) => m.labels.length > 0).length,
              future: plan.future,
              leaving: plan.choices.filter((mail) => mail.skipsInbox).length,
            }
          : undefined,
    };
  }

  async command(owner: MailboxOwner, body: unknown) {
    const result = commandSchema.safeParse(body);

    if (!result.success) throw new BadRequestException();
    const command = result.data;
    const connection = await this.store.load(owner);

    if (command.action === 'status') return this.status(owner, connection);
    if (command.action === 'cancel') {
      await this.store.recall(owner, 'plan', true);

      return this.status(owner, connection);
    }

    if (command.action === 'connect') {
      if (connection) throw new ConflictException();

      return this.google.authorize(owner);
    }

    if (command.action === 'incoming') {
      if (
        !connection ||
        connection.historyId ||
        connection.account !== command.account ||
        connection.connectionId !== command.connectionId
      )
        throw new ConflictException();
      return this.start(owner, connection, {
        account: connection.account,
        config: command.config,
        future: true,
        choices: [],
      });
    }

    if ('previewId' in command) {
      const preview = await this.store.recall(
        owner,
        'preview',
        command.previewId,
      );
      if (
        !preview ||
        !connection ||
        command.account !== connection.account ||
        command.account !== preview.account ||
        preview.id !== command.previewId ||
        preview.connectionId !== connection.connectionId ||
        (command.action === 'start' &&
          preview.historyId !== (connection.historyId ?? null))
      )
        throw new ConflictException();
      if (command.action === 'correct') {
        if (!preview.inbox.includes(command.id)) throw new ConflictException();
      } else {
        const { config, mails } = command;
        const ids = mails.map((m) => m.mail.id);
        if (
          new Set(ids).size !== ids.length ||
          ids.some((id) => !preview.ids?.includes(id))
        )
          throw new BadRequestException();
        const checkSent =
          command.action === 'start' &&
          command.include &&
          ids.some(
            (id) =>
              preview.inbox.includes(id) && !Array.isArray(command.manual[id]),
          );
        const review = reviewSchema.parse(
          await sortera({
            config,
            mails,
            ask: command.action === 'start' || command.ask,
            ...(checkSent
              ? {
                  client: this.google.client(connection),
                  account: connection.account,
                }
              : {}),
          }),
        );
        if (command.action === 'decide') {
          await this.store.remember(owner, 'preview', preview, preview.id);
          return review;
        }
        const { future, include, manual } = command;
        const choices = include
          ? review.mails.flatMap((mail) => {
              if (!preview.inbox.includes(mail.id)) return [];
              const labels = manual[mail.id];
              if (Array.isArray(labels))
                return [{ id: mail.id, labels, skipsInbox: false }];
              return mail.labels.length ? [selection.parse(mail)] : [];
            })
          : [];
        if (review.unasked.length) throw new BadRequestException();
        return this.start(owner, connection, {
          account: preview.account, config, choices, future,
        });
      }
    }

    if (
      !connection ||
      ('account' in command && command.account !== connection.account)
    ) {
      throw new ConflictException();
    }

    if (command.action === 'reconnect')
      return this.google.authorize(owner, connection);
    if (command.action === 'save' || command.action === 'correct') {
      const correction = command.action === 'correct';
      const config = correction ? connection.config : command.config;
      if (!connection.historyId || !config) throw new ConflictException();
      const choices = correction
        ? [{ id: command.id, labels: command.labels, skipsInbox: false }]
        : [];
      const client = this.google.client(connection);
      await gmailProfile(client, connection.account);
      await updateLabels(
        client,
        connection,
        { config, choices, correction },
        this.store,
        owner,
      );
    } else if (command.action === 'confirm') {
      const plan = await this.store.recall(owner, 'plan');

      if (
        !plan?.config ||
        plan.id !== command.id ||
        plan.account !== connection.account ||
        connection.scope !== 'modify'
      )
        throw new ConflictException();

      await this.store.recall(owner, 'plan', true);
      await this.apply(owner, connection, plan);
    } else {
      await this.stop(owner, connection);
      if (command.action === 'disconnect') {
        await this.store.disconnect(owner);

        return this.status(owner);
      }
      if (command.action === 'undo')
        await this.apply(owner, connection, 'undo');
    }

    return this.status(owner, connection);
  }

  private async start(
    owner: MailboxOwner,
    connection: SortingConnection,
    plan: Omit<SortingPlan, 'id'>,
  ) {
    const { config, choices, future } = plan;
    const enabled = new Set(config.labels.filter((l) => l.on).map((l) => l.key));
    if (
      !enabled.size ||
      (!future && !choices.length) ||
      new Set(choices.map((c) => c.id)).size !== choices.length ||
      choices.some((c) => c.labels.some((k) => !enabled.has(k)))
    )
      throw new BadRequestException();
    await this.store.forgetPreviews(owner);
    await this.store.recall(owner, 'plan', true);
    if (connection.scope !== 'modify')
      return this.google.authorize(owner, connection, plan);
    await this.apply(owner, connection, plan);
    return this.status(owner, connection);
  }

  private async stop(owner: MailboxOwner, connection: SortingConnection) {
    if (!connection.historyId) return;

    delete connection.historyId;
    await this.store.save(owner, connection);
    await this.queue.removeCron({ jobName: JOB, jobId: owner.userWorkspaceId });
  }

  private async apply(
    owner: MailboxOwner,
    connection: SortingConnection,
    action: Omit<SortingPlan, 'id'> | 'undo',
  ) {
    if (connection.scope !== 'modify') throw new ForbiddenException();
    const client = this.google.client(connection);
    const save = () => this.store.save(owner, connection);

    await this.stop(owner, connection);
    connection.interrupted = true;
    await save();
    const { historyId } = await gmailProfile(client, connection.account);

    if (action !== 'undo' && !action.choices.length) {
      connection.config = action.config;
      delete connection.labelIds;
    } else await updateLabels(client, connection, action, this.store, owner);
    if (action !== 'undo' && action.future) {
      if (!historyId) throw new ServiceUnavailableException();

      connection.historyId = historyId;
      await this.queue.addCron({
        jobName: JOB,
        jobId: owner.userWorkspaceId,
        data: owner,
        options: { repeat: { every: 300000 } },
      });
    }
    delete connection.failures;
    delete connection.interrupted;
    await save();
  }

  @Process(JOB)
  async newMail(owner: MailboxOwner) {
    const run = this.exclusive(owner, async () => {
      const connection = await this.store.load(owner);

      if (
        !connection?.historyId ||
        !connection.config ||
        connection.scope !== 'modify'
      ) {
        await this.queue.removeCron({
          jobName: JOB,
          jobId: owner.userWorkspaceId,
        });

        return;
      }

      const { config, historyId } = connection;
      const failed = async (error: unknown, pause: boolean) => {
        warnFailure('new mail', error);
        connection.failures = (connection.failures ?? 0) + 1;
        if (!pause && connection.failures < 12)
          return this.store.save(owner, connection);
        connection.interrupted = true;
        await this.stop(owner, connection);
      };
      let updates: z.infer<typeof updatesSchema>;
      let client: ReturnType<MailSortingGoogleService['client']>;

      // Nothing has been written yet, so the next run can start from the same place.
      try {
        await this.store.owner(owner.workspaceId, owner.userWorkspaceId);
        client = this.google.client(connection);
        updates = updatesSchema.parse(
          await sortera({
            client,
            account: connection.account,
            config,
            since: historyId,
          }),
        );
      } catch (error) {
        return failed(error, needsPerson(error));
      }

      // A write that failed may or may not have reached Gmail, so the person checks before more is written.
      try {
        const choices = updates.mails.filter((mail) => mail.labels.length);
        await updateLabels(
          client,
          connection,
          { config, choices, automatic: true },
          this.store,
          owner,
        );
      } catch (error) {
        return failed(error, true);
      }

      try {
        if (historyId !== updates.historyId || connection.failures)
          await this.store.save(owner, {
            ...connection,
            historyId: updates.historyId,
            failures: 0,
          });
      } catch (error) {
        return failed(error, false);
      }
    });
    await run.catch((error) => warnFailure('new mail', error));
  }
}
