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
  skipped,
  configSchema,
  selection,
  reviewSchema,
  sortera,
  updatesSchema,
} from './sortera';

const commandSchema = z.discriminatedUnion('action', [
  z.object({ action: z.enum(['status', 'connect', 'cancel']) }),
  z.object({
    action: z.literal('start'),
    previewId: z.uuid(),
    config: configSchema,
    choices: z.array(selection).max(200),
    future: z.boolean(),
  }),
  z.object({
    action: z.literal('decide'),
    previewId: z.uuid(),
    config: configSchema,
    mails: z.array(z.looseObject({})).max(200),
    ask: z.boolean().optional(),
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

  exclusive<Result>(owner: MailboxOwner, run: () => Promise<Result>) {
    return this.locks.withLock(run, `sortera:${owner.userWorkspaceId}`, {
      ttl: 30000,
    });
  }

  private async status(owner: MailboxOwner, connection?: SortingConnection) {
    const plan = await this.store.recall(owner, 'plan');

    return {
      available: this.google.available,
      account: connection?.account,
      canLabel: connection?.scope === 'modify',
      automatic: Boolean(connection?.historyId),

      interrupted: connection?.interrupted,
      undoCount: connection ? await this.store.undoCount(owner) : 0,
      plan:
        plan?.config && plan.account === connection?.account
          ? {
              id: plan.id,
              count: plan.choices.length,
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

    if (command.action === 'start' || command.action === 'decide') {
      const preview = await this.store.recall(owner, 'preview');
      if (
        !preview ||
        preview.id !== command.previewId ||
        (connection && connection.account !== preview.account)
      )
        throw new ConflictException();
      const { config } = command;
      if (command.action === 'decide') {
        const review = reviewSchema.parse(
          await sortera({ config, mails: command.mails, ask: command.ask }),
        );
        await this.store.remember(
          owner,
          'preview',
          { ...preview, skips: skipped(review) },
          preview.id,
        );
        return review;
      }
      const { choices, future } = command;
      const keys = config.labels
        .filter((item) => item.on)
        .map((item) => item.key);
      if (
        !keys.length ||
        (!future && !choices.length) ||
        new Set(choices.map((choice) => choice.id)).size !== choices.length ||
        choices.some(
          ({ id, labels, skipsInbox }) =>
            !preview.inbox.includes(id) ||
            !labels.length ||
            labels.some((key) => !keys.includes(key)) ||
            (skipsInbox &&
              !preview.skips.some(
                (mail) =>
                  mail.id === id &&
                  JSON.stringify(mail.labels) === JSON.stringify(labels),
              )),
        )
      )
        throw new BadRequestException();
      const plan = { account: preview.account, config, choices, future };
      await this.store.recall(owner, 'preview', true);
      await this.store.recall(owner, 'plan', true);
      if (connection?.scope !== 'modify')
        return this.google.authorize(owner, connection, plan);
      await this.apply(owner, connection, plan);
      return this.status(owner, connection);
    }

    if (
      !connection ||
      ('account' in command && command.account !== connection.account)
    ) {
      throw new ConflictException();
    }

    if (command.action === 'reconnect')
      return this.google.authorize(owner, connection);
    if (command.action === 'save') {
      if (!connection.historyId) throw new ConflictException();
      const client = this.google.client(connection);
      await gmailProfile(client, connection.account);
      await updateLabels(
        client,
        connection,
        { config: command.config, choices: [] },
        this.store,
        owner,
      );
      connection.config = command.config;
      await this.store.save(owner, connection);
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

    await updateLabels(client, connection, action, this.store, owner);
    if (action !== 'undo') connection.config = action.config;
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
    delete connection.interrupted;
    await save();
  }

  @Process(JOB)
  async newMail(owner: MailboxOwner) {
    await this.exclusive(owner, async () => {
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

      try {
        await this.store.owner(owner.workspaceId, owner.userWorkspaceId);
        const client = this.google.client(connection);
        const updates = updatesSchema.parse(
          await sortera({
            client,
            account: connection.account,
            config,
            since: historyId,
          }),
        );
        const choices = updates.mails.filter((mail) => mail.labels.length);
        await updateLabels(
          client,
          connection,
          { config, choices },
          this.store,
          owner,
        );
        connection.historyId = updates.historyId;
        if (historyId !== updates.historyId)
          await this.store.save(owner, connection);
      } catch {
        connection.interrupted = true;
        await this.stop(owner, connection);
      }
    });
  }
}
