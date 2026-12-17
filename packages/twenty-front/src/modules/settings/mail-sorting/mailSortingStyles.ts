import { css } from '@linaria/core';
import { themeCssVariables as theme } from 'twenty-ui/theme';

export const mailSorting = css`
  --quiet: ${theme.font.color.tertiary};
  color: ${theme.font.color.secondary};
  container-type: inline-size;
  display: grid;
  flex: 1;
  font-size: ${theme.font.size.md};
  gap: 16px;
  grid: auto minmax(0, 1fr) / 186px minmax(0, 1fr);
  min-height: 0;
  padding: 16px clamp(8px, 5% - 12px, 24px) 0;
  & :is(header, section, .rail) {
    align-items: center;
    display: flex;
    gap: 8px;
  }
  & :is(header, section[role='status']) {
    grid-column: 1/-1;
    min-height: 32px;
    padding: 0 6px;
  }
  & :is(header span:first-of-type, main input) {
    flex: 1;
    min-width: 0;
  }
  & header small {
    display: block;
  }
  & :is(nav, main, .list) {
    display: flex;
    flex-direction: column;
    overflow: auto;
  }
  & :is(nav section, h4, small, em, time, article section) {
    color: var(--quiet);
    font-size: ${theme.font.size.sm};
    font-style: normal;
  }
  & :is(nav, article) section {
    justify-content: space-between;
  }
  & nav section {
    font-weight: 500;
    margin: 12px 0 4px 5px;
  }
  @container (width > 720px) {
    & [data-folders] {
      display: none;
    }
    & .rail:not(:hover):not(:focus-within) > button + button {
      opacity: 0;
    }
  }
  & nav small {
    line-height: 1.45;
    margin-top: auto;
    padding: 16px 8px;
  }
  & main > section {
    border-bottom: 1px solid ${theme.border.color.medium};
    padding: 7px 10px;
    white-space: nowrap;
  }
  & .list {
    flex: 1;
    outline: none;
  }
  & .list > p {
    margin: auto;
  }
  & h4 {
    margin: 0;
    padding: 12px 10px 6px;
    font-weight: 500;
  }
  & .line {
    flex: none;
    display: grid;
    align-items: center;
    grid-template-columns: minmax(0, 1fr) fit-content(36%) 16px 52px;
    padding: 0 10px 0 0;
    gap: 6px;
    border-radius: 5px;
  }
  & .line:is(:hover, :focus-within, [data-open='true']) {
    background: ${theme.background.secondary};
  }
  & .line:focus-within {
    box-shadow: inset 2px 0 ${theme.color.blue};
  }
  & [data-mail] {
    color: ${theme.font.color.primary};
    height: 35px;
    padding: 0 10px;
    background: transparent;
  }
  & .line[data-quiet='true'] [data-mail] {
    color: var(--quiet);
  }
  & [data-mail] > span > span {
    width: 100%;
  }
  & :is(.tags, .summary) {
    display: grid;
  }
  & .summary {
    grid-template-columns: min(42%, 132px) minmax(0, 1fr);
    gap: 8px;
  }
  & .tags > span {
    grid-area: 1 / 1;
  }
  & .tags [data-more]::before {
    content: attr(data-more);
    float: right;
    margin-left: 4px;
  }
  & .tags[data-short] > :first-child,
  .tags:not([data-short]) > :last-child {
    visibility: hidden;
  }
  & :is(.summary > *, article section, .tags > span) {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  & time {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  & article {
    background: ${theme.background.secondary};
    line-height: 1.45;
    overflow-wrap: anywhere;
    padding: 6px 12px 10px clamp(10px, 100% - 480px, 150px);
  }
  & > section {
    background: ${theme.background.secondary};
    justify-content: center;
    padding: 10px;
  }
  @media (prefers-reduced-motion: no-preference) {
    & .line {
      transition: background 100ms;
    }
    & .line:active {
      background: ${theme.background.tertiary};
    }
    & :is(article, section[role='status'], .rail span:last-child > span) {
      animation: appear 130ms ease-out;
    }
    @keyframes appear {
      from {
        opacity: 0;
        transform: translateY(-3px);
      }
    }
  }
  @container (max-width: 720px) {
    & :is(header, section[role='status']) {
      flex-wrap: wrap;
    }
    & header > span[role='status'] {
      min-height: 32px;
      font-size: ${theme.font.size.sm};
      flex-basis: calc(100% - 32px);
      text-wrap: balance;
    }
    & header > span + span {
      margin-right: auto;
    }
    & :is(nav, main, section[role='status']):not(:has(~ section)) {
      margin-bottom: 72px;
    }
    & :is(nav, main) {
      grid-column: 1/-1;
    }
    & :is(main small, .line em, nav:not(.open), nav.open + main) {
      display: none;
    }
    & .line {
      grid-template-columns: minmax(0, 1fr) 46% 16px;
    }
    & time {
      grid-area: 2/2/3/4;
    }
    & .line > span {
      grid-area: 1/3;
    }
    & [data-mail] + button {
      grid-area: 1/2;
      justify-self: end;
    }
    & .summary > :first-child {
      width: 50%;
    }
    & [data-mail] {
      grid-area: 1/1/3/-1;
      height: 56px;
    }
    & .summary {
      grid-template-columns: calc(100% - 48px);
    }
  }
`;

export const panel = css`
  inset: 0 0 0 auto;
  line-height: 1.45;
  position: fixed;
  width: min(360px, 100%);
  & > div {
    border-radius: 0;
    height: 100%;
    max-height: 100%;
  }
  z-index: 40;
  @media (prefers-reduced-motion: no-preference) {
    animation: slide 160ms ease-out;
    @keyframes slide {
      from {
        transform: translateX(32px);
        opacity: 0;
      }
    }
  }
  & > div > div:first-child,
  & .rule {
    align-items: center;
    display: flex;
    flex-direction: row;
    gap: 6px;
    justify-content: space-between;
  }
  & > div > div:nth-child(2) {
    display: grid;
    gap: 12px;
    overflow: auto;
  }
  & small {
    color: ${theme.font.color.tertiary};
    font-size: ${theme.font.size.sm};
  }
  & label {
    display: grid;
    gap: 6px;
  }
  & .rule > *:first-child {
    flex: none;
    width: 108px;
  }
  & .rule input {
    min-width: 0;
  }
`;

export const feedback = css`
  background: ${theme.background.secondary};
  color: ${theme.font.color.secondary};
  margin: 16px 24px 0;
  overflow: auto;
  padding: 12px;
  & button {
    margin-left: 10px;
  }
`;

export const confirmation = css`
  & :is(h2, p) {
    text-align: left;
  }
  & > div > div:last-child {
    justify-content: flex-start;
  }
`;
