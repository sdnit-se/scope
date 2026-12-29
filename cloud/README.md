# Scope at Cloudflare

One command brings a company there, and every new version of it: [`./deploy`](../deploy). It says itself what it can do when it is started without a word.

| What | Where it is | What it does |
|---|---|---|
| The screens | static files, in every city | Given out at `/next/`. `./deploy NAME pages WORKER` has another Worker of the account give the pages outside it. |
| [`door.js`](door.js) | a Worker, in the city of whoever asks | Takes a body whole before the object hears of it, pours files between the browser and R2, turns away whoever asks for too much, and asks again when the object has just begun anew. |
| [`rim.js`](rim.js), [`main.js`](main.js) and the program | one object for each company, in the EU | All of Scope with its database. It sleeps when nobody asks, and one alarm wakes it for whatever is due. |
| [`run.js`](run.js) | a Dynamic Worker for each program, made by the object and thrown away | A program that an agent sends with `scope_run`. It has no network and nothing of ours but the calls it makes, and each of those comes into the object as a call of the agent itself. Only the paid plan has it, and a server of one's own has no such tool. |
| `NAME-files` | R2, in the EU | What people have sent, in parts of 1 MB. |
| `NAME-copies` | R2, in the EU | A copy of the whole database each night, packed and sealed, and each file once. |

## By hand

An account with the paid plan (5 dollars a month for all companies in it) and R2 switched on, and one press on "Allow" for `cf auth login`. Without a domain a company is `NAME.SOMETHING.workers.dev`.

- **A domain in that account**: `./deploy home example.org --account "Example AB"`, once. Each new company is `NAME.example.org` from then on, with its certificate, and nobody does anything for it.
- **A name that lies with somebody else**, such as `crm.example.com`: `./deploy NAME name crm.example.com` says which two records prove that it is yours. When they are there it has its certificate, and still leads where it led. Then `./deploy NAME --address https://crm.example.com`, and at last the CNAME that it names.
- **A company has one address that is its own**, since sessions, links in letters and Google's way back hang on it. Any other (`--also`) leads there.
- **Signing in with Google**: a client of the kind "web application" at Google, with `https://ADDRESS/auth/google/redirect` as its way back, and its number and secret in the setting `google.client`. Until then `./deploy NAME in EMAIL` lets somebody in.
- **Letters**: a key at Amazon that may send them, in the setting `mail` as `https://KEY@email.eu-north-1.amazonaws.com`, and Amazon's yes to sending to anybody, which a person there gives within a day or so.
- **Copies outside of Cloudflare**: `./deploy NAME abroad BUCKET PROFILE`, once.

`~/.config/scope/NAME.json` has the word that everything is sealed with. Without it neither the sealed fields nor a copy can be opened, by anybody. Keep it somewhere else too, where neither Cloudflare nor Amazon is.

## When something has gone wrong

| | |
|---|---|
| A new version is bad | `./deploy NAME back`. One that does not answer goes back by itself. |
| `./deploy` is refused by a version from before 29 December 2026 | `SCOPE_DOOR_BEFORE=1 ./deploy NAME …`, as when that one is replaced, and never otherwise: it shows a token that such a version takes for ever |
| Somebody has spoiled much | `./deploy NAME undo 2026-12-25T10:00:00Z`: all of it as it was at any moment of the last 30 days. It says how to take that back. Whoever has left since, or had a role or a key taken from them, stays out. Not to the first two minutes of an object, also not of one that a copy was just put into. |
| The object itself is lost, or older than that | `./deploy NAME restore`: the newest copy goes into a new object, and then everybody is sent there. The old one stays. |
| The whole account is lost | In another one, with the word from `NAME.json`: `SCOPE_SECRET=… ./deploy NAME --account "…"`, `aws s3 sync s3://BUCKET/NAME FOLDER`, `./deploy NAME bring FOLDER`. If other screens stood beside the new ones, put them there too and say so before `bring`, with `./deploy NAME pages WORKER`: without them the new ones are everybody's. |
| Is all well? | `./deploy NAME look` says so, and ends with 1 when somebody should see to something. A timer on another machine can ask it. |

The copy of each night is made at one moment, for which whoever writes waits a second or so. Every copy stays for a week, then one a week for a month. Once a week one is put back into an empty object by itself, and `copy.tried` says when.
At Amazon each of them lies for a month, sealed, and the files with them. The key that is kept here can only add to it, so nobody who breaks in here can read or spoil it. A file that was erased leaves the copies here after 31 days and those at Amazon within 37. The key to somebody's Gmail that was erased when they disconnected or left lies sealed in them for as long.
A company that leaves Cloudflare takes along what lies in `NAME-copies`: a server of one's own reads it as its own folder of copies. What was fetched from Amazon it does not read, since the files are sealed there too, and only `./deploy NAME bring` opens them.

## What Traefik did, and who does it now

