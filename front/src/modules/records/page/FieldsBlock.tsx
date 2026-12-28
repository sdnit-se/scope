import { styled } from '@linaria/react';
import { t } from '@lingui/core/macro';
import { useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { Fragment, type ReactNode } from 'react';
import { type Kind, type Linked } from 'scope';
import { Collapsible } from 'twenty-ui/primitives/layout';
import { IconChevronDown } from 'twenty-ui/icon';
import { themeCssVariables, useTheme } from 'twenty-ui/theme';

import { RecordChip } from '@/object-record/components/RecordChip';
import { FieldDescriptionTooltipProvider } from '@/object-record/record-field/ui/components/FieldDescriptionTooltipProvider';
import { Cell } from '@/records/Cell';
import { fieldOf, useKind } from '@/records/kinds';
import { type FieldsBlock as Block, groupsOf } from '@/records/page/layout';
import { useRows } from '@/records/seen';
import { Shown } from '@/records/Shown';
import { isEmpty, isWritten, type Row } from '@/records/values';
import { word } from '~/areas/word';

/** What a reader has folded and unfolded, by block and group. It stays so on the next record. */
const foldedState = atomWithStorage<Record<string, boolean>>(
  'record-page-folded',
  {},
);

const StyledGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
  padding-block: ${themeCssVariables.spacing[3]};
`;

const StyledInterests = styled.div`
  align-items: center;
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
  min-width: 0;
`;

const StyledTitle = styled.button`
  align-items: center;
  background: none;
  border: none;
  color: ${themeCssVariables.font.color.tertiary};
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: inherit;
  font-weight: ${themeCssVariables.font.weight.medium};
  height: 24px;
  justify-content: space-between;
  padding: 0;
  width: 100%;
`;

const StyledArrow = styled.span<{ isOpen: boolean }>`
  display: flex;
  transform: ${({ isOpen }) => (isOpen ? 'rotate(180deg)' : 'none')};
  transition: transform
    calc(${themeCssVariables.animation.duration.normal} * 1s) ease;
`;

type FoldProps = {
  name: string;
  title: string;
  isOpenAtFirst?: boolean;
  children: ReactNode;
};

const Fold = ({ name, title, isOpenAtFirst = true, children }: FoldProps) => {
  const theme = useTheme();
  const [folded, setFolded] = useAtom(foldedState);
  const isOpen = !(folded[name] ?? !isOpenAtFirst);

  return (
    <div>
      <StyledTitle
        type="button"
        aria-expanded={isOpen}
        onClick={() => setFolded({ ...folded, [name]: isOpen })}
      >
        {title}
        <StyledArrow isOpen={isOpen}>
          <IconChevronDown
            size={theme.icon.size.md}
            stroke={theme.icon.stroke.sm}
          />
        </StyledArrow>
      </StyledTitle>
      <Collapsible.Root open={isOpen}>
        <Collapsible.Panel>{children}</Collapsible.Panel>
      </Collapsible.Root>
    </div>
  );
};

type FieldsBlockProps = { block: Block; kind: Kind; row: Row };

/** The fields of a record in the groups that the company has put them in. */
export const FieldsBlock = ({ block, kind, row }: FieldsBlockProps) => {
  const all = groupsOf(block, kind);
  const person = useKind('person');
  const interests = fieldOf(person, 'interests');
  const { rows } = useRows(
    'person',
    kind.name === 'company' &&
      fieldOf(kind, 'interests') &&
      person &&
      interests &&
      fieldOf(person, 'company') &&
      fieldOf(person, person.label)
      ? {
          fields: [person.label, 'interests', 'company'],
          where: {
            all: [
              { field: 'company', is: row.id },
              { field: 'interests', empty: false },
            ],
          },
          limit: 2000,
        }
      : undefined,
  );
  // Until the next answer comes the rows can still belong to the previous company.
  const people = rows?.filter((one) => (one.company as Linked)?.id === row.id);
  // What nobody writes here says nothing while it is empty, and neither does a heading with only that below it.
  const shown = (names: string[]) =>
    names.filter((name) => {
      const field = fieldOf(kind, name);

      return (
        field &&
        (isWritten(kind, field) ||
          !isEmpty(field, row) ||
          (name === 'interests' && people?.length))
      );
    });
  const more = shown(all.more);
  const groups = all.groups
    .map(({ title, fields }) => ({ title, fields: shown(fields) }))
    .filter(({ fields }) => fields.length > 0);
  const cells = (names: string[]) => (
    <StyledGroup>
      {names.map((name) => {
        const field = fieldOf(kind, name);

        return (
          field && (
            <Fragment key={`${row.id}.${name}`}>
              <Cell kind={kind} field={field} row={row} place={block.id} isNamed />
              {name === 'interests' &&
                interests &&
                people?.map((one) => (
                  <StyledInterests key={one.id}>
                    <RecordChip
                      objectNameSingular="person"
                      record={{ __typename: 'person', ...one }}
                    />
                    <Shown field={interests} row={one} />
                  </StyledInterests>
                ))}
            </Fragment>
          )
        );
      })}
    </StyledGroup>
  );

  return (
    <FieldDescriptionTooltipProvider>
      {groups.map(({ title, fields }, at) =>
        title && groups.length > 1 ? (
          <Fold key={at} name={`${block.id}.${title}`} title={word(title)}>
            {cells(fields)}
          </Fold>
        ) : (
          <div key={at}>{cells(fields)}</div>
        ),
      )}
      {more.length > 0 && (
        <Fold
          name={`${block.id}.more`}
          title={t`More (${more.length})`}
          isOpenAtFirst={false}
        >
          {cells(more)}
        </Fold>
      )}
    </FieldDescriptionTooltipProvider>
  );
};
