import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { FileEntity } from 'src/engine/core-modules/file/entities/file.entity';
import { FileModule } from 'src/engine/core-modules/file/file.module';
import { FileEmailAttachmentModule } from 'src/engine/core-modules/file/file-email-attachment/file-email-attachment.module';
import { ConnectedAccountMetadataModule } from 'src/engine/metadata-modules/connected-account/connected-account-metadata.module';
import { ConnectedAccountEntity } from 'src/engine/metadata-modules/connected-account/entities/connected-account.entity';
import { PermissionsModule } from 'src/engine/metadata-modules/permissions/permissions.module';
import { RecordPermissionsModule } from 'src/engine/metadata-modules/record-permissions/record-permissions.module';
import { provideWorkspaceScopedRepository } from 'src/engine/twenty-orm/workspace-scoped-repository/provide-workspace-scoped-repository';
import { EmailComposerService } from 'src/modules/messaging/message-outbound-manager/email-composer/email-composer.service';
import { SendEmailResolver } from 'src/modules/messaging/message-outbound-manager/resolvers/send-email.resolver';
import { MessagingSendManagerModule } from 'src/modules/messaging/message-outbound-manager/messaging-send-manager.module';
import { SentMessageRecordLinkService } from 'src/modules/messaging/message-outbound-manager/services/sent-message-record-link.service';

@Module({
  imports: [
    FileEmailAttachmentModule,
    FileModule,
    TypeOrmModule.forFeature([FileEntity, ConnectedAccountEntity]),
    MessagingSendManagerModule,
    ConnectedAccountMetadataModule,
    PermissionsModule,
    RecordPermissionsModule,
  ],
  providers: [
    SendEmailResolver,
    SentMessageRecordLinkService,
    EmailComposerService,
    provideWorkspaceScopedRepository(FileEntity),
  ],
})
export class SendEmailModule {}
