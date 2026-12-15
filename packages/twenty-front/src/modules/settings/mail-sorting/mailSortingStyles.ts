import { css } from '@linaria/core';
import { themeCssVariables } from 'twenty-ui/theme';

export const mailSorting = css`
  --accent: color-mix(in srgb, ${themeCssVariables.color.blue} 62%, var(--ink));
  --ink: ${themeCssVariables.font.color.primary};
  --muted: ${themeCssVariables.font.color.secondary};
  --paper: ${themeCssVariables.background.primary};
  --rule: ${themeCssVariables.border.color.medium};
  --wash: ${themeCssVariables.background.secondary};
  color: var(--ink);
  container-type: inline-size;
  font-size: 14px;
  line-height: 1.5;
  min-width: 0;

  & :is(button, input, select) {
    background: var(--paper);
    border: 1px solid var(--rule);
    border-radius: 7px;
    color: var(--ink);
    font: inherit;
    font-size: 13px;
    max-width: 100%;
    min-height: 36px;
    padding: 6px 10px;
  }
  & :is(button, select, summary) {
    cursor: pointer;
  }
  & :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  &
    :where(
      button,
      .heading,
      .notice,
      .filters,
      .actions,
      .choice,
      .totals,
      .adjust,
      summary,
      .archive
    ) {
    align-items: center;
    display: flex;
    gap: 8px;
  }
  & button {
    font-weight: 500;
    justify-content: center;
  }
  & .dismiss {
    border-color: transparent;
    color: var(--muted);
    order: 1;
  }
  & button:hover,
  & summary:hover {
    background: var(--wash);
  }
  & button.primary {
    background: var(--accent);
    border-color: var(--accent);
    color: ${themeCssVariables.font.color.inverted};
  }
  & button.primary:hover {
    background: color-mix(in srgb, var(--accent) 80%, var(--ink));
  }
  & fieldset {
    border: 0;
    margin: 0;
    min-inline-size: 0;
    padding: 0;
  }
  & button:disabled {
    cursor: default;
    opacity: 0.6;
  }
  & .notice {
    flex-wrap: wrap;
  }
  & .notice span {
    flex: 1;
    min-width: 150px;
  }
  & .setup {
    background: var(--wash);
    border: 1px solid var(--rule);
    border-radius: 10px;
    margin: 18px 0;
    padding: 16px;
  }
  & .address,
  & .setup .tag {
    overflow-wrap: anywhere;
    white-space: normal;
  }
  & .setup summary {
    color: var(--accent);
    display: list-item;
    font-size: 13px;
    list-style: disclosure-closed;
    padding: 0 0 0 3px;
  }
  & .setup details[open] summary {
    list-style: disclosure-open;
  }
  & .setup .start {
    margin: 10px 0;
  }
  & :is(.check, .connection) {
    align-items: center;
    display: flex;
    font-size: 13px;
    gap: 8px;
    margin: 8px 0;
  }
  & .check {
    cursor: pointer;
    min-height: 36px;
  }
  & .check input {
    accent-color: var(--accent);
    cursor: pointer;
    flex-shrink: 0;
    height: 17px;
    margin: 0;
    min-height: auto;
    width: 17px;
  }
  & [role='alert'] {
    color: var(--ink);
    font-size: 13px;
    margin: 10px 0;
  }
  & [role='alert'] button {
    margin-top: 8px;
  }
  & .samples,
  & .start {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 20px 0;
  }
  & .heading {
    flex-wrap: wrap;
    gap: 12px;
  }
  & .stamp {
    background: color-mix(
      in srgb,
      ${themeCssVariables.color.blue} 13%,
      var(--paper)
    );
    border-radius: 11px;
    color: var(--accent);
    display: grid;
    height: 44px;
    place-items: center;
    width: 44px;
  }
  & .title {
    flex: 1;
    min-width: 140px;
    overflow-wrap: anywhere;
  }
  & h2 {
    color: var(--ink);
    font-size: 20px;
    font-weight: 600;
    letter-spacing: -0.5px;
    line-height: 1.3;
    margin: 0;
  }
  & .source,
  & .description,
  & .detail,
  & .preferences p,
  & .empty {
    color: var(--muted);
    font-size: 13px;
  }
  & .notice {
    background: color-mix(
      in srgb,
      ${themeCssVariables.color.green} 8%,
      var(--paper)
    );
    border-radius: 7px;
    color: color-mix(in srgb, ${themeCssVariables.color.green} 55%, var(--ink));
    font-size: 13px;
    margin: 18px 0;
    padding: 10px 12px;
  }
  & svg {
    flex-shrink: 0;
  }
  & .choice {
    border-bottom: 1px solid var(--rule);
    gap: 16px;
    justify-content: space-between;
    padding: 13px 0;
  }
  & .description {
    display: block;
    margin-top: 5px;
  }
  & .choice > span {
    min-width: 0;
  }
  & .choice .tag {
    border-color: var(--rule);
    font-size: 13px;
    width: 100%;
  }
  & .choice input[aria-invalid='true'] {
    border-color: ${themeCssVariables.color.red};
  }
  & .choice select {
    flex-shrink: 0;
    width: 218px;
  }
  & .actions {
    flex-wrap: wrap;
    justify-content: space-between;
  }
  & .preferences {
    border-bottom: 1px solid var(--rule);
    margin-bottom: 14px;
    padding-bottom: 18px;
  }
  & .totals {
    color: var(--muted);
    flex-wrap: wrap;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    gap: 6px 18px;
  }
  & b {
    color: var(--ink);
    font-weight: 600;
  }
  & .totals button {
    border-color: transparent;
    color: var(--accent);
    gap: 4px;
    margin-left: auto;
  }
  & .totals button[aria-pressed='true'] {
    background: var(--wash);
    border-color: var(--accent);
  }
  & .filters {
    border-bottom: 1px solid var(--rule);
    margin-top: 10px;
    padding-bottom: 14px;
  }
  & .search {
    flex: 1;
    min-width: 0;
    position: relative;
  }
  & .search svg {
    color: var(--muted);
    left: 10px;
    position: absolute;
    top: 10px;
  }
  & input[type='search'] {
    box-sizing: border-box;
    padding-left: 32px;
    width: 100%;
  }
  & input::placeholder {
    color: var(--muted);
  }
  & .message {
    border-bottom: 1px solid var(--rule);
  }
  & summary {
    border-radius: 4px;
    gap: 12px;
    list-style: none;
    padding: 13px 6px;
  }
  & summary::-webkit-details-marker {
    display: none;
  }
  & .text {
    display: grid;
    flex: 1;
    gap: 1px;
    min-width: 0;
  }
  & .text > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  & strong {
    font-size: 13px;
    font-weight: 600;
  }
  & .text > span {
    color: var(--muted);
  }
  & .tag {
    --hue: ${themeCssVariables.color.gray};
    background: color-mix(in srgb, var(--hue) 12%, var(--paper));
    border-radius: 5px;
    color: color-mix(in srgb, var(--hue) 55%, var(--ink));
    display: inline-flex;
    font-size: 12px;
    font-weight: 500;
    padding: 3px 8px;
    white-space: nowrap;
  }
  & summary .tag {
    display: block;
    max-width: max(106px, 30cqw);
    overflow: hidden;
    text-overflow: ellipsis;
  }
  & [data-label='kunder'] {
    --hue: ${themeCssVariables.color.blue};
  }
  & [data-label='uppdrag'] {
    --hue: ${themeCssVariables.color.purple};
  }
  & [data-label='kandidater'] {
    --hue: ${themeCssVariables.color.pink};
  }
  & [data-label='ekonomi'] {
    --hue: ${themeCssVariables.color.green};
  }
  & [data-label='moten'] {
    --hue: ${themeCssVariables.color.turquoise};
  }
  & [data-label='saljmail'] {
    --hue: ${themeCssVariables.color.tomato};
  }
  & [data-label='nyhetsbrev'] {
    --hue: ${themeCssVariables.color.orange};
  }
  & [data-label='aviseringar'] {
    --hue: ${themeCssVariables.color.iris};
  }
  & .archive {
    color: var(--accent);
    font-size: 12px;
    gap: 4px;
  }
  & .chevron {
    color: var(--muted);
  }
  & [open] .chevron {
    transform: rotate(180deg);
  }
  & [open] summary {
    background: var(--wash);
  }
  & .detail {
    overflow-wrap: anywhere;
    padding: 12px 10px 18px;
  }
  & .subject {
    color: var(--ink);
    font-size: 15px;
    font-weight: 500;
    margin-bottom: 5px;
  }
  & .detail p {
    color: var(--ink);
  }
  & .adjust {
    flex-wrap: wrap;
  }
  & .empty {
    padding: 24px 0;
  }
  & .empty button {
    margin-top: 16px;
  }

  @container (max-width: 520px) {
    & :is(button, input, select) {
      min-height: 44px;
    }
    & .choice .tag,
    & input[type='search'],
    & select {
      font-size: 16px;
    }
    & .filters select {
      width: 100%;
    }
    & .heading .edit {
      order: 2;
    }
    & .heading .stamp {
      display: none;
    }
    & .heading .edit,
    & .choice select {
      width: 100%;
    }
    & .filters,
    & .choice {
      align-items: stretch;
      flex-direction: column;
      gap: 8px;
    }
    & .totals button {
      margin-left: 0;
      padding-left: 4px;
    }
    & summary {
      column-gap: 6px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) max-content auto;
      padding: 12px 0;
      row-gap: 6px;
    }
    & .text {
      display: contents;
    }
    & .text strong {
      grid-column: 1;
      grid-row: 1;
    }
    & .text > span {
      display: -webkit-box;
      grid-column: 1 / -1;
      grid-row: 2;
      overflow-wrap: anywhere;
      white-space: normal;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
    & .chevron {
      grid-column: 3;
      grid-row: 1;
    }
    & .archive {
      grid-column: 1 / -1;
      grid-row: 3;
    }
    & .tag {
      grid-column: 2;
      grid-row: 1;
    }
  }
`;
