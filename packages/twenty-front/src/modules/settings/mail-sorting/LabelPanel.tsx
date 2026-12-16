import { t } from '@lingui/core/macro';
import {
  Button,
  Dialog,
  Input,
  Select,
  Switch,
  Textarea,
} from 'twenty-ui/primitives';
import { SegmentedControl } from 'twenty-ui/components';
import { IconPlus, IconX } from 'twenty-ui/icon';
import { type Label, type Rule } from './useMailSorting';
import { panel } from './mailSortingStyles';

import { type useDecisions } from './useDecisions';
type LabelPanelProps = {
  label: Label;
  decisions: ReturnType<typeof useDecisions>;
  hits: number;
  close: (save: boolean, remove?: boolean) => void;
};
export const LabelPanel = ({
  label,
  decisions,
  hits,
  close,
}: LabelPanelProps) => {
  const { description, existing, review, waiting, change } = decisions;
  const invalid = decisions.invalid || decisions.error;
  const canSkip = review.labels.find((l) => l.key === label.key)?.canSkipInbox;
  const { when = [] } = label;
  const fields = { from: t`Sender`, to: t`Recipient`, subject: t`Subject` };
  const rule = (index: number, patch?: Partial<Rule>) =>
    change({
      when: when.flatMap((item, i) =>
        index !== i ? [item] : patch ? [{ ...item, ...patch }] : [],
      ),
    });
  return (
    <Dialog.Root
      open
      modal={false}
      onOpenChange={(open) => {
        if (!open) close(false);
      }}
    >
      <Dialog.Portal>
        <aside className={panel}>
          <Dialog.Popup>
            <Dialog.Header>
              <Dialog.Title>
                {description ? t`Label` : t`Your label`}
              </Dialog.Title>
              <Button
                variant="ghost"
                size="sm"
                aria-label={t`Cancel`}
                onClick={() => close(false)}
              >
                <IconX size={15} />
              </Button>
            </Dialog.Header>
            <Dialog.Body>
              <label>
                {t`Label name`}
                <Input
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
                  <Textarea
                    rows={3}
                    value={label.ask ?? ''}
                    maxLength={1000}
                    onValueChange={(ask) => change({ ask })}
                  />
                </label>
              )}
              {review.unasked.includes(label.key) && (
                <Button
                  loading={waiting}
                  onClick={() => change({}, true)}
                >{t`Check against my mail`}</Button>
              )}
              <b>{t`Always label mail when`}</b>
              {when.map(({ field, contains }, index) => (
                <div className="rule" key={index}>
                  <Select.Root
                    value={field}
                    onValueChange={(value) =>
                      value && rule(index, { field: value })
                    }
                  >
                    <Select.Trigger aria-label={t`Field`}>
                      {fields[field]}
                      <Select.Icon />
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Positioner>
                        <Select.Popup>
                          {Object.entries(fields).map(([value, text]) => (
                            <Select.Item key={value} value={value}>
                              <Select.ItemText>{text}</Select.ItemText>
                            </Select.Item>
                          ))}
                        </Select.Popup>
                      </Select.Positioner>
                    </Select.Portal>
                  </Select.Root>
                  <Input
                    aria-label={t`Contains`}
                    placeholder={t`contains…`}
                    value={contains}
                    maxLength={255}
                    onValueChange={(value) => rule(index, { contains: value })}
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={t`Remove rule`}
                    onClick={() => rule(index)}
                  >
                    <IconX size={14} />
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                startIcon={<IconPlus />}
                onClick={() =>
                  change({ when: [...when, { field: 'from', contains: '' }] })
                }
              >{t`Add a rule`}</Button>
              <div aria-live="polite">{t`Matching messages: ${hits}`}</div>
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
                  <Switch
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
            </Dialog.Body>
            <Dialog.Footer>
              {!description && existing && (
                <Button
                  color="danger"
                  onClick={() => close(true, true)}
                >{t`Delete label`}</Button>
              )}
              <Button
                color="accent"
                variant="solid"
                disabled={!!invalid || waiting}
                onClick={() => close(true)}
              >{t`Done`}</Button>
            </Dialog.Footer>
          </Dialog.Popup>
        </aside>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
