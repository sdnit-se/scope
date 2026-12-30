# Scope

A CRM in one program and one SQLite file. It runs at Cloudflare or on a server of your own, and is written in [Blood](https://github.com/anomalyco/blood).

## Try it

With an invented company in it. Needs Blood, [Bun](https://bun.sh) and `clang lld brotli`.

```sh
git clone --depth 1 https://github.com/sdnit-se/scope && cd scope && ./start company
```

## Run it

```sh
docker build -t scope -f own/Dockerfile https://github.com/sdnit-se/scope.git
head -c 32 /dev/urandom | base64 > scope.word
docker run -d --name scope --restart unless-stopped -p 127.0.0.1:8791:8791 -v scope:/data \
  -e SCOPE_SECRET="$(cat scope.word)" -e SCOPE_ADDRESS=https://crm.example.com scope
docker exec scope scope link you@example.com
```

The link makes you the owner. Put HTTPS in front, and keep `scope.word` and `/data/copies` somewhere else too: with both, `scope put-back NAME` and `scope files-back` bring everything back.

When Scope runs on your own server, outgoing HTTPS needs TLS 1.3. Scope checks the host name against the certificate and trusts the system’s roots. Set `SSL_CERT_FILE` to use a PEM bundle instead.

## Licence

[AGPLv3 with exceptions](LICENSE). Scope began as a fork of [Twenty](https://github.com/twentyhq/twenty) 2.54.0 and is not affiliated with Twenty.com.
