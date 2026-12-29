# What is encrypted, and with what

For whoever runs Scope or reviews it. It says what the code did in December 2026, and [`scripts/audited.py`](../scripts/audited.py) holds each branch to the first table.

## What does the work

| | SHA-256, SHA-1, HMAC, AES-256-GCM, comparing | Random bytes | TLS |
|---|---|---|---|
| Server of one's own | OpenSSL 3 of the image or the system ([crypto.blood](../server/base/crypto.blood)) | `getentropy` of the system | Out: OpenSSL, 1.2 or later, certificate and name checked ([openssl.blood](../own/openssl.blood)). In: none. Whatever stands before it has to |
| Cloudflare | `node:crypto` of its runtime ([rim.js](../cloud/rim.js)) | `crypto.getRandomValues` | Cloudflare's, both ways |
| Browser | `crypto.subtle`, which there is over HTTPS alone | `crypto.getRandomValues` | The browser's |

Blood's own cryptography is not audited, and protects nothing here. What still uses it names things that are no secret, and the check has each place with its reason.

## What is encrypted

- **In the database, only the fields that hold a secret**: the secret of a setting, keys to Gmail, what a phone's app knows, confidential notes, what a letter says, and what a model has answered. All else, such as customers, mail and notes, lies there in the clear, and so do files. Encrypt the disk.
- **Copies**: each page of the database is packed and sealed, on every platform. Files among the copies beside Scope are as they were. **At Amazon the files are sealed too.** Open there are names, sizes, times, and `whole`, which has the number of pages and bytes.
- **Jobs** lie in the clear. A secret that one needs stands sealed in it.

## Keys

All of them come from one word, `SCOPE_SECRET`. `./deploy` draws it, and on a server of one's own `openssl rand -hex 32` does. Scope asks for 32 characters and cannot see whether they were drawn: a sentence of 32 letters can be guessed by whoever has the database.

- A key is `HMAC-SHA256(key: its use, data: the word)`, one each for sealed fields, signs, ids, copies, and what the word is known by ([vault.blood](../server/base/vault.blood), [nightly.blood](../copies/nightly.blood)). That is the first half of HKDF with the use as salt, and not HKDF as RFC 5869 has it.
- Links by hand and `/hands` use the word itself as the key of an HMAC.
- Sealing is AES-256-GCM with 12 random bytes as nonce, bound to its field and record, or its use. One key does for all fields, cookies on the way in, links in letters and codes for agents. Nobody counts how often: random nonces are good for some 4 billion.
- With another word, and the old one as `SCOPE_SECRET_BEFORE`, all fields are sealed again. Copies from before open only with the old word. The key for ids stays, and lies in the database in the clear: it also signs the links that measure clicks.

## Our own protocols on top

| | |
|---|---|
| Sessions and keys | 32 random bytes, or 43 letters thrown in the browser. The database has the SHA-256. A session has an end from the beginning. An agent's token has none, and ends by not being used, or when somebody ends it |
| Signing in | Google, with state, nonce and PKCE of their own for each window, made from a sealed cookie and from what the state carries sealed. That cookie says which step it is good for, leads to one session, and is over when somebody begins again. The signature on Google's answer is not checked, since it comes straight from Google over TLS |
| Second factor | RFC 6238 with SHA-1, six digits, half a minute either way, each code once. After some wrong ones they wait a while, and after more until the next day. That is counted for each browser that has come in before, and together for all others, of whom the colleague is told |
| Agents | OAuth with PKCE. The code is sealed and not stored, and counts once. With the token it is told whether it may do what its person may (`acts`) or only look (`looks`). What it asks for itself decides nothing |
| Links in letters | Sealed, and each has an end. An invitation has a link that opens nothing by itself. The way out of mailings is an HMAC, found again by its hash, and never ends |
| Links by hand | HMAC over who and until when: an hour, or as many as `./deploy` is told. It can be used again until then |
| `/hands` at Cloudflare | HMAC over the question, its body and until when. It ends after 30 seconds, and each command is done once. One to a file in R2 can be asked again until then |
| Forms, Resend | HMAC-SHA256 over time and body, five minutes either way |
| Reports from Amazon, news from Gmail | A word in the address, and no look at their signatures |
| To Amazon | Signature Version 4, held against the examples in its documentation |

Where only a hash of an address is kept, it is SHA-256 without a key: whoever has the database can try addresses against it. How many letters went to somebody outside is counted by an HMAC of their mailbox instead, and forgotten after ten days.

## How long it holds, and why

The numbers stand in [lasts.blood](../server/base/lasts.blood), and a test holds this table and [door.js](../cloud/door.js) to them. What has been given out keeps the end that it was given. The two for what lies unused count for everybody at once.

