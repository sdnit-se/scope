import { RecordPermissionsModule } from 'src/engine/metadata-modules/record-permissions/record-permissions.module';
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { FilesFieldModule } from 'src/engine/core-modules/file/files-field/files-field.module';

import { ApplicationConnectionsModule } from 'src/engine/core-modules/application/connection-provider/connections/application-connections.module';
import { ApplicationJobModule } from 'src/engine/core-modules/application/application-job/application-job.module';
import { ApplicationKeyValueModule } from 'src/engine/core-modules/application/application-key-value/application-key-value.module';
import { ApplicationPreferencesModule } from 'src/engine/core-modules/application/application-preferences/application-preferences.module';
import { CalendarChannelMetadataModule } from 'src/engine/metadata-modules/calendar-channel/calendar-channel-metadata.module';
import { ConnectedAccountMetadataModule } from 'src/engine/metadata-modules/connected-account/connected-account-metadata.module';
import { CommandMenuItemModule } from 'src/engine/metadata-modules/command-menu-item/command-menu-item.module';
import { FieldMetadataModule } from 'src/engine/metadata-modules/field-metadata/field-metadata.module';
import { FlatEntityMapsGraphqlApiExceptionFilter } from 'src/engine/metadata-modules/flat-entity/filters/flat-entity-maps-graphql-api-exception.filter';
import { PermissionsGraphqlApiExceptionFilter } from 'src/engine/metadata-modules/permissions/utils/permissions-graphql-api-exception.filter';
import { FrontComponentModule } from 'src/engine/metadata-modules/front-component/front-component.module';
import { LogicFunctionLayerModule } from 'src/engine/metadata-modules/logic-function-layer/logic-function-layer.module';
import { LogicFunctionModule } from 'src/engine/metadata-modules/logic-function/logic-function.module';
import { MessageChannelMetadataModule } from 'src/engine/metadata-modules/message-channel/message-channel-metadata.module';
import { MessageFolderMetadataModule } from 'src/engine/metadata-modules/message-folder/message-folder-metadata.module';
import { MetadataTranslationModule } from 'src/engine/metadata-modules/metadata-translation/metadata-translation.module';
import { NavigationMenuItemModule } from 'src/engine/metadata-modules/navigation-menu-item/navigation-menu-item.module';
import { SettingsMenuItemModule } from 'src/engine/metadata-modules/settings-menu-item/settings-menu-item.module';
import { TimelineActivityTypeModule } from 'src/engine/metadata-modules/timeline-activity-type/timeline-activity-type.module';
import { ObjectMetadataModule } from 'src/engine/metadata-modules/object-metadata/object-metadata.module';
import { PermissionFlagModule } from 'src/engine/metadata-modules/permission-flag/permission-flag.module';
import { PermissionsModule } from 'src/engine/metadata-modules/permissions/permissions.module';
import { MinimalMetadataModule } from 'src/engine/metadata-modules/minimal-metadata/minimal-metadata.module';
import { ServerRouteTriggerModule } from 'src/engine/core-modules/server-route-trigger/server-route-trigger.module';
import { RoleModule } from 'src/engine/metadata-modules/role/role.module';
import { RouteTriggerModule } from 'src/engine/metadata-modules/route-trigger/route-trigger.module';
import { SearchFieldMetadataModule } from 'src/engine/metadata-modules/search-field-metadata/search-field-metadata.module';
import { ViewModule } from 'src/engine/metadata-modules/view/view.module';
import { WebhookModule } from 'src/engine/metadata-modules/webhook/webhook.module';
import { WorkspaceMetadataVersionModule } from 'src/engine/metadata-modules/workspace-metadata-version/workspace-metadata-version.module';

@Module({
  imports: [
    RecordPermissionsModule,
    FieldMetadataModule,
    FilesFieldModule,
    FrontComponentModule,
    ObjectMetadataModule,
    SearchFieldMetadataModule,
    LogicFunctionModule,
    LogicFunctionLayerModule,
    CommandMenuItemModule,
    MetadataTranslationModule,
    NavigationMenuItemModule,
    SettingsMenuItemModule,
    TimelineActivityTypeModule,
    ApplicationConnectionsModule,
    ApplicationJobModule,
    ApplicationKeyValueModule,
    ApplicationPreferencesModule,
    MinimalMetadataModule,
    ViewModule,
    WorkspaceMetadataVersionModule,
    RoleModule,
    PermissionsModule,
    PermissionFlagModule,
    RouteTriggerModule,
    ServerRouteTriggerModule,
    WebhookModule,
    ConnectedAccountMetadataModule,
    MessageChannelMetadataModule,
    CalendarChannelMetadataModule,
    MessageFolderMetadataModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: FlatEntityMapsGraphqlApiExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: PermissionsGraphqlApiExceptionFilter,
    },
  ],
  exports: [ViewModule],
})
export class MetadataEngineModule {}
