import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { keepTyped, whenDropped } from '@/records/keepTyped';
import { oncePressed } from '@/records/oncePressed';

const New = ({ takes }: { takes: Promise<void> }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const open = async () => {
    keepTyped();
    await takes;
    setIsOpen(true);
  };

  return (
    <>
      <button onClick={() => void open()}>New</button>
      <p>{name}</p>
      {isOpen && (
        <input
          autoFocus
          value={name}
          onFocus={({ target }) => target.select()}
          onChange={({ target }) => setName(target.value)}
        />
      )}
    </>
  );
};

it('puts what was typed while something new opened where its name is written', async () => {
  let opens = () => {};
  const shortcut = jest.fn();
  document.addEventListener('keydown', shortcut);
  render(<New takes={new Promise((go) => (opens = go))} />);
  await userEvent.click(screen.getByText('New'));
  await userEvent.keyboard('Rin{Backspace}n');
  opens();
  const box = await screen.findByRole('textbox');
  expect(box).toHaveValue('Rin');
  expect(shortcut).not.toHaveBeenCalled();

  await userEvent.keyboard('g kunden');
  expect(screen.getByText('Ring kunden')).toBeVisible();
  document.removeEventListener('keydown', shortcut);
});

it('keeps it after a double click too', async () => {
  let opens = () => {};
  const work = async () => {
    keepTyped();
    await new Promise<void>((go) => (opens = go));
    render(<input autoFocus />);
  };
  render(<button onClick={() => void oncePressed(work)}>New</button>);
  await userEvent.dblClick(screen.getByText('New'));
  await userEvent.keyboard('Kim');
  opens();
  expect(await screen.findByRole('textbox')).toHaveValue('Kim');
});

it.each([
  [
    'presses something else, and tells them what it was',
    () => userEvent.click(document.body),
    [['Rin']],
  ],
  ['takes it back', () => userEvent.keyboard('{Escape}'), []],
])('puts nothing in what opens after somebody %s', async (_, leave, told) => {
  const tell = jest.fn();
  const stop = whenDropped(tell);
  keepTyped();
  await userEvent.keyboard('Rin');
  await leave();
  expect(tell.mock.calls).toEqual(told);
  stop();
  render(<input autoFocus defaultValue="another" />);
  await userEvent.keyboard('g');
  expect(screen.getByRole('textbox')).toHaveValue('anotherg');
});

const press = (key: string, more: KeyboardEventInit = {}) =>
  act(
    () =>
      void document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, ...more }),
      ),
  );

it('keeps a letter with its accent, and what is written with AltGr', async () => {
  keepTyped();
  press('Dead', { code: 'Equal' });
  press('E', { shiftKey: true });
  press('v');
  press('@', { altKey: true, ctrlKey: true, modifierAltGraph: true });
  render(<input autoFocus />);
  await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue('Év@'));
});

it('puts an accent that was typed before there was a box on the letter that comes after', async () => {
  keepTyped();
  await userEvent.keyboard('Ren');
  press('Dead', { code: 'Equal' });
  render(<input autoFocus />);
  const box = screen.getByRole('textbox');
  await waitFor(() => expect(box).toHaveValue('Ren'));
  press('e');
  expect(box).toHaveValue('René');
  await userEvent.keyboard('e');
  expect(box).toHaveValue('Renée');
});

it('keeps what was pasted too, with what is typed after it', async () => {
  keepTyped();
  await userEvent.paste('1.250.000 😀');
  await userEvent.keyboard(' kr');
  render(<input autoFocus />);
  await waitFor(() =>
    expect(screen.getByRole('textbox')).toHaveValue('1.250.000 😀 kr'),
  );
});

it('goes on to the next box with a Tab that was typed ahead, and ends with Enter', async () => {
  let opens = () => {};
  const done = jest.fn();
  const Name = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
      <form
        onKeyDown={(event) => {
          if (event.key === 'Enter') done();
          if (event.key === 'Tab')
            screen.getByLabelText('Family').focus();
        }}
      >
        <button
          type="button"
          onClick={() => {
            keepTyped();
            opens = () => setIsOpen(true);
          }}
        >
          New
        </button>
        {isOpen && <input autoFocus aria-label="Given" />}
        {isOpen && <input aria-label="Family" />}
      </form>
    );
  };
  render(<Name />);
  await userEvent.click(screen.getByText('New'));
  await userEvent.keyboard('Nora{Tab}Nykund{Enter}');
  expect(done).not.toHaveBeenCalled();
  act(() => opens());
  await waitFor(() => expect(done).toHaveBeenCalledTimes(1));
  expect(screen.getByLabelText('Given')).toHaveValue('Nora');
  expect(screen.getByLabelText('Family')).toHaveValue('Nykund');
});

it('puts it in an editor too, with the letter that opened it', async () => {
  const written = jest.fn();
  document.execCommand = written;
  const editor = document.createElement('div');
  editor.tabIndex = 0;
  Object.defineProperty(editor, 'isContentEditable', { value: true });
  document.body.append(editor);
  keepTyped('R');
  await userEvent.keyboard('ing');
  editor.focus();
  await waitFor(() =>
    expect(written.mock.calls).toEqual([['insertText', false, 'Ring']]),
  );
  editor.remove();
});

