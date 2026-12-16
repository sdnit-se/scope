import { css } from '@linaria/core';
import { themeCssVariables as theme } from 'twenty-ui/theme';

export const mailSorting = css`
  --quiet: ${theme.font.color.tertiary};
  color: ${theme.font.color.secondary};
  display: grid;
  flex: 1;
  font-size: ${theme.font.size.md};
  gap: 16px;
  grid-template-columns: 186px minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr);
  min-height: 0;
  padding: 16px 24px 0;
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
  & .rail:not(:hover):not(:focus-within) > button + button {
    opacity: 0;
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
  & .summary {
    display: grid;
    grid-template-columns: min(42%, 132px) minmax(0, 1fr);
    gap: 8px;
  }
  & .tags {
    display: grid;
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
    padding: 6px 12px 10px min(23%, 150px);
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
    & :is(article, section[role='status'], .count) {
      animation: appear 130ms ease-out;
    }
    @keyframes appear {
      from {
        opacity: 0;
        transform: translateY(-3px);
      }
    }
  }
  @media (max-width: 850px) {
    padding: 8px;
    gap: 8px;
    grid-template-columns: 145px minmax(0, 1fr);
    & :is(main small, .line em) {
      display: none;
    }
    & article {
      padding: 10px;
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
