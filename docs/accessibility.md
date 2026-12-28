# Accessibility of Scope

[På svenska](tillganglighet.md)

> **For the organisation publishing this statement.** This example assumes a Swedish public body. Replace the bracketed fields with
> details of your service, including a link to an accessible feedback form. Test the version you run, its sign-in, your content and
> any local changes. List the barriers you find, why they occur and what people can do instead. Base your decision on those
> results. If you publish elsewhere, use the law and complaints route for your service. Remove this note before publication.
>
> See [Digg’s guide to accessibility statements](https://www.digg.se/kunskap-och-stod/digital-tillganglighet/skapa-en-tillganglighetsredogorelse) and the [European model statement](https://eur-lex.europa.eu/eli/dec_impl/2018/1523/oj).

[Organisation] runs Scope at [web address]. We want people to be able to work with customers, tasks and mail whether they use a
keyboard, a touch screen, a mouse or assistive technology.

## Get help or report a barrier

Use [our feedback form] or call [phone number]. You can also ask for information in another format or help completing a task. Tell
us which page you were on, what you wanted to do and how to reach you. Leave out customer details, messages and sign-in codes.

If we do not respond or you are dissatisfied with our response, you can [report a problem to the Swedish Agency for Digital Government, Digg](https://www.digg.se/tdosanmalan).

## What works in the tests

- Press Tab when the page opens to reach **Skip to content**. Press Enter to go past the menu. Use Ctrl K to find a person, a
  company or an action.
- To avoid commands triggered by a single letter, turn off **Character shortcuts** in **Keys** or **Look and language**.
- In a popup form, Tab moves between fields and buttons. Escape closes the form. In a menu of choices, Tab moves on.
- Use **Show table** for the values behind a chart. On a dashboard, the block menu can move a block or change its width. In
  **Arrange the menu**, press a handle to choose a move.
- Right-click or hold a column heading to change the width or order without dragging.
- To resize an open record, right-click or hold the divider beside the list. With the keyboard, focus the divider and press Enter.
  Type a width in pixels and choose **Save**.

## How accessible is Scope?

[Organisation] assessed this service on [date] against the Swedish Act on Access to Digital Public Services and [applicable
standard]. [State the level of compliance for this installation and any exemptions, with reasons.]

- At high magnification, a board may show only one lane at a time. To compare items without moving between lanes, open the same
  records as a list.
- The mailing designer scales the letter to the available space. This makes some controls very small. In one phone layout a link
  warning was only 19 pixels wide. Select the corresponding part of the letter and edit **Link** in its settings instead.
- Only a small part of a long list is drawn at once. The browser reported the full row count in the test. Reading continuously
  through a long list with a screen reader remains unverified. Searching or filtering can shorten the list.

## How we checked

The Scope team carried out an internal review of the web interface on 28 December 2026 using invented records. The review used [WCAG 2.2 levels A and AA](https://www.w3.org/TR/WCAG22/) as a checklist. The review covered several development versions as the team fixed problems. It did not establish full conformance.

The team examined 74 pages and record views in Chromium at 390, 950 and 1440 CSS pixels in light and dark modes. They ran axe-core
4.10.3, inspected the browser accessibility tree and tested keyboard, mouse and touch input. They also checked selected dialogs,
enlarged text spacing and browser zoom at 200% and 400%. Axe left some contrast and target size checks unresolved.

With reduced motion turned on, a chart kept its value while the pointer moved from a bar to its caption. With keyboard focus on
the bar, Escape restored the chart title. The same open customer remained available in portrait and landscape layouts.

Using only the keyboard, the team opened a customer, wrote a note, completed a task and replied to a message. The browser exposed a
confirmation after each change, including when the reply was queued. These checks do not establish what a particular screen reader
will announce.

The review did not cover every combination of browser and assistive technology, every file or message supplied by a user, or the
external sign-in provider. [Name the version you run, who checked it and how, and any parts left out of that assessment.]

This statement was prepared on [date] and last updated on [date].
