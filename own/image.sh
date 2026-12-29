#!/bin/bash
# Builds the image of a server of one's own and tries it the way README.md tells a stranger to: it starts with a word and an address, a link lets the
# first colleague in, it is copied, another one goes on with what this one has left, and one with nothing but the copies stands again. What is said here goes to `docker build`.
set -euo pipefail
cd "$(dirname "$0")/.."
name=scope-tried-$$ work=$(mktemp -d); jar=$work/jar word=$(openssl rand -hex 32) port=$((20000 + RANDOM % 9000)); at=http://localhost:$port
trap 'docker rm -f $name >/dev/null 2>&1; docker volume rm $name >/dev/null 2>&1; docker rmi $name >/dev/null 2>&1; rm -rf "$work"' EXIT
docker build "$@" -q -f own/Dockerfile --build-arg SCOPE_REVISION=tried -t $name . >/dev/null
starts() {
  docker run -d --name $name -p 127.0.0.1:$port:8791 -v $name:/data -e SCOPE_SECRET="$word" -e SCOPE_ADDRESS=$at -e SCOPE_OUTSIDE=nowhere $name >/dev/null
  for _ in $(seq 300); do curl -fs -o /dev/null $at/readyz && return; sleep 0.1; done; docker logs $name; exit 1
}
me() { curl -fsS -b "$jar" -H "origin: $at" -H 'content-type: application/json' --data '{"steps":[{"do":"me"}]}' $at/do; }
starts
[ "$(curl -fsS $at/version)" = '{"revision":"tried"}' ]
curl -fsS -c "$jar" -o /dev/null "$(docker exec $name scope link you@example.com)"
me | grep -q '"roles":\["owner"\]' && echo "ok   whoever opens the first link owns the company"
page=$(curl -fsSL -w '%{url_effective}' $at/objects/companies); grep -q 'id="page"' <<< "$page"; [[ $page == *"$at/next/old/objects/companies" ]]
curl -fsS -o /dev/null -w '%{content_type}\n' "$at/next/$(grep -oE '[a-z0-9.]*host\.js' <<< "$page" | head -1)" | grep -q javascript && echo "ok   the screens are there, and every other address leads to them"
curl -fsS $at/logo | grep -q '<title>Scope</title>' && echo "ok   and the mark of Scope at the door"
copy=$(docker exec $name scope copy); echo "ok   it is copied while it stands"
docker stop -t 30 $name >/dev/null; [ "$(docker inspect $name --format '{{.State.ExitCode}}')" = 0 ]; docker rm $name >/dev/null
starts; me | grep -q '"roles":\["owner"\]' && echo "ok   another one goes on with what it has left"
docker cp -q $name:/data/copies "$work/copies"; docker rm -f $name >/dev/null; docker volume rm $name >/dev/null; docker create -q --name $name -v $name:/data $name >/dev/null; docker cp -q -a "$work/copies" $name:/data/; docker rm $name >/dev/null
for words in "put-back $copy" files-back; do docker run --rm -v $name:/data -e SCOPE_SECRET="$word" $name $words >/dev/null; done
starts; docker exec $name scope link you@example.com >/dev/null; docker exec $name scope in you@example.com >/dev/null && echo "ok   with the copies and the word alone it stands again"
