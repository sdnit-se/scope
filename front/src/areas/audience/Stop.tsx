import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { useAtomValue } from 'jotai';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { type Id, scope, useAnswer } from 'scope';

import { targetState } from '@/lists/many/target';
import { fieldOf, useKind } from '@/records/kinds';
import { whyNot, whyStopped } from '~/areas/audience/why';
import { MailPanel, useOneAtATime } from '~/areas/mail/MailPanel';
import { moment } from '~/areas/mailbox/mail';
import { useUnsent } from '~/areas/unsent';

/** As many as somebody can have an eye on at once. */
const MOST = 100;

const standing = async (
  ids: Id[],
  company: Id | undefined,
  employer: boolean,
  shared: boolean,
  addressVisible: boolean,
) => {
  if (company) {
    const { rows, rests } = await scope.find('company', {
      fields: [
        'name',
        'blocked_at',
        'blocked_why',
        ...(employer ? (['blocked_at_company'] as const) : []),
      ],
      where: { field: 'id', is: company },
    });
    return {
      people: rows.map((row) => ({ ...row, blocked_for_address: null })),
      other: undefined,
      rests,
    };
  }

  const people = await scope.find('person', {
    fields: [
      'name',
      'blocked_at',
      'blocked_why',
      ...(employer ? (['blocked_at_company'] as const) : []),
      ...(shared ? (['blocked_for_address'] as const) : []),
      ...(addressVisible ? (['address'] as const) : []),
    ],
    where: { field: 'id', is: ids },
    limit: MOST,
  });
  const address = ids.length === 1 && people.rows[0]?.address?.id;
  const others = address
    ? await scope.find('address', {
        fields: ['newsletters', 'stopped_at', 'stopped_why'],
        where: { field: 'id', is: address },
      })
    : undefined;

  return {
    people: people.rows,
    other: others?.rows[0],
    rests: [...people.rests, 'address', 'consent', 'company'],
  };
};

/** A block on a company covers its subsidiaries. A block on a person follows their addresses. */
export default function Stop() {
  const { t } = useLingui();
  const target = useAtomValue(targetState);
  const { id, company } = useParams();
  const kind = useKind(company ? 'company' : 'person');
  const knowsCompany = !!fieldOf(kind, 'blocked_at_company');
  const knowsShared = !!fieldOf(kind, 'blocked_for_address');
  const addresses = useKind('address');
  const knowsAddress = !!fieldOf(kind, 'address') && !!addresses;
  const oneId = company ?? id;
  const ids = oneId
    ? [oneId]
    : target?.kind === 'person'
      ? (target.ids ?? [])
      : [];
  const tooMany = ids.length > MOST;
  const { answer, sorry: unread } = useAnswer(
    () =>
      ids.length === 0 || tooMany
        ? Promise.resolve({ people: [], other: undefined, rests: ['person'] })
        : standing(ids, company, knowsCompany, knowsShared, knowsAddress),
    [company, knowsCompany, knowsShared, knowsAddress, ...ids].join(' '),
  );
  const { busy, sorry, run } = useOneAtATime();
  const [why, setWhy] = useUnsent(`mailings to ${ids.join(' ')}`);
  const [done, setDone] = useState('');

  if (ids.length === 0 || tooMany)
    return (
      <MailPanel aria-label={t`Automatic mailings`}>
        <h2>{t`Automatic mailings`}</h2>
        <p className="notice">
          {tooMany
            ? t`Pick ${MOST} people at most.`
            : t`Pick one or several people.`}
        </p>
      </MailPanel>
    );

  const people = answer?.people ?? [];
  const stopped = people.filter(({ blocked_at }) => blocked_at !== null);
  const lets = people.length > 0 && stopped.length === people.length;
  const rest = people.filter(
    ({ blocked_at }) => (blocked_at !== null) === lets,
  );
  const one = people.length === 1 ? people[0] : undefined;
  const missing = ids.length - people.length;
  const at = one?.blocked_at_company;
  const employer = typeof at === 'string' ? at : at?.name;
  const shared = one?.blocked_for_address;
  const address = answer?.other;
  const stoppedElsewhere =
    employer ||
    shared ||
    (address && (address.stopped_at || address.newsletters !== 'yes'));

  const save = () =>
    run(async () => {
      setDone('');
      const now = new Date().toISOString();
      const reason = why.trim();

      await scope.change(
        rest.map(({ id, blocked_at, blocked_why }) => ({
          kind: company ? 'company' : 'person',
          id,
          from: { blocked_at, blocked_why },
          set: lets
            ? { blocked_at: null, blocked_why: t`Let in again: ${reason}` }
            : { blocked_at: now, blocked_why: reason || null },
        })),
      );
      setWhy('');
      setDone(
        lets
          ? t`The block was lifted.`
          : plural(rest.length, {
              one: 'They get no more mailings.',
              other: '# people get no more mailings.',
            }),
      );
    });

  return (
    <MailPanel aria-label={t`Automatic mailings`}>
      <h2>{t`Automatic mailings`}</h2>
      {(unread ?? sorry) && <p role="alert">{unread ?? sorry}</p>}
      {one ? (
        <p>
          <strong>{one.name || t`No name`}</strong>:{' '}
          {one.blocked_at
            ? t`no automatic mailings since ${moment(one.blocked_at)}`
            : stoppedElsewhere ||
                company ||
                !knowsCompany ||
                !knowsShared ||
                !knowsAddress
              ? t`no block of their own`
              : t`automatic mailings are allowed`}
          {one.blocked_why ? ` (${one.blocked_why})` : ''}
        </p>
      ) : (
        <p>{t`${people.length} people are picked, and ${stopped.length} of them are stopped already.`}</p>
      )}
      {answer && missing > 0 && (
        <p role="alert">{t`${missing} of those you picked cannot be read by you, and are left as they are.`}</p>
      )}
      <p className="muted">
        {company
          ? t`This stops mailings to everyone at this company and its subsidiaries. Personal mail still goes.`
          : t`Then they get no newsletters and nothing else that goes to many. Personal mail still goes, with a warning.`}
      </p>
      {stoppedElsewhere && (
        <>
          <h3>{t`What else stands in the way`}</h3>
          <ul>
            {employer && <li>{whyNot('company', employer)}</li>}
            {shared && <li>{whyNot('company', null, shared.name)}</li>}
            {address?.stopped_at && (
              <li>{t`Nothing is sent to the address: ${whyStopped(address.stopped_why)}`}</li>
            )}
            {address && address.newsletters !== 'yes' && (
              <li>{t`Has not said yes to newsletters`}</li>
            )}
          </ul>
        </>
      )}
      <label className="field">
        {lets ? t`Why lift the block? (needed)` : t`Reason (if you like)`}
        <textarea
          rows={2}
          maxLength={500}
          value={why}
          onChange={({ target: { value } }) => setWhy(value)}
        />
      </label>
      <div className="actions">
        <button
          type="button"
          className="primary"
          disabled={busy || people.length === 0 || (lets && !why.trim())}
          onClick={() => void save()}
        >
          {lets
            ? t`Allow again`
            : rest.length > 1
              ? t`Stop mailings to ${rest.length}`
              : t`Stop automatic mailings`}
        </button>
      </div>
      {lets && !company && (
        <p className="muted">{t`This only lifts what a colleague has stopped. What the person has said, and bounces, stay as they are.`}</p>
      )}
      {done && <p role="status">{done}</p>}
    </MailPanel>
  );
}
