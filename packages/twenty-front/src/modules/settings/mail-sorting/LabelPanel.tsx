import type { ReactNode } from 'react';
import { t } from '@lingui/core/macro';
import * as UI from 'twenty-ui/primitives';
import { SegmentedControl } from 'twenty-ui/components';
import { IconPlus, IconX } from 'twenty-ui/icon';
import { type Label, type Rule } from './useMailSorting';
import { panel } from './mailSortingStyles';
import { type useDecisions } from './useDecisions';
export const tool = (name: string, icon: ReactNode, click: () => void) => (
  <UI.Button size="sm" variant="ghost" aria-label={name} onClick={click}>
    {icon}
  </UI.Button>
);
type LabelPanelProps = {
  label: Label;
  decisions: ReturnType<typeof useDecisions>;
  hits?: number;
  close: (save: boolean, remove?: boolean) => void;
};
export const LabelPanel = (props: LabelPanelProps) => {
  const { label, decisions, hits, close } = props;
  const { description, existing, review, waiting, change } = decisions;
  const invalid = decisions.invalid || decisions.error;
  const { canSkip } = decisions;
  const { when = [] } = label;
  const fields = { from: t`Sender`, to: t`Recipient`, subject: t`Subject` };
  const rule = (index: number, patch?: Partial<Rule>) =>
    change({
      when: when.flatMap((item, i) =>
        index !== i ? [item] : patch ? [{ ...item, ...patch }] : [],
      ),
    });
  return (
    <UI.Dialog.Root
      open
      modal={false}
      onOpenChange={(open) => {
        if (!open) close(false);
      }}
    >
      <UI.Dialog.Portal>
        <aside className={panel}>
          <UI.Dialog.Popup>
            <UI.Dialog.Header>
              <UI.Dialog.Title>
                {description ? t`Label` : t`Your label`}
              </UI.Dialog.Title>
              {tool(t`Cancel`, <IconX size={15} />, () => close(false))}
            </UI.Dialog.Header>
            <UI.Dialog.Body>
              <label>
                {t`Label name`}
                <UI.Input
                  value={label.name}
                  maxLength={32}
                  onValueChange={(name) => change({ name })}
                />
              </label>
              <small>{t`This is the name in Gmail too.`}</small>
              {description ? (
                <div>{description}</div>
              ) : (
                <label>
                  {t`What belongs here, in your own words`}
                  <UI.Textarea
                    rows={3}
                    value={label.ask ?? ''}
                    maxLength={1000}
                    onValueChange={(ask) => change({ ask })}
                  />
                </label>
              )}
              {review.unasked.includes(label.key) && (
                <UI.Button
                  loading={waiting}
                  onClick={() => change({}, true)}
                >{t`Check against my mail`}</UI.Button>
              )}
              <b>{t`Always label mail when`}</b>
              {when.map(({ field, contains }, index) => (
                <div className="rule" key={index}>
                  <UI.Select.Root
                    value={field}
                    onValueChange={(value) =>
                      value && rule(index, { field: value })
                    }
                  >
                    <UI.Select.Trigger aria-label={t`Field`}>
                      {fields[field]}
                      <UI.Select.Icon />
                    </UI.Select.Trigger>
                    <UI.Select.Portal>
                      <UI.Select.Positioner>
                        <UI.Select.Popup>
                          {Object.entries(fields).map(([value, text]) => (
                            <UI.Select.Item key={value} value={value}>
                              <UI.Select.ItemText>{text}</UI.Select.ItemText>
                            </UI.Select.Item>
                          ))}
                        </UI.Select.Popup>
                      </UI.Select.Positioner>
                    </UI.Select.Portal>
                  </UI.Select.Root>
                  <UI.Input
                    aria-label={t`Contains`}
                    placeholder={t`contains…`}
                    value={contains}
                    maxLength={255}
                    onValueChange={(value) => rule(index, { contains: value })}
                  />
                  {tool(t`Remove rule`, <IconX size={14} />, () => rule(index))}
                </div>
              ))}
              <UI.Button
                size="sm"
                startIcon={<IconPlus />}
                onClick={() =>
                  change({ when: [...when, { field: 'from', contains: '' }] })
                }
              >{t`Add a rule`}</UI.Button>
              {hits !== undefined && (
                <div aria-live="polite">{t`Matching messages: ${hits}`}</div>
              )}
              <SegmentedControl<Label['action']>
                aria-label={t`Inbox`}
                value={label.action}
                onValueChange={(action) => change({ action })}
                options={[
                  { value: 'label', label: t`Keep in inbox` },
                  {
                    value: 'skipInbox',
                    label: t`Leave the inbox`,
                    disabled: !canSkip || waiting,
                  },
                ]}
              />
              <small>
                {canSkip
                  ? t`Replies, starred mail and urgent messages stay in your inbox.`
                  : t`Add a rule to let matching mail leave the inbox.`}
              </small>
              {description ? (
                <label>
                  <UI.Switch
                    checked={label.on}
                    onCheckedChange={(on) => change({ on })}
                  />{' '}
                  {t`Use this label`}
                </label>
              ) : (
                existing && (
                  <small>{t`Deleting this label leaves Gmail unchanged.`}</small>
                )
              )}
              {invalid && <div role="alert">{invalid}</div>}
            </UI.Dialog.Body>
            <UI.Dialog.Footer>
              {!description && existing && (
                <UI.Button
                  color="danger"
                  onClick={() => close(true, true)}
                >{t`Delete label`}</UI.Button>
              )}
              <UI.Button
                color="accent"
                variant="solid"
                disabled={!!invalid || waiting}
                onClick={() => close(true)}
              >{t`Done`}</UI.Button>
            </UI.Dialog.Footer>
          </UI.Dialog.Popup>
        </aside>
      </UI.Dialog.Portal>
    </UI.Dialog.Root>
  );
};
