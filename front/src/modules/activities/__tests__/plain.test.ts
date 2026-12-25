import { headOf, plain } from '@/activities/plain';

test('a text is shown by its words, line by line, whoever wrote the marks', () => {
  expect(
    plain(
      [
        '## Called \\*Åsa\\*',
        '',
        '- [ ] **Send** the _offer_ to a_b_c',
        '> ~~Said~~ <u>no</u>',
        '1. [Boats](https://x.example/a) and ![](https://x.example/a.png)',
        'With [[record:member:7:Sven Säljare]] on 12\\. May',
        '---',
        '   ',
        '`code`',
      ].join('\n'),
    ),
  ).toEqual([
    'Called *Åsa*',
    'Send the offer to a_b_c',
    'Said no',
    'Boats and',
    'With Sven Säljare on 12. May',
    'code',
  ]);
  expect(plain(null)).toEqual([]);
  expect(
    plain(
      '**From:** a@x.example\\\n**Logged from:** Gmail\n\n---\n\nHi Kim\\\nIs it ready?\n\n---\n\nSven',
    ),
  ).toEqual(['Hi Kim', 'Is it ready?', 'Sven']);
});

test('an address in a mail that was kept stands there without the marks that make it a link', () => {
  const body =
    '**From:** Ola Ek \\<<ola@new.test>\\>\\\n**To:** <kim@x.example>, Eva\\\n**Logged from:** Gmail\n\n---\n\n' +
    'See (<https://x.example/a?b=1>) or \\<this\\>\\\n<https://x.example/unsubscribe> <kim@x.example>';

  expect(plain(body)).toEqual([
    'See (https://x.example/a?b=1) or <this>',
    'https://x.example/unsubscribe kim@x.example',
  ]);
  expect(headOf(body)).toEqual(['Ola Ek → kim@x.example, Eva']);
});
