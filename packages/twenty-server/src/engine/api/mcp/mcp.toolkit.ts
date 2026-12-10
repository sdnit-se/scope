import { Context, Effect, Layer, Schema } from 'effect';
import { McpProtocol, McpServer, Tool, Toolkit } from 'effect/ai';
import { HttpRouter, HttpServer } from 'effect/http';
import { parse } from 'graphql';
import { QUERY_MAX_RECORDS } from 'twenty-shared/constants';
import {
  compositeTypeDefinitions,
  type ObjectRecord,
  RelationType,
} from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import {
  type ObjectRecordFilter,
  type ObjectRecordOrderBy,
} from 'src/engine/api/graphql/workspace-query-builder/interfaces/object-record.interface';

import { type CommonCreateManyQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-create-many-query-runner/common-create-many-query-runner.service';
import { type CommonDeleteManyQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-delete-many-query-runner.service';
import { type CommonDeleteOneQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-delete-one-query-runner.service';
import { type CommonDestroyManyQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-destroy-many-query-runner.service';
import { type CommonDestroyOneQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-destroy-one-query-runner.service';
import { type CommonFindManyQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-find-many-query-runner.service';
import { type CommonRestoreManyQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-restore-many-query-runner.service';
import { isRecordFilterEmpty } from 'src/engine/api/common/common-query-runners/utils/is-record-filter-empty.util';
import { type CommonUpdateManyQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-update-many-query-runner.service';
import { type CommonUpdateOneQueryRunnerService } from 'src/engine/api/common/common-query-runners/common-update-one-query-runner.service';
import { CommonSelectFieldsBuilder } from 'src/engine/api/common/common-select-fields/common-select-fields-builder';
import { DEFAULT_ID_ORDER_BY_TIEBREAKER } from 'src/engine/api/common/constants/default-id-order-by-tiebreaker.constant';
import { withWorkspaceAuthContext } from 'src/engine/core-modules/auth/storage/workspace-auth-context.storage';
import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';
import {
  type CommonApiContext,
  type CommonApiContextBuilderService,
} from 'src/engine/core-modules/record-crud/services/common-api-context-builder.service';
import { type SearchService } from 'src/engine/core-modules/search/services/search.service';
import { type WorkspaceManyOrAllFlatEntityMapsCacheService } from 'src/engine/metadata-modules/flat-entity/services/workspace-many-or-all-flat-entity-maps-cache.service';
import { computeMorphOrRelationFieldJoinColumnName } from 'src/engine/metadata-modules/field-metadata/utils/compute-morph-or-relation-field-join-column-name.util';
import { findFlatEntityByIdInFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-id-in-flat-entity-maps.util';
import { isMorphOrRelationFlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/utils/is-morph-or-relation-flat-field-metadata.util';
import { resolveEffectiveFlatEntityProperty } from 'src/engine/metadata-modules/overrides/utils/resolve-effective-flat-entity-property.util';

export type McpServices = {
  context: CommonApiContextBuilderService;
  find: CommonFindManyQueryRunnerService;
  create: CommonCreateManyQueryRunnerService;
  many: {
    update: CommonUpdateManyQueryRunnerService;
    remove: CommonDeleteManyQueryRunnerService;
    destroy: CommonDestroyManyQueryRunnerService;
    restore: CommonRestoreManyQueryRunnerService;
  };
  one: {
    update: CommonUpdateOneQueryRunnerService;
    remove: CommonDeleteOneQueryRunnerService;
    destroy: CommonDestroyOneQueryRunnerService;
  };
  search: SearchService;
  maps: WorkspaceManyOrAllFlatEntityMapsCacheService;
};

export type McpCaller = {
  authContext: WorkspaceAuthContext;
  metadata: (operation: typeof graphql.Type) => Promise<unknown>;
};

class Caller extends Context.Service<Caller, McpCaller>()('Caller') {}

export const MCP_PROTOCOL_VERSIONS = [
  McpProtocol.v2026_07_28,
  McpProtocol.v2025_11_25,
  McpProtocol.v2025_06_18,
  McpProtocol.v2025_03_26,
] as const;

const optional = Schema.optionalKey;
const Row = Schema.Record(Schema.String, Schema.Unknown);
const Rows = Schema.Struct({ records: Schema.Array(Row) });
const object = Schema.String.annotate({
  description:
    'Singular object name from `schema`, e.g. person, company, opportunity, note, noteTarget',
});
const filter = Row.annotate({
  description:
    'Per field: { city: { in: ["Oslo"] }, name: { firstName: { ilike: "%ann%" } }, createdAt: { gte: "2026-01-01" } }. Operators eq, neq, in, gt, gte, lt, lte, like, ilike, startsWith, is: "NULL" | "NOT_NULL"; combine with and, or, not. { id: { eq } } is one record; { deletedAt: { is: "NOT_NULL" } } reads deleted ones.',
});
const target = {
  id: optional(
    Schema.String.annotate({
      description: 'One record; give filter instead for many',
    }),
  ),
  filter: optional(filter),
};
const graphql = Schema.Struct({
  query: Schema.String,
  variables: Schema.optionalKey(Row),
});

const Field = Schema.Struct({
  name: Schema.String,
  type: Schema.String,
  label: Schema.String,
  nullable: Schema.Boolean,
  description: optional(Schema.String),
  subfields: optional(Schema.Array(Schema.String)),
  options: optional(
    Schema.Array(Schema.Struct({ value: Schema.String, label: Schema.String })),
  ),
  relation: optional(
    Schema.Struct({
      type: Schema.String,
      object: Schema.String,
      joinColumn: optional(Schema.String),
    }),
  ),
});

const tool = <
  const Name extends string,
  Parameters extends Schema.Struct.Fields,
  Success extends Schema.Top,
>(
  name: Name,
  [readOnly, destructive, idempotent]: [boolean, boolean, boolean],
  description: string,
  parameters: Parameters,
  success: Success,
) =>
  Tool.make(name, {
    description,
    parameters: Schema.Struct(parameters),
    success,
    failure: Schema.String,
    failureMode: 'return',
    dependencies: [Caller],
  })
    .annotate(Tool.Readonly, readOnly)
    .annotate(Tool.Destructive, destructive)
    .annotate(Tool.Idempotent, idempotent)
    .annotate(Tool.OpenWorld, false);

const READ: [boolean, boolean, boolean] = [true, false, true];

const Mcp = Toolkit.make(
  tool(
    'schema',
    READ,
    'List objects, or name some in `objects` to get their fields: type, select options, composite subfields and relations. Write a many-to-one relation through its joinColumn.',
    { objects: optional(Schema.Array(Schema.String)) },
    Schema.Struct({
      objects: Schema.Array(
        Schema.Struct({
          name: Schema.String,
          namePlural: Schema.String,
          label: Schema.String,
          system: Schema.Boolean,
          description: optional(Schema.String),
          fields: optional(Schema.Array(Field)),
        }),
      ),
    }),
  ),
  tool(
    'find',
    READ,
    'Find records of one object. Pass `next` back as `after` for the next page.',
    {
      object,
      filter: optional(filter),
      orderBy: optional(
        Schema.Array(Row).annotate({
          description:
            '[{ createdAt: "DescNullsLast" }]; AscNullsFirst, AscNullsLast, DescNullsFirst or DescNullsLast',
        }),
      ),
      fields: optional(
        Schema.Array(Schema.String).annotate({
          description:
            'Fields to return, relations such as company included; all readable fields without relations by default',
        }),
      ),
      limit: optional(Schema.Finite.annotate({ description: '1 to 200' })),
      after: optional(Schema.String),
    },
    Schema.Struct({
      records: Schema.Array(Row),
      totalCount: Schema.Finite,
      next: Schema.NullOr(Schema.String),
    }),
  ),
  tool(
    'search',
    READ,
    'Search records of every object by name, e-mail, phone or domain.',
    {
      query: Schema.String,
      objects: optional(Schema.Array(Schema.String)),
      limit: optional(Schema.Finite.annotate({ description: '1 to 100' })),
    },
    Schema.Struct({
      records: Schema.Array(
        Schema.Struct({
          object: Schema.String,
          id: Schema.String,
          label: Schema.String,
        }),
      ),
    }),
  ),
  tool(
    'create',
    [false, false, false],
    'Create records of one object. They get the same history and timeline as any other write.',
    { object, records: Schema.Array(Row) },
    Rows,
  ),
  tool(
    'update',
    [false, true, false],
    'Set `data` on the record `id`, or on every record matching `filter`.',
    { object, ...target, data: Row },
    Rows,
  ),
  tool(
    'delete',
    [false, true, true],
    'Move the record `id`, or every record matching `filter`, to the trash; `permanent` erases for good.',
    { object, ...target, permanent: optional(Schema.Boolean) },
    Rows,
  ),
  tool(
    'restore',
    [false, false, false],
    'Bring the record `id`, or every record matching `filter`, back from the trash. Live records are left alone.',
    { object, ...target },
    Rows,
  ),
  tool(
    'metadata',
    READ,
    'Read settings with a GraphQL query on the metadata API: objects, fields, views, roles, menus, webhooks. Introspect with __type(name: "…").',
    graphql.fields,
    Schema.Struct({ data: Row }),
  ),
  tool(
    'configure',
    [false, true, false],
    'Change settings with a GraphQL mutation on the metadata API: createOneField, updateOneField (select options), createView, createViewField, updateRole and so on.',
    graphql.fields,
    Schema.Struct({ data: Row }),
  ),
);

const GraphqlResponse = Schema.Struct({
  data: optional(Schema.NullOr(Row)),
  errors: optional(Schema.Array(Row)),
});

const run = <A>(work: (caller: McpCaller) => Promise<A>) =>
  Effect.gen(function* () {
    const caller = yield* Caller;

    return yield* Effect.tryPromise({
      try: async (): Promise<A> =>
        JSON.parse(
          JSON.stringify(
            await withWorkspaceAuthContext(caller.authContext, () =>
              work(caller),
            ),
          ),
        ),
      catch: (error) =>
        error instanceof Error ? error.message : String(error),
    });
  });

const asFilter = (value: Record<string, unknown> = {}) =>
  value as ObjectRecordFilter;

const clamp = (value: number, max: number) =>
  Math.min(max, Math.max(1, Math.trunc(value)));

const handlers = (services: McpServices) => {
  const write = (
    object: string,
    work: (
      context: CommonApiContext['queryRunnerContext'],
      selectedFields: CommonApiContext['selectedFields'],
    ) => Promise<ObjectRecord | ObjectRecord[]>,
  ) =>
    run(async ({ authContext }) => {
      const { queryRunnerContext, selectedFields } =
        await services.context.build({ authContext, objectName: object });

      return {
        records: [await work(queryRunnerContext, selectedFields)].flat(),
      };
    });

  return Mcp.toLayer({
    schema: ({ objects }) =>
      run(async ({ authContext }) => {
        const { flatObjectMetadataMaps, flatFieldMetadataMaps } =
          await services.maps.getOrRecomputeManyOrAllFlatEntityMaps({
            workspaceId: authContext.workspace.id,
            flatMapsKeys: ['flatObjectMetadataMaps', 'flatFieldMetadataMaps'],
          });
        const all = Object.values(flatObjectMetadataMaps.byUniversalIdentifier)
          .filter(isDefined)
          .filter((flatObject) =>
            resolveEffectiveFlatEntityProperty({
              metadataName: 'objectMetadata',
              flatEntity: flatObject,
              property: 'isActive',
            }),
          )
          .sort((a, b) => a.nameSingular.localeCompare(b.nameSingular));
        const nameById = new Map(
          all.map((flatObject) => [flatObject.id, flatObject.nameSingular]),
        );
        const fieldsOf = (fieldIds: string[]) =>
          fieldIds
            .map((flatEntityId) =>
              findFlatEntityByIdInFlatEntityMaps({
                flatEntityId,
                flatEntityMaps: flatFieldMetadataMaps,
              }),
            )
            .filter(isDefined)
            .filter((field) =>
              resolveEffectiveFlatEntityProperty({
                metadataName: 'fieldMetadata',
                flatEntity: field,
                property: 'isActive',
              }),
            )
            .map((field) => {
              const subfields = compositeTypeDefinitions
                .get(field.type)
                ?.properties.map(({ name }) => name);
              const relation = isMorphOrRelationFlatFieldMetadata(field)
                ? field.settings.relationType
                : undefined;

              return {
                name: field.name,
                type: field.type,
                label: field.label,
                nullable: field.isNullable !== false,
                ...(field.description
                  ? { description: field.description }
                  : {}),
                ...(isDefined(subfields) ? { subfields } : {}),
                ...(Array.isArray(field.options)
                  ? {
                      options: field.options.map(
                        ({
                          value,
                          label,
                        }: {
                          value: string;
                          label: string;
                        }) => ({ value, label }),
                      ),
                    }
                  : {}),
                ...(isDefined(relation) &&
                isDefined(field.relationTargetObjectMetadataId)
                  ? {
                      relation: {
                        type: relation,
                        object:
                          nameById.get(field.relationTargetObjectMetadataId) ??
                          '',
                        ...(relation === RelationType.MANY_TO_ONE
                          ? {
                              joinColumn:
                                computeMorphOrRelationFieldJoinColumnName({
                                  name: field.name,
                                }),
                            }
                          : {}),
                      },
                    }
                  : {}),
              };
            });

        return {
          objects: all
            .filter(
              (flatObject) =>
                !isDefined(objects) ||
                objects.includes(flatObject.nameSingular),
            )
            .map((flatObject) => ({
              name: flatObject.nameSingular,
              namePlural: flatObject.namePlural,
              label: flatObject.labelSingular,
              system: flatObject.isSystem,
              ...(flatObject.description
                ? { description: flatObject.description }
                : {}),
              ...(isDefined(objects)
                ? { fields: fieldsOf(flatObject.fieldIds) }
                : {}),
            })),
        };
      }),
    find: ({ object, filter, orderBy, fields, limit, after }) =>
      run(async ({ authContext }) => {
        const { queryRunnerContext, selectedFields, objectsPermissions } =
          await services.context.build({ authContext, objectName: object });
        const { results } = await services.find.execute(
          {
            filter: isDefined(filter) ? asFilter(filter) : undefined,
            orderBy: [
              ...((orderBy ?? []) as ObjectRecordOrderBy),
              DEFAULT_ID_ORDER_BY_TIEBREAKER,
            ],
            first: clamp(limit ?? QUERY_MAX_RECORDS, QUERY_MAX_RECORDS),
            after,
            selectedFields: {
              ...(isDefined(fields)
                ? new CommonSelectFieldsBuilder().buildFromDepth({
                    ...queryRunnerContext,
                    objectsPermissions,
                    depth: 1,
                    requestedFields: new Set(fields),
                    onlyUseLabelIdentifierFieldsInRelations: true,
                  }).selectedFields
                : selectedFields),
              totalCount: true,
            },
          },
          queryRunnerContext,
        );

        return {
          records: results.records,
          totalCount: Number(results.totalCount ?? results.records.length),
          next: results.pageInfo.hasNextPage
            ? results.pageInfo.endCursor
            : null,
        };
      }),
    search: ({ query, objects, limit: wanted = 20 }) =>
      run(async ({ authContext }) => {
        const limit = clamp(wanted, 100);
        const { flatObjectMetadataMaps, flatFieldMetadataMaps } =
          await services.maps.getOrRecomputeManyOrAllFlatEntityMaps({
            workspaceId: authContext.workspace.id,
            flatMapsKeys: ['flatObjectMetadataMaps', 'flatFieldMetadataMaps'],
          });
        const found =
          await services.search.getAllRecordsWithObjectMetadataItems({
            flatObjectMetadatas: Object.values(
              flatObjectMetadataMaps.byUniversalIdentifier,
            ).filter(isDefined),
            flatFieldMetadataMaps,
            searchInput: query,
            limit,
            includedObjectNameSingulars: objects ? [...objects] : undefined,
          });
        const ranked = found.flatMap(({ objectMetadataItem, records }) =>
          records.map((record: ObjectRecord) => ({
            object: objectMetadataItem.nameSingular,
            id: String(record.id),
            label: services.search
              .getLabelIdentifierValue(
                record,
                objectMetadataItem,
                flatFieldMetadataMaps,
              )
              .trim(),
            rank: [Number(record.tsRankCD), Number(record.tsRank)],
          })),
        );

        return {
          records: ranked
            .sort((a, b) => b.rank[0] - a.rank[0] || b.rank[1] - a.rank[1])
            .slice(0, limit)
            .map(({ rank: _rank, ...record }) => record),
        };
      }),
    create: ({ object, records }) =>
      write(
        object,
        async (context, selectedFields) =>
          (
            await services.create.execute(
              { data: [...records], selectedFields },
              context,
            )
          ).results,
      ),
    update: ({ object, id, filter, data }) =>
      write(object, async (context, selectedFields) =>
        isDefined(id)
          ? (
              await services.one.update.execute(
                { id, data, selectedFields },
                context,
              )
            ).results
          : (
              await services.many.update.execute(
                { filter: asFilter(filter), data, selectedFields },
                context,
              )
            ).results,
      ),
    delete: ({ object, id, filter, permanent }) =>
      write(object, async (context) => {
        const selectedFields = { id: true };

        if (isDefined(id)) {
          return (
            await (
              permanent ? services.one.destroy : services.one.remove
            ).execute({ id, selectedFields }, context)
          ).results;
        }

        return (
          await (
            permanent ? services.many.destroy : services.many.remove
          ).execute({ filter: asFilter(filter), selectedFields }, context)
        ).results;
      }),
    restore: ({ object, id, filter }) =>
      write(object, async (context) => {
        const target = isDefined(id) ? { id: { eq: id } } : filter;

        if (!isDefined(target) || isRecordFilterEmpty(target)) {
          throw new Error('restore needs an id or a filter');
        }

        return (
          await services.many.restore.execute(
            {
              filter: asFilter({
                and: [target, { deletedAt: { is: 'NOT_NULL' } }],
              }),
              selectedFields: { id: true },
            },
            context,
          )
        ).results;
      }),
    metadata: (request) => metadataApi(request, 'query'),
    configure: (request) => metadataApi(request),
  });
};

const metadataApi = (operation: typeof graphql.Type, only?: 'query') =>
  run(async ({ metadata }) => {
    if (
      isDefined(only) &&
      parse(operation.query).definitions.some(
        (definition) =>
          definition.kind === 'OperationDefinition' &&
          definition.operation !== only,
      )
    ) {
      throw new Error('metadata only reads; change settings with configure');
    }
    const { data, errors } = Schema.decodeUnknownSync(GraphqlResponse)(
      await metadata(operation),
    );

    if (isDefined(errors) && errors.length > 0) {
      throw new Error(JSON.stringify(errors));
    }

    return { data: data ?? {} };
  });

const INSTRUCTIONS =
  'Scope CRM. Call `schema` first to learn objects and fields. Records of every object: find, search, create, update, delete, restore. Link a note or task to a record with a noteTarget or taskTarget row, e.g. { noteId, targetPersonId }. Settings such as fields, select options, views, roles and menus: metadata (GraphQL queries) and configure (GraphQL mutations) on the metadata API.';

export const makeMcpHandler = (services: McpServices) => {
  const { handler } = HttpRouter.toWebHandler(
    McpServer.layerHttp({
      name: 'scope',
      version: '1.0.0',
      instructions: INSTRUCTIONS,
      path: '/mcp',
      protocols: MCP_PROTOCOL_VERSIONS,
      allowSubscriptions: false,
      cacheHints: {
        discover: { ttl: '1 hour', cacheScope: 'private' },
        tools: { ttl: '1 hour', cacheScope: 'private' },
      },
      registrations: McpServer.toolkit(Mcp).pipe(
        Layer.provide(handlers(services)),
      ),
    }).pipe(Layer.provide(HttpServer.layerServices)),
    { disableLogger: true },
  );

  return (request: Request, caller: McpCaller) =>
    handler(request, Context.make(Caller, caller));
};
