# How Scope looks and speaks

Scope is a calm tool for people who talk to people. White or near-black, one typeface, as few words as it takes, and colour only where it says something.

## The logo

Two speech bubbles, theirs to the left and ours to the right, and what comes of it where they meet. It stays as it is drawn in `part/signs.svg`, never smaller than 20 pixels, with half a bubble of room around it.

## Colours

A page is grey, and colour is a word in it. Each means one thing everywhere, and what means nothing has none: no coloured letters for companies, no coloured faces, no coloured ground under where one is.

| Role | Day | Night | For |
|---|---|---|---|
| `outside` | `#f6f8fa` | `#010409` | The side, a lane, and what is around a page |
| `sheet` | `#ffffff` | `#0d1117` | The page |
| `near` | `#ffffff` | `#151b23` | Cards, fields, menus |
| `point`, `press`, `chosen` | `#eef1f4`, `#dfe4ea`, `#e4e9ee` | `#212830`, `#2f3742`, `#2a323c` | Pointed at, pressed, and where one is |
| `line`, `edge` | `#d1d9e0`, `#bcc4cd` | `#2b323b`, `#3d444d` | Between things, and around them |
| `ink`, `soft`, `faint` | `#0d1117`, `#48515c`, `#535c67` | `#f0f6fc`, `#b8c1cb`, `#a1abb6` | What one reads, what says less, what is there if one looks |
| `act` | `#0969da` | `#1f6feb` | Blue: the one press that a page is for, a link, a tick, what has the keyboard, and what is new |
| `good` | `#116b2c` | `#3fb950` | Green: won, hired, yes |
| `late` | `#b3141f` | `#ff7b72` | Red: late, wrong, or gone for good |

Where one is has a grey ground and the ink of what one reads. How far something has come is grey until it is won. By night things get lighter the nearer they are, and each has an edge that is seen. Nine hues are there for what people choose colours for themselves, and seven for charts, always in the same order: a colour follows the thing and not its rank, and what is one thing in steps has one colour. The logo keeps its own.

The roles stand in `web/css.blood`, once by day and once by night, and no other file names a colour. `web/css_tests.blood` holds what one reads to 7 : 1 on every ground, everything else that is written to 4.5 : 1, and what is only a shape to 3 : 1.

## Letters

Inter, in 12, 14, 16 and 20 pixels, 400 for text, 500 for what is pressed and 600 for names and headings. Keep normal spacing at 12 pixels. At 14, 16 and 20 pixels use −0.006, −0.011 and −0.017 em respectively. Only numbers aligned at the right of a column use tabular figures. 11 is for initials alone. Never capitals for effect.

## Shape and room

Squares are squircles where the browser can draw them, and rounded where it cannot: companies, cards, fields, menus, dialogs, a chosen row. People are circles. What is pressed and stands by itself is round at its ends. Lines separate, and a shadow lies only under what floats. What is filled has a little light on its upper edge and gives when it is pressed.

Room comes in 2, 4, 6, 8, 12, 20 and 32. What belongs together stands 8 apart, groups 20. A row is 36, and 40 for a finger.

## Less

Nobody reads all that.

1. **One thing, one line.** Nothing wraps but a text that somebody reads. It is cut with "…" and whole when it is opened.
2. **What is done to a row is a sign**, and comes in the place of the date when it is wanted. By finger it stands in the row that is opened. Every sign has its name for whoever does not see it, and for a pointer that rests.
3. **Words on a button** where there is one such button on the page, or where a sign would be a riddle.
4. **Seen, not said.** A state is a dot, how far something has come is a bar, who is a face, when is short, late is red.
5. **No sentence that explains.** What stays: what went wrong and what to do, the question before something final or something that goes to people, what one has to do and is told nowhere else. One short sentence each.
6. **No box around one line**, no frame in a frame, no second toolbar. At most four things in a row.

The words that are left are plain English in sentence case. A button is a verb and what it does it to. The same thing has the same name everywhere, and what gets a new name is still found by its old one (`part/before.blood`). Swedish is just as short.