it('has the text that opens after the name take what was typed after it', async () => {
  const written = jest.fn();
  document.execCommand = written;
  const editor = document.createElement('div');
  editor.tabIndex = 0;
  Object.defineProperty(editor, 'isContentEditable', { value: true });
  document.body.append(editor);
  keepTyped();
  await userEvent.keyboard('Ring{Enter}Gick bra');
  const name = jest.fn();
  render(
    <input
      autoFocus
      onChange={({ target }) => name(target.value)}
      onKeyDown={({ key, currentTarget }) => {
        if (key !== 'Enter') return;
        currentTarget.blur();
        setTimeout(() => editor.focus(), 50);
      }}
    />,
  );
  await waitFor(() =>
    expect(written.mock.calls).toEqual([['insertText', false, 'Gick bra']]),
  );
  expect(name).toHaveBeenCalledWith('Ring');
  editor.remove();
});

it('goes on after it, also in a box that puts what is typed in another form', async () => {
  const Amount = () => {
    const [text, setText] = useState('');

    return (
      <input
        autoFocus
        value={text}
        onChange={({ target }) =>
          setText(
            target.value
              .replace(/\s/g, '')
              .replace(/\B(?=(\d{3})+$)/g, ' '),
          )
        }
      />
    );
  };
  keepTyped();
  await userEvent.keyboard('12345');
  render(<Amount />);
  const box = await screen.findByRole<HTMLInputElement>('textbox');
  await waitFor(() => expect(box).toHaveValue('12 345'));
  expect(box.selectionStart).toBe(6);
});

it.each([
  ['Ctrl+A', '{Control>}a{/Control}77', false],
  ['its box, which marks it', '77', true],
])('writes in place of what is marked by %s', async (_, keys, marks) => {
  const Old = () => {
    const [text, setText] = useState('62 500');

    return (
      <input
        ref={(box) => {
          if (box && document.activeElement !== box) {
            box.focus();
            if (marks) box.select();
            else box.setSelectionRange(6, 6);
          }
        }}
        value={text}
        onChange={({ target }) => setText(target.value)}
      />
    );
  };
  keepTyped();
  await userEvent.keyboard(keys);
  render(<Old />);
  await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue('77'));
});

/** A box with an amount, which marks it all as it opens and puts it in threes as it is typed at its end. */
const Amount = ({ was = '100 000' }) => {
  const [text, setText] = useState(was);

  return (
    <input
      autoFocus
      value={text}
      onFocus={({ target }) => target.select()}
      onChange={({ target }) =>
        setText(
          target.selectionStart === target.value.length &&
            target.value.length > text.length
            ? target.value.replace(/\s/g, '').replace(/\B(?=(\d{3})+$)/g, ' ')
            : target.value,
        )
      }
    />
  );
};

it.each([
  ['{Home}12', '12100 000'],
  ['{End}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}99', '10099 000'],
  ['{ArrowRight}5', '1 000 005'],
  ['{ArrowLeft}5', '5100 000'],
  ['{ArrowLeft}{ArrowRight}{ArrowRight}{Delete}7', '107 000'],
  ['{End}{Backspace}{Backspace}5', '10 005'],
  ['{Backspace}5', '5'],
  ['{Delete}5', '5'],
  ['12{Home}3', '312'],
  ['12{ArrowLeft}{Backspace}3', '32'],
  ['{ArrowUp}12', '12100 000'],
  ['{ArrowDown}5', '1 000 005'],
])('makes of an amount what %s would have in a box that was there', async (keys, meant) => {
  const { unmount } = render(<Amount />);
  // The browser of the tests does nothing in a box for the keys up and down.
  if (!/Up|Down/.test(keys)) {
    await userEvent.keyboard(keys);
    expect(screen.getByRole('textbox')).toHaveValue(meant);
  }
  unmount();

  keepTyped('', false, true);
  await userEvent.keyboard(keys);
  render(<Amount />);
  await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue(meant));
});

// These the browser of the tests does not do in a box itself.
it.each([
  ['{Home}{Shift>}{ArrowRight}{/Shift}9', '900 000'],
  ['{End}{Shift>}{ArrowLeft}{ArrowLeft}{ArrowRight}{/Shift}9', '100 009'],
  ['{Control>}{ArrowLeft}{/Control}5', '5100 000'],
  ['{End}{Control>}{ArrowLeft}{/Control}5', '100 5000'],
  ['{End}{Control>}{Backspace}{/Control}5', '1 005'],
])('makes %s of what is marked and of whole words', async (keys, meant) => {
  keepTyped();
  await userEvent.keyboard(keys);
  render(<Amount />);
  await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue(meant));
});

