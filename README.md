# Scope

Scope is a CRM: customers and people, deals, mail, mailings, recruitment and invoices in one place, on a computer and on a phone, in Swedish and
English. The whole server is one program and one file of SQLite. It stands at Cloudflare for next to nothing, or on a server of your own, and it is
the same Scope in both.

## Look at it

With a whole invented company in it, on your own machine. It needs [Blood](https://github.com/anomalyco/blood), [Bun](https://bun.sh), Clang and the
headers of OpenSSL (`apt install clang libssl-dev`).

```sh
git clone https://github.com/sdnit-se/scope && cd scope
./start company
```

The first time takes some minutes, since all of it is built. Then it says where it stands, with a link for each colleague who works there. All of it
ends with Ctrl+C, and is there again the next time.

## On a server of your own

It needs Docker, and builds the image itself, which takes some ten minutes.

```sh
docker build -t scope -f own/Dockerfile https://github.com/sdnit-se/scope.git
openssl rand -hex 32 > scope.word
docker run -d --name scope --restart unless-stopped -p 127.0.0.1:8791:8791 -v scope:/data \
  -e SCOPE_SECRET="$(cat scope.word)" -e SCOPE_ADDRESS=https://crm.example.com scope
docker exec scope scope link you@example.com
```

The last line gives a link that holds for an hour, and whoever opens it first owns the company. Before the server stands whatever you have for HTTPS, such as
`caddy reverse-proxy --from crm.example.com --to 127.0.0.1:8791`. To see it on this machine alone, take `http://localhost:8791` for the address, and nothing
stands before it.

To try the [new screens](screens/README.md), sign in first, add your own sign-in address to the `screens.for` setting and open `/next/`.
Until you add an address, that page is closed.

- **Keep `scope.word`** somewhere else too. What is secret in the database is sealed with it, and nobody can open that without it.
- What is encrypted, with what, and what is not: [docs/cryptography.md](docs/cryptography.md).
- Everything lies in the volume `scope`: the database, the files, and a copy of both each night in `copies`. `docker exec scope scope copy` makes one now,
  while people work, and says its name. Keep that folder on another machine too.
- A new version is the same `docker build`, then `docker rm -f scope` and the same `docker run`. It brings its database along by itself.
- With `copies` and `scope.word` alone it stands again. Lay the folder into an empty volume as `/data/copies`, and before the first start:

```sh
docker run --rm -v scope:/data -e SCOPE_SECRET="$(cat scope.word)" scope put-back NAME
docker run --rm -v scope:/data -e SCOPE_SECRET="$(cat scope.word)" scope files-back
```

  When the old one still answers, `docker exec scope scope erased > gone` says who and what was erased since that copy. Say `files-back`, and then `restored`,
  with `docker run -i` and `< gone`, and it stays erased.

## At Cloudflare

First an account there: in its dashboard open "Workers & Pages" once, take the paid plan, 5 dollars a month for all companies in it, and switch on R2,
which costs nothing up to 10 GB. On your machine it needs Node 24 and `wasm-ld` (`apt install lld`) beside what is needed to look at it.

```sh
git clone https://github.com/sdnit-se/scope && cd scope
npm ci --prefix cloud && cloud/node_modules/.bin/cf auth login
./deploy crm --account "The name of your account"
./deploy crm in you@example.com
```

The last line gives a link that holds for an hour, and whoever opens it first owns the company.

- **Keep `~/.config/scope/crm.json`** somewhere else too. What is secret in the database is sealed with the word in it, and nobody can open that without it.
- A new version is `./deploy crm`, and `./deploy crm back` is the one before.
- Without an account `./deploy crm --here 8800` shows the same on your machine, with a link that lets you in.
- [cloud/README.md](cloud/README.md) has the rest: an address of your own, letters, copies, what it costs, and what to do when something has gone wrong.

## Accessibility

[Accessibility of Scope](docs/accessibility.md) describes the checks, known difficulties and ways to work around them. If you run Scope,
adapt the statement to your service. It is also available [in Swedish](docs/tillganglighet.md).

## Changing it

The server is in [server/](server), written in Blood, and the screens are in [front/](front), written in React. Each area, such as mail or
recruitment, is a folder in both. New screens in Blood are on their way in [screens/](screens), and nobody gets them yet.

- `./try server/mail` tries one area of the server, and `./try` all that has changed. `front/check.sh` tries the screens.
- `./start company -- front/look.ts /objects/companies` shows a page and leaves pictures in `.look/`. With `--wide 390` it is a phone.
- `./start company object` is the same company in Cloudflare's own runtime.
- `./start company -- at '2027-01-04 08:00'` takes a Scope that stands to another time, and `./try at '2026-12-31 23:50' server` the tests.

## Where it comes from

Scope began as a fork of [Twenty](https://github.com/twentyhq/twenty), the open-source CRM, at its version 2.54.0. The server is written anew. The
screens in `front/` still hold much of Twenty's code, changed since November 2026. All of that history, up to December 2026, is in
[scope-fork](https://github.com/sdnit-se/scope-fork).

Scope is offered to everybody under Twenty's licence, [AGPLv3 with the exceptions it lists](LICENSE). It holds none of the files that Twenty sells under
its Enterprise licence, and what replaces them was written from what they are to do and never from the files. Scope is not affiliated with Twenty.com or
endorsed by it, and "Twenty" is [their trademark](.github/TRADEMARK.md).