| | | What it decides | Why just that |
|---|---|---|---|
| `SESSION_DAYS` | 90 | The longest that a session lasts, however much it is used | Sellers have Scope open all day on a computer and a phone, and sign in to each of them four times a year. A browser that is stolen and lies unused is shut by the 25 days below, and whoever has to sign in meets Google with its own second factor. Against somebody who goes on using a stolen one there is this end, and the colleague who ends it in the list of their browsers. [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html#aal1reauth) recommends 30 days for its first level, and we go past that so that nobody has a new chore |
| `SESSION_UNUSED_DAYS` | 25 | A session that nobody uses | Three weeks off with the weekends around them are 24 days from the last morning to the first one back. A computer that has been forgotten for longer lets nobody in |
| `AGENT_UNUSED_DAYS` | 45 | An agent that nobody uses | One for the books runs once a month, and may be two weeks late. One that runs once a quarter is let in anew each time |
| `USED_MINUTES` | 10 | How often at the most it is written down that a way in was used | Each time is a row written, for every colleague all day long. It makes the two above ten minutes shorter at the most, and is well under the half hour that tells one visit from the next |
| `ENDED_DAYS` | 60 | How long a way in can be seen that has ended | Whoever comes back from three weeks off has more than a month to find that somebody was in as them, and from where. After that an address and a browser would be kept for nobody |
| `ON_THE_WAY_MINUTES` | 10 | From the button until Google has answered, and once more until the second factor is given | It is enough to fetch a phone from another room, and what NIST gives for a code that was sent to somebody. A computer that is left half way is shut when the next one sits down |
| `WRONG_CODES` | 5 | How many wrong codes one browser may give, or all strangers together, before they wait | Somebody who mistypes needs two or three. The fifth from a stranger also has the colleague written to |
| `WRONG_CODES_MINUTES` | 10 | For how long wrong codes count, and so how long they wait. Whoever was on the way in begins again at Google then, since that is over too | A program gets nowhere with five in that time, and somebody who has read the wrong line in their app still waits instead of giving up |
| `WRONG_CODES_A_DAY` | 20 | How many wrong ones in a day | This is what holds a guesser back. Three codes in a million are good at any time, so 20 a day for a whole year come in with a chance of 2.2 in a hundred, after getting past Google, and with a letter to the colleague each day |
| `RECOVERY_MINUTES` | 10 | A code for a colleague who has lost their phone | It is read to them and typed in at once. [NIST](https://pages.nist.gov/800-63-4/sp800-63b.html#recovery) has ten minutes for one that is said over the phone |
| `NEW_SECOND_MINUTES` | 15 | The square that a new app is shown. Whoever sets one up on the way in has this time besides that for one step, counted from Google or from the recovery code, however often they are shown a square | It is enough to get an app and open it. Whoever takes longer gets a new one |
| `KNOWN_BROWSER_DAYS` | 365 | For how long a browser that somebody has come in with is told from those of strangers | It opens nothing. It only has their own mistakes counted apart, so that nobody who guesses can shut them out, also after a year of leave |
| `INVITATION_DAYS` | 21 | An invitation | It opens nothing without the Google account for that address, so it can wait until somebody is back from three weeks off. An address that was written wrong does not stay open for longer |
| `NEW_ADDRESS_MINUTES` | 30 | The link to a new address of one's own | Whoever asked sits and waits, and the half hour is for a letter that is slow. The link moves a colleague's way in, so it is not to lie about in a mailbox |
| `DOMAIN_DAYS` | 5 | The link that proves a domain | It goes to somebody else, who has to pass it on: asked on the day before Easter, it is still good on the day after. It counts for the colleague who asked and nobody else |
| `LETTERS_DAYS` | 10 | For how long letters to people outside are counted: invitations, the links for a new address and a domain, and that an address was changed. They count whatever becomes of them here | Whoever has reached one of the two limits below waits this long at the most. It is longer than a week, so that nobody begins anew every Monday |
| `LETTERS_TO_ONE` | 6 | How many of them one mailbox outside may get, however its address is written | An invitation, and "send again" five times for somebody who does not find it. A stranger who never asked for any is not bothered more than that |
| `LETTERS_IN_ALL` | 300 | How many may go outside in all | An office of 200 is invited at once, and every second one once more. A stolen session cannot spoil the good name of our address with more |
| `ADDRESSES_A_DAY` | 5 | How many letters somebody may ask for in a day to a new address of their own | Nobody has more addresses than that to try, and it leaves the invitations of others alone |
| `AGENT_READ_MINUTES` | 10 | What an agent says of itself at its own address, until somebody has said yes | It is enough to read the page and ask a colleague. After that it is read there anew, so what the agent has taken back counts |
| `AGENT_CODE_SECONDS` | 60 | From yes on the page until the agent fetches its token | A program comes at once, so the minute is for a slow line. [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749#section-4.1.2) has ten minutes as the most |

With a second factor NIST speaks of its second level, and there wants somebody to sign in every day and after an hour's pause. We do not do that: people who have Scope open all day would give codes so often that they no longer look at who asks.

## What nobody has audited

Scope itself, with everything under "Our own protocols"; Blood, its compiler and its HTTP server; and the lines that hand bytes to the libraries above. We have had no review made of those libraries either, and rely on theirs.
