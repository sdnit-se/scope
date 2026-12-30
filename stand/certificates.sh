#!/bin/bash
set -euo pipefail
cd "$1"
key=(-newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes)
openssl req -x509 "${key[@]}" -days 2 -subj /CN=Issuer -addext basicConstraints=critical,CA:TRUE -out root -keyout root.key
openssl req -x509 "${key[@]}" -days 2 -subj /CN=localhost -addext basicConstraints=critical,CA:FALSE -addext subjectAltName=DNS:localhost -out self -keyout self.key
touch index
echo 01 > serial
cat > ca.conf <<'CONF'
[ca]
default_ca = issuer
[issuer]
database = index
serial = serial
new_certs_dir = .
certificate = root
private_key = root.key
default_md = sha256
policy = names
unique_subject = no
copy_extensions = copy
[names]
commonName = supplied
CONF
for name in valid wrong expired; do
    host=localhost
    dates=(-days 2)
    if [[ $name == wrong ]]; then host=elsewhere.test; fi
    if [[ $name == expired ]]; then dates=(-startdate 200101000000Z -enddate 200102000000Z); fi
    openssl req -new "${key[@]}" -subj /CN=localhost -addext basicConstraints=critical,CA:FALSE -addext "subjectAltName=DNS:$host" -out request -keyout "$name.key"
    openssl ca -batch -notext -config ca.conf -in request "${dates[@]}" -out "$name"
done