| | |
|---|---|
| The certificate, and HTTPS alone | Cloudflare, by itself. `door.js` leads from `http:` to `https:` and says HSTS. |
| How much one address may ask for | `EACH` and `STRANGERS` in [`config.ts`](config.ts), counted in each city by itself. |
| How large a call may be, and that a slow line holds nobody up | `door.js`: 1.25 MB, taken whole before the object hears of it. |
| Asking again while a new version starts | `door.js`, four times within two seconds, by the name that the call has, so that nothing is done twice. |
| The addresses of what is no longer there | the program itself (`server/old`). |
| Whose address it is that asks | Cloudflare says it, `door.js` passes it on, and what a stranger writes in its place is thrown away. |

## What leaves the EU

The object and both buckets are made with `jurisdiction: eu`: what is kept is kept in the EU, and Scope's own work is done there. That is what we can have without a contract of our own. Said plainly, what remains is this:

- **The line is opened in the city of whoever asks.** Somebody in Oslo or New York has their request decrypted there, by `door.js`, which passes it on and keeps nothing. Only Cloudflare's Enterprise contract lets one keep that in the EU too.
- **Cloudflare's own figures and our log** may lie anywhere. Therefore what Cloudflare would write of each request is off, and our own lines have the id of a colleague and never a name, an address or what somebody wrote. Cloudflare itself still knows from which address somebody asked and when.
- **The program and its words** (`SCOPE_SECRET`) lie in all of Cloudflare's cities, sealed.
- **Cloudflare is an American company**, with what that means for who may ask it for something. Whoever minds that runs the same program on a server of their own.
- Letters go by Amazon in Stockholm. Google, Kleer and the model that sorts mail are asked as before, wherever they are.

## What it costs

Dollars a month without tax, from Cloudflare's pages of 23 December 2026. **Measured** is what we counted ourselves, on the real one or in its runtime here; the rest is reckoned from it and says so.

| | A company of 9 | One of 100 | One that nobody uses |
|---|---|---|---|
| Calls to the object, first million free, then 0.15 for each | 0.3 million (reckoned: 1,200 a day for each who works, and the timers): 0 | 3.3 million: 0.45 | 0 |
| Awake, 400,000 GB-s free, then 12.50 for a million | some 2,300, half of it a night with the bookkeeping: 0 | 25,000: 0 | 0 |
| Rows read, 25 thousand million free | 0.3 thousand million: 0 | 8 thousand million: 0 | 0 |
| Rows written, 50 million free, then 1.00 for each million | 0.4 million (an act 2 rows, a record 5, a line of history 4, measured): 0 | 4 million: 0 | 0 |
| Kept in the database, 5 GB free, then 0.20 a GB | 0.2 GB: 0 | 2.5 GB: 0 | 0 |
| Files and copies in R2, 10 GB free, then 0.0185 a GB | under 1 GB: 0 | 8 GB: 0 | 0 |
| The Worker, 10 million calls free, then 0.30 for each | 0 | 0 | 0 |
| Programs that agents send, 1,000 a month free, then 0.002 each | 1,000 (reckoned: five a working day for each of nine): 0 | 10,500: 19.00 | 0 |
| The screens | 0 | 0 | 0 |
| Letters by Amazon, 0.10 for a thousand and 0.12 for a GB of what they carry | 1,000: 0.10 | 11,000: 1.10 | 0 |
| The paid plan, once for the whole account | 5.00 | 5.00 | 5.00 |
| **Together** | **5.10** | **25.55** | **5.00**, and nothing for each further one |

- **Several companies in one account share the 5 dollars.** A hundred like the first would be some 20 dollars together, 20 cents each: most of that for the Worker's calls (6), the calls to the objects (4.35) and what is kept (3).
- **The 1,000 programs a month are for the whole account too**, and a program costs nothing else by itself: its calls are no requests to the object, and their rows are counted like any others. Measured on the real one on 26 December 2026: 200 calls of a program took some 10 ms.
- **What would cost most is an object that is kept awake.** One that never sleeps is 324,000 GB-s, which the first company has free and every further one pays 4 dollars a month for. So windows listen by a WebSocket that sleeps too, and nothing asks every few seconds.
  After that come rows: whoever counts all of a table to show a number reads all of it each time.
- **The free plan** has the same for a day: 100,000 calls, 5 million rows read, 100,000 written, 1 GB for a company. A small company fits in, but on a day when it has used up its rows it cannot be opened until midnight UTC, not even to read, and it takes days to move in with
  what it has. Whether an object may reckon there for longer than 10 ms in a call is **not known**: their pages contradict each other, and we have not tried it. So it is for trying Scope, not for working in it.
- **A small server of one's own** that runs the same program with a SQLite file: 5.99 euro a month at Hetzner for 2 processors and 4 GB, and from 1.10 for its backups (their page, 25 December 2026, without tax; it was sold out that day). It costs about the same and carries more.
  What it costs beside is somebody who keeps it up to date, and it stands in one place without another that takes over.
- **Cloudflare sends letters too**: 3,000 a month are in the plan, then 0.35 for a thousand. A new company would be spared an account at Amazon and the wait for their yes. We stay with Amazon, since it is in Stockholm and says what became of each letter, and Cloudflare calls its own
  a beta, for letters that somebody waits for and not for mailings, with a limit for each day that begins low.
