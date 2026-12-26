# docker build -f own/Dockerfile -t scope . at the top of the repository, and own/image.sh tries what comes of it. Scope whole for a server of one's own: the program with SQLite in it, and the
# screens. All that it keeps lies in /data.
FROM docker.io/library/debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979 AS program
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates clang-19 curl git libc6-dev libssl-dev lld-19 \
    && rm -rf /var/lib/apt/lists/*
ENV BLOOD_CC=clang-19 BLOOD_VERSION=0.0.23 BLOOD_SHA256=22bc7b4896607dfc0d69dab91db54416b94367b81646e77d12054f682866ec9a
RUN curl -fsSL --retry 5 --retry-all-errors -o /tmp/blood.tar.gz "https://github.com/anomalyco/blood/releases/download/v$BLOOD_VERSION/blood-$BLOOD_VERSION-linux-x86_64.tar.gz" \
    && echo "$BLOOD_SHA256  /tmp/blood.tar.gz" | sha256sum -c - \
    && mkdir /opt/blood /out /data \
    && tar -xzf /tmp/blood.tar.gz -C /opt/blood \
    && rm /tmp/blood.tar.gz
ENV PATH=/opt/blood:$PATH
WORKDIR /src
COPY . .
RUN blood pkg fetch
RUN blood build own.main --release --symbols -o /out/scope && /out/scope types > /out/scope.ts

FROM docker.io/library/node:26.12.1-trixie-slim@sha256:94816674c62774da0d099a947bf4613b9e1972a2733abd0d0cd80e795f8411d0 AS screens
COPY --from=docker.io/oven/bun:1.4.4@sha256:1d22548f177f4ff38e0c15baa3c2c46c6c2060ba2d1bc573bb4720b407548f1d /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /src/front
COPY front .
RUN bun install --frozen-lockfile
COPY server/client /src/server/client
COPY --from=program /out/scope.ts /src/server/client/scope.ts
RUN bun run build

# It has OpenSSL 3 and the certificates of the world, and nothing else that could be run.
FROM gcr.io/distroless/base-debian13:nonroot@sha256:90ec1ffea069bc956aefca8e868eaf22db7126950e25fc63913c07a5c518ec75
COPY --from=program /out/scope /usr/local/bin/scope
COPY --from=screens /src/front/build /srv/front
COPY --from=program --chown=65532:65532 /data /data
ARG SCOPE_REVISION=
ENV SCOPE_LISTEN=0.0.0.0:8791 SCOPE_FRONT=/srv/front SCOPE_DATABASE=/data/scope.db SCOPE_FILES=/data/files SCOPE_COPIES=/data/copies SCOPE_REVISION=$SCOPE_REVISION
USER 65532
VOLUME /data
EXPOSE 8791
ENTRYPOINT ["/usr/local/bin/scope"]
CMD ["serve"]
