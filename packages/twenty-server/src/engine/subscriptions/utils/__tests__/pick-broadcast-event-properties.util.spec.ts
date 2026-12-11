import { pickBroadcastEventProperties } from 'src/engine/subscriptions/utils/pick-broadcast-event-properties.util';

describe('pickBroadcastEventProperties', () => {
  it('leaves an ungated entity untouched', () => {
    const properties = {
      after: { id: 'view-1', name: 'My view' },
    };

    expect(
      pickBroadcastEventProperties({ entityName: 'view', properties }),
    ).toEqual(properties);
  });
});
