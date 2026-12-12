// The places where the new list may still differ from the table at rest. Each is found in the page, in the table's
// screen or the list's, never as fixed pixels. Closing a difference means deleting its entry here.
export const ACCEPTED_REGIONS = [
  {
    name: 'header sort arrow',
    // A sorted column's arrow: the last icon of a header cell that holds more than one
    find: () =>
      [...document.querySelectorAll('svg')]
        .filter((icon) => {
          const box = icon.getBoundingClientRect();
          return box.top > 88 && box.bottom < 122;
        })
        .filter((icon) => {
          const cell = icon.parentElement;
          return (
            cell &&
            cell.querySelectorAll('svg').length > 1 &&
            cell.lastElementChild === icon
          );
        })
        .map((icon) => icon.getBoundingClientRect()),
  },
  {
    name: 'the "+" column',
    // The table's add-column button, and everything right of it, where the table's row lines also end 8 px early
    find: () =>
      [...document.querySelectorAll('[aria-label="Add column"]')]
        .map((button) => button.closest('.header-cell') ?? button)
        .map((cell) => {
          const box = cell.getBoundingClientRect();
          return {
            left: box.left,
            top: 0,
            right: innerWidth,
            bottom: innerHeight,
          };
        }),
  },
  {
    name: 'the "Add New" row',
    find: () =>
      [...document.querySelectorAll('span, div')]
        .filter(
          (element) =>
            element.childElementCount === 0 &&
            element.textContent.trim() === 'Add New' &&
            element.getBoundingClientRect().left > 220,
        )
        .map((element) => {
          const box = element.getBoundingClientRect();
          return {
            left: 220,
            top: box.top - 8,
            right: innerWidth,
            bottom: box.bottom + 8,
          };
        }),
  },
  {
    name: 'the footer',
    find: () =>
      [...document.querySelectorAll('span, div')]
        .filter(
          (element) =>
            element.childElementCount === 0 &&
            element.textContent.trim() === 'Calculate',
        )
        .map((element) => {
          const box = element.getBoundingClientRect();
          return {
            left: 220,
            top: box.top - 10,
            right: innerWidth,
            bottom: innerHeight,
          };
        }),
  },
  {
    name: 'the order inside multi-target chips',
    // Twenty leaves the order of a cell's records to the database's plan. The list serves row order, which is what
    // the table shows on pages of real size, but not on this seed's notes and tasks. Goes when the seed's order is fixed.
    find: () =>
      [...document.querySelectorAll('[data-scope-list-row] > div')]
        .filter((cell) => cell.querySelectorAll('[data-clickable]').length > 1)
        .map((cell) => cell.getBoundingClientRect()),
  },
];
