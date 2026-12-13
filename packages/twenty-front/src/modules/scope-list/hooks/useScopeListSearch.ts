import { useEffect, useMemo, useState } from 'react';
import { CURRENCY_CODE_LABELS } from 'twenty-shared/constants';
import { isDefined } from 'twenty-shared/utils';

import { anyFieldFilterValueComponentState } from '@/object-record/record-filter/states/anyFieldFilterValueComponentState';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { type ScopeListMatch } from '@/scope-list/types/ScopeListRow';
import { callScope } from '@/scope-list/utils/callScope';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { viewBarSearchDraftComponentState } from '@/views/states/viewBarSearchDraftComponentState';
import { type SearchMatch, type SearchRecords } from '~/generated/scope';

export const useScopeListSearch = (enabled: boolean) => {
  const { objectMetadataItem } = useRecordIndexContextOrThrow();
  const object = objectMetadataItem.nameSingular;
  const anyFieldFilterValue = useAtomComponentStateValue(
    anyFieldFilterValueComponentState,
  );
  const viewBarSearchDraft = useAtomComponentStateValue(
    viewBarSearchDraftComponentState,
  );
  const search = (viewBarSearchDraft ?? anyFieldFilterValue).trim();

  // The view bar already waits for a pause. Its draft can filter the drawn text immediately.
  const request = useMemo(() => {
    if (!enabled || isDefined(viewBarSearchDraft) || !search) return;
    const currencies = Object.entries(CURRENCY_CODE_LABELS)
      .filter(([, { label }]) =>
        label.toLowerCase().includes(search.toLowerCase()),
      )
      .map(([value, { label }]) => ({ value, label }));
    return { object, search, currencies };
  }, [object, search, viewBarSearchDraft, enabled]);

  const [answer, setAnswer] = useState<{
    request: SearchRecords;
    matches?: SearchMatch[];
  }>();

  useEffect(() => {
    if (!isDefined(request)) return;

    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(6000),
    ]);
    callScope('records.search', request, signal)
      .then(({ matches }) => {
        if (!controller.signal.aborted) setAnswer({ request, matches });
      })
      .catch(() => {
        if (!controller.signal.aborted) setAnswer({ request });
      });

    return () => controller.abort();
  }, [request]);

  const current = answer?.request === request ? answer : undefined;
  const matches = useMemo(() => {
    if (!isDefined(current?.matches)) return;
    const labels = new Map(
      objectMetadataItem.readableFields.map((field) => [
        field.name,
        field.label,
      ]),
    );
    const hits = new Map<string, ScopeListMatch>();
    for (const { id, field, snippet } of current.matches) {
      const label = labels.get(field);
      if (isDefined(label)) hits.set(id, { label, snippet });
    }
    return hits;
  }, [current, objectMetadataItem.readableFields]);

  return {
    search,
    matches,
    failed: isDefined(current) && !isDefined(current.matches),
    complete: !search || isDefined(current?.matches),
  };
};
