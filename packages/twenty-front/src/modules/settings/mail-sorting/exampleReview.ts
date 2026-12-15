import { type MailReview } from './MailSortingPreview';

const examples: Array<
  [string, string, string | null, MailReview['mails'][number]['held']?]
> = [
  ['elin@example.se', 'Kan vi gå igenom offerten på torsdag?', 'kunder'],
  ['utskick@example.se', 'Veckans fem lästips för konsulter', 'nyhetsbrev'],
  ['projekt@example.se', 'Sv: Förslag till tidsplan', 'aviseringar', 'reply'],
  ['inkop@example.se', 'Förfrågan om en projektledare i Göteborg', 'uppdrag'],
  ['konto@example.se', 'Bekräfta din nya inloggning', 'aviseringar', 'now'],
  ['kalender@example.se', 'Inbjudan till avstämning på fredag', 'moten'],
  [
    'aktiviteter@example.se',
    'Sammanfattning av veckans aktivitet',
    'aviseringar',
  ],
  ['malin@example.se', 'Har du tid nästa vecka?', null],
  ['sara@example.se', 'Min profil inför uppdraget i april', 'kandidater'],
  ['faktura@example.se', 'Kvitto för tågresan', 'ekonomi'],
  ['erbjudanden@example.se', 'Får jag visa vårt nya verktyg?', 'saljmail'],
];

export const exampleReview: MailReview = {
  labels: [
    {
      key: 'kunder',
      name: 'Kunder',
      description:
        'Mail som en människa hos en kund eller möjlig kund har skrivit till mig, oavsett vad det handlar om.',
      canArchive: false,
    },
    {
      key: 'uppdrag',
      name: 'Uppdrag',
      description:
        'Förfrågningar om konsultuppdrag från konsultmäklare, portaler och upphandlingar, och besked om dem.',
      canArchive: false,
    },
    {
      key: 'kandidater',
      name: 'Kandidater',
      description:
        'Mail från eller om personer som söker jobb hos oss eller erbjuds som konsulter.',
      canArchive: false,
    },
    {
      key: 'moten',
      name: 'Möten',
      description:
        'Automatiska utskick från en kalender: inbjudningar, svar, ändringar och inställda möten.',
      canArchive: false,
    },
    {
      key: 'ekonomi',
      name: 'Ekonomi',
      description:
        'Fakturor, kvitton, betalningspåminnelser, utlägg, lön, moms och skatt, och besked från banken.',
      canArchive: false,
    },
    {
      key: 'aviseringar',
      name: 'Aviseringar',
      description:
        'Automatiska meddelanden från tjänster och verktyg som ingen människa har skrivit.',
      canArchive: true,
    },
    {
      key: 'nyhetsbrev',
      name: 'Nyhetsbrev',
      description:
        'Nyhetsbrev, reklam, erbjudanden och inbjudningar till event som skickas till många.',
      canArchive: true,
    },
    {
      key: 'saljmail',
      name: 'Säljmail',
      description:
        'Någon jag inte känner vill sälja något till mig eller boka ett möte.',
      canArchive: false,
    },
  ],
  mails: examples.map(([from, subject, label, held = null], index) => ({
    id: String(index),
    from,
    subject,
    date: '',
    inInbox: true,
    label,
    outcome: label === null ? 'undecided' : 'labelled',
    held,
    canArchive: !held && (label === 'nyhetsbrev' || label === 'aviseringar'),
  })),
};
