# Tillgänglighet för Scope

[In English](accessibility.md)

> **Till den som ska publicera redogörelsen.** Exemplet utgår från en svensk offentlig aktör. Fyll i uppgifterna inom hakparentes
> och länka till ett tillgängligt formulär där det går att nå er. Granska er version av tjänsten, inloggningen, innehållet och det
> ni har ändrat själva. Beskriv vilka hinder ni hittar, vad de beror på och vilka alternativ som finns. Gör er bedömning utifrån
> resultatet. Kontrollera vilka regler som gäller för er och vart användaren kan vända sig. Ta bort den här anvisningen före
> publicering.
>
> Se [Diggs vägledning om tillgänglighetsredogörelser](https://www.digg.se/kunskap-och-stod/digital-tillganglighet/skapa-en-tillganglighetsredogorelse) och [EU:s mall för redogörelsen](https://eur-lex.europa.eu/eli/dec_impl/2018/1523/oj?locale=sv).

[Organisation] ansvarar för Scope på [webbadress]. Vi vill att alla ska kunna arbeta med kunder, uppgifter och mejl, oavsett om de
använder tangentbord, pekskärm, mus eller hjälpmedel.

## Få hjälp eller berätta om ett hinder

Använd [vårt formulär] eller ring [telefonnummer]. Du kan också be att få information i ett annat format eller få hjälp att utföra
en uppgift. Berätta på vilken sida du var, vad du ville göra och hur vi kan nå dig. Ta inte med kunduppgifter, meddelanden eller
inloggningskoder.

Om vi inte svarar eller du inte är nöjd med vårt svar kan du [anmäla bristande tillgänglighet till Myndigheten för digital förvaltning, Digg](https://www.digg.se/tdosanmalan).

## Det här fungerade när vi provade

- Tryck på Tab när sidan öppnas för att komma till **Hoppa till innehållet**. Tryck på Retur för att gå förbi menyn. Med Ctrl K kan
  du hitta en person, ett företag eller något du vill göra.
- Om du vill undvika att en enskild bokstav startar ett kommando kan du stänga av **Kortkommandon med enskilda tecken** under
  **Tangenter** eller **Utseende och språk**.
- I ett formulär som öppnas ovanpå sidan flyttar Tab fokus mellan fält och knappar i formuläret. Esc stänger det. I en meny med
  alternativ går Tab vidare.
- Välj **Visa tabell** för att läsa värdena i ett diagram. I menyn för ett block kan du flytta blocket eller ändra bredden. I
  **Ordna menyn** kan du trycka på ett handtag och välja vart du vill flytta en rad.
- Högerklicka eller håll kvar fingret på en kolumnrubrik för att ändra kolumnens bredd eller plats utan att dra.
- När en post är öppen bredvid en lista kan du högerklicka eller hålla kvar fingret på kanten mellan dem. Med tangentbordet
  går du till kanten och trycker på Retur. Skriv bredden i pixlar och välj **Spara**.

## Hur tillgängligt är Scope?

[Organisation] bedömde tjänsten den [datum] mot lagen om tillgänglighet till digital offentlig service och [tillämplig standard].
[Ange i vilken utsträckning tjänsten uppfyller kraven. Beskriv och motivera eventuella undantag.]

- Vid kraftig förstoring kan du ibland bara se en kolumn i taget på en tavla. Öppna samma uppgifter som en lista om du vill jämföra
  dem utan att flytta dig mellan kolumner.
- När du utformar ett utskick skalas brevet ned för att få plats. Några knappar blir då mycket små. På en smal skärm var en varning
  för en saknad länk bara 19 pixlar bred. Du kan i stället välja delen i brevet och fylla i **Länk** i inställningarna för den
  delen.
- I långa listor visas bara en del av raderna åt gången. Webbläsaren angav det totala antalet rader när vi provade. Vi har inte
  kontrollerat att det går att läsa hela listan i följd med en skärmläsare. Du kan korta listan genom att söka eller filtrera.

## Så här granskade vi

Den 28 december 2026 gjorde utvecklarna av Scope en egen granskning av webbgränssnittet med påhittade uppgifter. De använde [WCAG 2.2, nivå A och AA](https://www.w3.org/TR/WCAG22/) som checklista. De provade flera versioner efter hand som fel rättades. Granskningen visar inte att alla krav är uppfyllda.

Utvecklarna granskade 74 sidor och postvyer i Chromium vid 390, 950 och 1440 CSS-pixlars bredd i både ljust och mörkt läge. De
använde axe-core 4.10.3, granskade webbläsarens tillgänglighetsträd och provade med tangentbord, mus och pekskärm. De provade också
några dialogrutor, ökade avstånd i texten och förstorade sidorna till 200 och 400 procent. För vissa färgkontraster och tryckytor
kunde axe inte avgöra om kraven var uppfyllda.

Med minskad rörelse låg värdet i ett diagram kvar när pekaren flyttades från stapeln till texten ovanför. När stapeln hade
tangentbordsfokus visade Esc diagrammets rubrik igen. Samma kund gick att läsa i både stående och liggande läge.

Med enbart tangentbord öppnade utvecklarna en kund, skrev en anteckning, bockade av en uppgift och svarade på ett mejl. Webbläsaren
förmedlade en bekräftelse efter varje ändring. Vad en viss skärmläsare läser upp kan skilja sig åt.

Granskningen omfattade inte alla kombinationer av webbläsare och hjälpmedel, alla filer och meddelanden från användare eller den
externa inloggningstjänsten. [Ange vilken version ni använder, vem som granskade den, med vilken metod och vilka delar som
utelämnades.]

Redogörelsen skrevs den [datum] och uppdaterades senast den [datum].
