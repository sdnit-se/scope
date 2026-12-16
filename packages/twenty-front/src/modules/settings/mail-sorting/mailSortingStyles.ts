import { css } from '@linaria/core';
import { themeCssVariables as theme } from 'twenty-ui/theme';

export const mailSorting = css`
  --line: 1px solid ${theme.border.color.medium};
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
  & header,
  & main {
    border: var(--line);
    border-radius: 8px;
    overflow: hidden;
  }
  & header {
    background: ${theme.background.secondary};
    grid-column: 1/-1;
    min-height: 32px;
    padding: 8px 10px;
  }
  & header span:first-of-type {
    flex: 1;
  }
  & nav,
  & main {
    display: flex;
    flex-direction: column;
    overflow: auto;
  }
  & nav section,
  & h4,
  & small,
  & em,
  & time {
    color: var(--quiet);
    font-size: ${theme.font.size.sm};
    font-style: normal;
  }
  & nav section,
  & article section {
    justify-content: space-between;
  }
  & nav section {
    font-weight: 600;
    margin: 12px 0 4px 5px;
  }
  & .rail {
    gap: 0;
  }
  & .rail > *:first-child {
    min-width: 0;
  }
  & .rail:not(:hover):not(:focus-within) > :nth-child(2) {
    opacity: 0;
    pointer-events: none;
    position: absolute;
  }
  & nav small {
    line-height: 1.45;
    margin-top: auto;
    padding: 16px 8px;
  }
  & main {
    border-radius: 8px 8px 0 0;
  }
  & main > section {
    border-bottom: var(--line);
    flex: none;
    padding: 4px 12px;
    white-space: nowrap;
  }
  & main > section input {
    flex: 1;
    min-width: 0;
  }
  & .list {
    overflow: auto;
  }
  & .list > p {
    margin: 18px;
  }
  & h4 {
    border-top: var(--line);
    margin: 0;
    padding: 10px 12px 6px;
  }
  & h4:first-child {
    border: 0;
  }
  & .list > button {
    border-radius: 0;
    color: ${theme.font.color.primary};
    height: 36px;
    padding: 0 12px;
  }
  & .list > button[data-quiet='true'] {
    color: var(--quiet);
  }
  & .list > button[aria-expanded='true'] {
    box-shadow: inset 2px 0 ${theme.color.blue};
  }
  & .list > button > span > span {
    width: 100%;
  }
  & .line {
    align-items: center;
    display: grid;
    gap: 8px;
    grid-template-columns: 21% minmax(0, 1fr) fit-content(36%) 16px 52px;
  }
  & .line > *,
  & article section {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  & .line strong {
    font-weight: 500;
  }
  & .tags {
    display: flex;
    gap: 4px;
  }
  & .choose {
    display: flex;
    align-items: center;
    gap: 4px;
    border: 1px dashed ${theme.border.color.strong};
    border-radius: 4px;
    padding: 2px 6px;
  }
  & time {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  & article {
    background: ${theme.background.secondary};
    line-height: 1.45;
    overflow-wrap: anywhere;
    padding: 6px 12px 14px calc(21% + 15px);
  }
  & article section {
    color: var(--quiet);
  }
  & article p {
    margin: 7px 0;
  }
  & > [role='status'] {
    bottom: 20px;
    left: 50%;
    position: fixed;
    transform: translateX(-50%);
    z-index: 20;
  }
  @media (max-width: 850px) {
    padding: 8px;
    gap: 8px;
    grid-template-columns: 145px minmax(0, 1fr);
    & main small,
    & .line em {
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

export const swatch = css`
  border-radius: 2px;
  display: inline-block;
  height: 8px;
  margin: 0 4px;
  width: 8px;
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
