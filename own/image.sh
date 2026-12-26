#!/bin/bash
# Builds the image of a server of one's own and tries it the way README.md tells a stranger to: it starts with a word and an address, a link lets the
# first colleague in, it is copied, and another one goes on with what this one has left. What is said here goes to `docker build`.
set -euo pipefail
cd "$(dirname "$0")/.."
name=scope-tried-$$ jar=$(mktemp) word=$(openssl rand -hex 32) port=$((20000 + RANDOM % 9000)); at=http://localhost:$port
trap 'docker rm -f $name >/dev/null 2>&1; docker volume rm $name >/dev/null 2>&1; docker rmi $name >/dev/null 2>&1; rm -f "$jar"' EXIT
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
page=$(curl -fsS $at/objects/companies); grep -q 'id="root"' <<< "$page"
curl -fsS -o /dev/null -w '%{content_type}\n' "$at$(grep -oE '/assets/[^"]+\.js' <<< "$page" | head -1)" | grep -q javascript && echo "ok   the screens are there"
docker exec $name scope copy /data/copy.db && echo "ok   it is copied while it stands"
docker stop -t 30 $name >/dev/null; [ "$(docker inspect $name --format '{{.State.ExitCode}}')" = 0 ]; docker rm $name >/dev/null
starts; me | grep -q '"roles":\["owner"\]' && echo "ok   another one goes on with what it has left"
