# Scope

Scope is a CRM. The server is in [server/](server), written in Blood, and the screens are in [front/](front), written in React. Each area, such as
mail or recruitment, is a folder in both.

- `./start company` starts it with an invented company and says how to get in. It stands as a server of one's own, or with `object` as at Cloudflare. It needs Blood and Bun, and Node for the object.
- `./start company -- front/look.ts /objects/companies` shows a page and leaves pictures in `.look/`. With `--wide 390` it is a phone.
- `./try server/mail` tries one area of the server, and `./try` all that has changed.
- `./try at '2026-12-31 23:50' server` tries it as if it were then, and `./start company -- at '2027-01-04 08:00'` takes a Scope that stands to another time.
- `front/check.sh` tries the screens.

## Where it comes from

Scope began as Shebang's fork of [Twenty](https://github.com/twentyhq/twenty), the open-source CRM, at its version 2.54.0. The server, `move` and
`stand` are written anew. The screens in `front/` still hold much of Twenty's code, changed by Shebang since November 2026. All of that history, up to
December 2026, is in [scope-fork](https://github.com/sdnit-se/scope-fork).

Scope is offered to everybody under Twenty's licence, [AGPLv3 with the exceptions it lists](LICENSE). It holds none of the files that Twenty sells under
its Enterprise licence, and what replaces them was written from what they are to do and never from the files. The logos, partner badges and photographs
of Shebang, AWS and TD SYNNEX are not under that licence. Scope is not affiliated with Twenty.com or endorsed by it, and "Twenty" is
[their trademark](.github/TRADEMARK.md).
