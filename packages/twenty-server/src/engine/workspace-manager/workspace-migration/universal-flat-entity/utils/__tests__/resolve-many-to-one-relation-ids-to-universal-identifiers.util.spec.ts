import { type AllMetadataName } from 'twenty-shared/metadata';

import { FlatEntityMapsExceptionCode } from 'src/engine/metadata-modules/flat-entity/exceptions/flat-entity-maps.exception';
import { type EntityManyToOneIdByUniversalIdentifierMaps } from 'src/engine/workspace-cache/types/entity-many-to-one-id-by-universal-identifier-maps.type';
import { type FromEntityToFlatEntityArgs } from 'src/engine/workspace-cache/types/from-entity-to-flat-entity-args.type';
import { resolveManyToOneRelationIdsToUniversalIdentifiers } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/utils/resolve-many-to-one-relation-ids-to-universal-identifiers.util';

const buildArgs = <T extends AllMetadataName>(
  args: {
    metadataName: T;
    entity: Record<string, string | null | undefined>;
  } & EntityManyToOneIdByUniversalIdentifierMaps<T>,
): { metadataName: T } & FromEntityToFlatEntityArgs<T> => ({
  ...args,
  entity: args.entity as unknown as FromEntityToFlatEntityArgs<T>['entity'],
});

describe('resolveManyToOneRelationIdsToUniversalIdentifiers', () => {
  describe('application resolution', () => {
    it('should resolve only the application universal identifier when the entity has no other many-to-one relations', () => {
      const result = resolveManyToOneRelationIdsToUniversalIdentifiers(
        buildArgs({
          metadataName: 'permissionFlag',
          entity: {
            id: 'permission-flag-id-1',
            applicationId: 'app-id-1',
          },
          applicationIdToUniversalIdentifierMap: new Map([
            ['app-id-1', 'app-ui-1'],
          ]),
        }),
      );

      expect(result).toEqual({
        applicationUniversalIdentifier: 'app-ui-1',
      });
    });

    it('should throw when the applicationId is not present in the map', () => {
      expect(() =>
        resolveManyToOneRelationIdsToUniversalIdentifiers(
          buildArgs({
            metadataName: 'permissionFlag',
            entity: {
              id: 'permission-flag-id-1',
              applicationId: 'app-id-1',
            },
            applicationIdToUniversalIdentifierMap: new Map(),
          }),
        ),
      ).toThrow(
        expect.objectContaining({
          code: FlatEntityMapsExceptionCode.ENTITY_NOT_FOUND,
        }),
      );
    });

    it('should throw when the entity has no applicationId', () => {
      expect(() =>
        resolveManyToOneRelationIdsToUniversalIdentifiers(
          buildArgs({
            metadataName: 'permissionFlag',
            entity: {
              id: 'permission-flag-id-1',
              applicationId: null,
            },
            applicationIdToUniversalIdentifierMap: new Map([
              ['app-id-1', 'app-ui-1'],
            ]),
          }),
        ),
      ).toThrow(
        expect.objectContaining({
          code: FlatEntityMapsExceptionCode.ENTITY_NOT_FOUND,
        }),
      );
    });
  });

  describe('non-nullable relations', () => {});

  describe('nullable relations', () => {});
});