it('goes up and down in a text of several rows', async () => {
  const Text = () => {
    const [text, setText] = useState('Anna\nBo\nCecilia');

    return (
      <textarea autoFocus value={text} onChange={({ target }) => setText(target.value)} />
    );
  };
  keepTyped('', false, true);
  await userEvent.keyboard('{ArrowUp}1{ArrowUp}2{ArrowDown}{ArrowDown}3{ArrowUp}{ArrowUp}{ArrowUp}4');
  render(<Text />);
  await waitFor(() =>
    expect(screen.getByRole('textbox')).toHaveValue('4Ann2a\nBo1\nCec3ilia'),
  );
});

it('marks and takes away in an editor what was marked and taken away before it came', async () => {
  const did: string[] = [];
  document.execCommand = ((does: string, _: boolean, text?: string) =>
    did.push(text === undefined ? does : `${does} ${text}`)) as never;
  const selection = { isCollapsed: true, modify: (...how: string[]) => void did.push(how.join(' ')) };
  jest.spyOn(document, 'getSelection').mockReturnValue(selection as never);
  keepTyped('', true);
  await userEvent.keyboard('{Control>}a{/Control}Hej{ArrowLeft}{Delete}på{ArrowUp}');
  const editor = document.createElement('div');
  editor.contentEditable = 'true';
  Object.defineProperty(editor, 'isContentEditable', { value: true });
  editor.tabIndex = 0;
  document.body.append(editor);
  editor.focus();
  await waitFor(() =>
    expect(did).toEqual([
      'selectAll',
      'insertText Hej',
      'move backward character',
      // There was nothing after the cursor here, so nothing goes.
      'extend forward character',
      'insertText på',
      'move backward line',
    ]),
  );
  editor.remove();
  jest.restoreAllMocks();
});

it.each([
  ['was on its way when they typed', () => void keepTyped('Hej', true)],
  ['has just come, with nothing typed before that', () => void keepTyped('', true)],
])('lets nobody move in an editor that %s before it has put its cursor', async (_, begin) => {
  const did: string[] = [];
  document.execCommand = ((does: string, _: boolean, text: string) => did.push(`${does} ${text}`)) as never;
  jest.spyOn(document, 'getSelection').mockReturnValue({
    isCollapsed: true,
    modify: (...how: string[]) => void did.push(how.join(' ')),
  } as never);
  const editor = document.createElement('div');
  Object.defineProperty(editor, 'isContentEditable', { value: true });
  editor.tabIndex = 0;
  // As ProseMirror does. What has been moved by then is where it was before.
  editor.addEventListener('focus', () => setTimeout(() => did.push('puts its cursor'), 20));
  document.body.append(editor);
  begin();
  editor.focus();
  const arrow = new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true });
  editor.dispatchEvent(arrow);
  expect(arrow.defaultPrevented).toBe(true);
  await waitFor(() => expect(did).toContain('move backward character'));
  expect(did[0]).toBe('puts its cursor');
  expect(did.at(-1)).toBe('move backward character');
  await new Promise((next) => setTimeout(next, 50));
  // Once it has, the browser moves there by itself.
  const next = new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true });
  editor.dispatchEvent(next);
  expect(next.defaultPrevented).toBe(false);
  editor.remove();
  jest.restoreAllMocks();
});

it('begins a new line in a text that opens later than its Enter was typed', async () => {
  keepTyped();
  await userEvent.keyboard('Wants the price{Enter}and a day');
  render(<textarea autoFocus />);
  await waitFor(() =>
    expect(screen.getByRole('textbox')).toHaveValue(
      'Wants the price\nand a day',
    ),
  );
});

describe('a box that takes long', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const write = (text: string) => [...text].forEach((letter) => press(letter));
  const pass = (seconds: number) =>
    act(() => jest.advanceTimersByTimeAsync(seconds * 1_000));
  const comes = async () => {
    render(<input autoFocus />);
    await pass(1);

    return screen.getByRole('textbox');
  };

  it('has all of what somebody was still writing when the time was up', async () => {
    const tell = jest.fn();
    const stop = whenDropped(tell);
    keepTyped();
    write('Nät i ');
    await pass(15);
    write('Um');
    await pass(15);
    write('eå');
    expect(await comes()).toHaveValue('Nät i Umeå');
    expect(tell).not.toHaveBeenCalled();
    stop();
  });

  it('has all of it also after the page has stood still', async () => {
    keepTyped();
    write('Nät i ');
    // What was to happen in that time comes at once, before the keys that were pressed in it.
    jest.setSystemTime(Date.now() + 60_000);
    act(() => void jest.advanceTimersToNextTimer());
    write('Umeå');
    expect(await comes()).toHaveValue('Nät i Umeå');
  });

  it('has nothing of it when nobody has written for long, and they are told all of it', async () => {
    const tell = jest.fn();
    const stop = whenDropped(tell);
    keepTyped();
    write('Nät i ');
    await pass(15);
    write('Umeå');
    await pass(25);
    expect(tell.mock.calls).toEqual([['Nät i Umeå']]);
    expect(await comes()).toHaveValue('');
    stop();
  });
});
