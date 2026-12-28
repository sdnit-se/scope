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
| Sessions and keys | 32 random bytes, or 43 letters thrown in the browser. The database has the SHA-256. A session lasts 180 days, or 30 unused, and an agent's token 60 unused |
| Signing in | Google, with state, nonce and PKCE made from a sealed cookie of 15 minutes. The signature on Google's answer is not checked, since it comes straight from Google over TLS |
| Second factor | RFC 6238 with SHA-1, six digits, half a minute either way, each code once. Ten wrong ones, and they wait a quarter of an hour; twenty, and they wait a day. That is counted for each browser that has come in before, and together for all others, of whom the colleague is told |
| Agents | OAuth with PKCE. The code is sealed and not stored, lasts 5 minutes and counts once |
| Links in letters | Sealed, for an address an hour, for a domain seven days. The way out of mailings is an HMAC, found again by its hash, and never ends |
| Links by hand | HMAC over who and until when: an hour, or as many as `./deploy` is told. It can be used again until then |
| `/hands` at Cloudflare | HMAC over the question, its body and until when. It ends after 30 seconds, and each command is done once. One to a file in R2 can be asked again until then |
| Forms, Resend | HMAC-SHA256 over time and body, five minutes either way |
| Reports from Amazon, news from Gmail | A word in the address, and no look at their signatures |
| To Amazon | Signature Version 4, held against the examples in its documentation |

Where only a hash of an address is kept, it is SHA-256 without a key: whoever has the database can try addresses against it.

## What nobody has audited

Scope itself, with everything under "Our own protocols"; Blood, its compiler and its HTTP server; and the lines that hand bytes to the libraries above. We have had no review made of those libraries either, and rely on theirs.
