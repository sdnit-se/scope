"""Refuses cryptography that nobody outside has checked. Blood's own (`std.crypto`, its TLS) says itself that it is not for production, so what
protects something goes through `host.Crypto`: OpenSSL on a server of one's own, `node:crypto` at Cloudflare and `crypto.subtle` in a browser.
docs/cryptography.md says what does what. It cannot see everything: a secret that is compared with `==` by way of a function of its own is for
whoever reads the change."""
import re
import subprocess
import sys

BLOOD = [
    # FNV is no cryptography, and nobody takes it for any.
    (re.compile(r"\bstd\.crypto\b(?:\.\w+)*|\bstd\.hash\b(?!\.fnv1a)(?:\.\w+)*"), "take host.Crypto or scope.Vault"),
    (re.compile(r"\bstd\.rand\b(?:\.\w+)*"), "take std.sys.Random or scope.Vault.random, which nobody can foretell"),
    # What `http` asks over TLS unless it is given another: `own/openssl.blood` is that other.
    (re.compile(r"\bhttp\.tls\b(?:\.\w+)*|\bhttp\.(?:Client\.(?:Live|Reactor)|ClientFetch)\b|(?<![\w.\"])tls\.\w+(?:\.\w+)*"), "take host.Web, or own.OpenSsl"),
    (re.compile(r'\bname: "(?:tls|tls\.io|jwt|quic|grpc|secp256k1|bls|kzg|merkle)"'), "none of these packages is audited"),
    (re.compile(r"\bVault\.(?:sign|hmac|name)\(.*\)\s*[!=]=|[!=]=.*\bVault\.(?:sign|hmac|name)\("), "compare with scope.Vault.same, which tells nobody how much of it was right"),
]
PACKAGES = [(re.compile(r'"(?:crypto-js|js-sha\d*|js-md5|blueimp-md5|md5|sjcl|node-forge|tweetnacl|elliptic|jsrsasign|bcryptjs|hash\.js)"\s*:'), "node:crypto and crypto.subtle are there already")]

# What stays, and why. Whole folders end with a slash. One that nothing needs any more is refused too.
ALLOWED = {
    # The pretended world that tests stand in. It is a program of its own, and checks what Scope signs by other means than Scope's.
    ("stand/", "std.crypto"): 0,
    # In a trial without a browser it stands in for `crypto.subtle`. No program that people get has that file.
    ("screens/web/trial.blood", "std.crypto.sha256"): 0,
    # The id of a link between two records, made from both (UUID version 5, which is SHA-1). It has to be the one that older databases have, and it is no secret.
    ("server/activity/activity.blood", "std.crypto.sha1"): 0,
    # The id of a mail that came without one, made from what stands in it by a function that reads mail and asks for no service. Whoever wrote the mail chose all of it.
    ("server/mail/read.blood", "std.crypto.sha256"): 0,
}


def found(path, text):
    """Each use in this file, as its line, what it is and what to do instead.

    >>> [it[:2] for it in found("server/a/a.blood", 'fn a() {\\n    "${std.crypto.sha256(x)}"\\n}')]
    [(2, 'std.crypto.sha256')]
    >>> found("server/a/a_tests.blood", "std.crypto.sha256(x)") + found("a.blood", "// as std.crypto has it") + found("a.blood", "std.hash.fnv1a(x)")
    []
    >>> [it[1] for it in found("a.blood", "provide { http.tls.Live, http.Client.Live } {}\\nstd.hash.blake3(x)\\ntls.connect(x)")]
    ['http.tls.Live', 'http.Client.Live', 'std.hash.blake3', 'tls.connect']
    >>> len(found("server/package.blood", 'Dep { name: "jwt", source: .Blood }')), len(found("a.blood", "if shortened(scope.Vault.hmac(.Sha256, key, text)) == mark { }"))
    (1, 1)
    >>> len(found("front/package.json", '"crypto-js": "4"'))
    1
    """
    if path.endswith("_tests.blood"):
        return []
    out = []
    for n, line in enumerate(text.split("\n"), 1):
        if path.endswith(".blood") and line.lstrip().startswith("//"):
            continue
        for what, instead in BLOOD if path.endswith(".blood") else PACKAGES:
            out += [(n, one.group(), instead) for one in what.finditer(line)]
    return out


def allowance(path, what):
    """
    >>> allowance("stand/google.blood", "std.crypto.sha256")
    ('stand/', 'std.crypto')
    >>> allowance("server/activity/activity.blood", "std.crypto.sha256")
    """
    for place, name in ALLOWED:
        if (path.startswith(place) if place.endswith("/") else path == place) and (what == name or what.startswith(name + ".")):
            return place, name


if __name__ == "__main__":
    bad = False
    files = subprocess.check_output(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "*.blood", "*package.json"], text=True)
    for path in filter(None, files.split("\0")):
        with open(path, encoding="utf-8") as file:
            uses = found(path, file.read())
        for n, what, instead in uses:
            if one := allowance(path, what):
                ALLOWED[one] += 1
            else:
                bad = True
                print(f"{path}:{n}: {what} is not audited: {instead}. scripts/audited.py says what may stay.")
    for (path, what), times in ALLOWED.items():
        if not times:
            bad = True
            print(f"scripts/audited.py: {path} has no {what} any more, so it needs no leave.")
    sys.exit(bad)
