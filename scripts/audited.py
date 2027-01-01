import re
import subprocess
import sys

BLOOD = [
    (re.compile(r"\bstd\.crypto\b(?:\.\w+)*|(?<![\w.\"])crypto\.\w+(?:\.\w+)*|\bstd\.hash\b(?!\.fnv1a)(?:\.\w+)*"), "it is not audited: take host.Crypto or scope.Vault"),
    (re.compile(r"\bstd\.rand\b(?:\.\w+)*"), "it can be foretold: take std.sys.Random or scope.Vault.random"),
    (re.compile(r"\bhttp\.tls\b(?:\.\w+)*|\bhttp\.(?:Client\.(?:Live|Reactor)|ClientFetch)\b|(?<![\w.\"])tls\.\w+(?:\.\w+)*"), "it is not audited: take host.Web"),
    (re.compile(r'\bname: "(?:tls|tls\.io|jwt|quic|grpc|secp256k1|bls|kzg|merkle)"'), "this package is not audited"),
]
PACKAGES = [(re.compile(r'"(?:crypto-js|js-sha\d*|js-md5|blueimp-md5|md5|sjcl|node-forge|tweetnacl|elliptic|jsrsasign|bcryptjs|hash\.js)"\s*:'), "node:crypto and crypto.subtle are there already")]
MAKES = r"\b(?:Vault\.(?:sign|hmac|name|hash)|host\.Crypto\.(?:hmac|digest))(?=\()"
SAME = "compare it with scope.Vault.same, which tells nobody how much of it was right"
FUNCTION = re.compile(r"^(?:pub |priv )?fn (?:\w+\.)?(\w+)(?:<[^>]*>)?\(", re.M)
GIVES = re.compile(r"\)\s*->\s*(?:view )?(?:str|Vec<u8>|\(str)")

ALLOWED = {
    ("server/base/client.blood", "crypto.randomUUID"): "the generated client uses Web Crypto to give a request an id",
    ("own/main.blood", "crypto.awslc"): "the native server provides crypto.Crypto through AWS-LC",
    ("server/base/crypto.blood", "crypto.Crypto"): "host.Crypto uses the native HMAC and AES-GCM operations",
    ("server/base/crypto.blood", "crypto.aes_gcm.Nonce"): "only a 12-byte nonce is accepted",
    ("server/base/crypto.blood", "std.crypto.sha1"): "crypto.Crypto has no plain digests",
    ("server/base/crypto.blood", "std.crypto.sha256"): "crypto.Crypto has no plain digests",
    ("server/base/crypto.blood", "std.crypto.hmac_sha1"): "one-time passwords need SHA-1, which crypto.Crypto lacks",
    ("server/base/crypto.blood", "std.crypto.ct_eq"): "host.Crypto.same compares every byte in constant time",
    ("lookout/", "crypto.Crypto"): "what it asks of Amazon is signed through AWS-LC",
    ("lookout/main.blood", "crypto.awslc"): "it provides crypto.Crypto through AWS-LC",
    ("lookout/main.blood", "tls.awslc"): "it provides TLS through AWS-LC",
    ("lookout/main.blood", "http.ClientFetch"): "it is a program of its own, without host.Web",
    ("lookout/package.blood", 'name: "tls"'): "http takes tls.Tls from AWS-LC",
    ("own/main.blood", "tls.awslc"): "the native server provides TLS through AWS-LC",
    ("own/web.blood", "tls.Tls"): "host.Web takes the TLS service from the native server",
    ("own/web.blood", "http.tls.Live"): "the HTTP transport uses that service to check the peer",
    ("own/package.blood", "http.tls"): "host.Web needs the HTTP transport",
    ("own/package.blood", 'name: "tls"'): "host.Web takes tls.Tls from AWS-LC",
    ("stand/main.blood", "tls.awslc"): "the stand serves HTTPS, SMTPS and STARTTLS through AWS-LC",
    ("stand/", "tls.Tls"): "the stand uses its AWS-LC provider",
    ("stand/", "tls.io"): "the stand drives nonblocking handshakes and streams",
    ("stand/", "tls.Server"): "the stand keeps a server handle while listening",
    ("stand/tls.blood", "tls.ServerConfig"): "the stand supplies a test certificate",
    ("stand/tls.blood", "tls.ServerIdentity"): "the stand loads the test certificate and key",
    ("stand/package.blood", 'name: "tls"'): "the stand serves TLS",
    ("stand/package.blood", 'name: "tls.io"'): "the stand uses nonblocking TLS streams",
    ("stand/", "std.crypto"): "the pretended world is a program of its own, which checks what Scope signs by other means than Scope's",
    ("screens/web/trial.blood", "std.crypto.sha256"): "it stands in for crypto.subtle in a trial, and no program that people get has the file",
    ("screens/page/list/picked.blood", "std.crypto.siphash13"): "it names the place on the page where something half written belongs, with a key that all can read",
    ("server/activity/activity.blood", "std.crypto.sha1"): "the id of a link, a UUID of version 5, has to be the one that older databases have, and is no secret",
    ("server/mail/read.blood", "std.crypto.sha256"): "the id of a mail that came without one, all of which its writer chose",
    ("server/base/call.blood", "mark"): "it says whether a call is the same as before to whoever made that one, and has no key",
    ("server/designer/pictures.blood", "Vault.hash"): "whether a picture came whole, which its sender knows the hash of",
}

def functions(text):
    lines, out = text.split("\n"), []
    for n, line in enumerate(lines):
        if one := FUNCTION.match(line):
            end = n
            if not line.rstrip().endswith("}"):
                while end + 1 < len(lines) and not re.match(r"\}\s*$|\{.*\}$", lines[end]):
                    end += 1
            out.append((one.group(1), n + 1, lines[n:end + 1]))
    return out

def area(text):
    said = re.search(r"^namespace (\S+)", text, re.M)
    return said.group(1) if said else ""

def makes(space, helpers):
    own = [rf"(?<![\w.]){name}(?=\()" for at, name in sorted(helpers) if at == space]
    others = [rf"\b{re.escape(at)}\.{name}(?=\()" for at, name in sorted(helpers) if at]
    return re.compile("|".join([MAKES, *own, *others]))

def helpers_in(texts):
    every = [(area(text), name, "\n".join(lines)) for text in texts for name, _, lines in functions(text)]
    every = [(at, name, body) for at, name, body in every if GIVES.search(body.split("{")[0])]
    known = set()
    while True:
        more = {(at, name) for at, name, body in every if makes(at, known).search(body.split("{", 1)[-1])}
        if more <= known:
            return known
        known |= more

def side(text):
    deep = 0
    for n, one in enumerate(text):
        if one in "([":
            deep += 1
        elif one in ")]":
            deep -= 1
        if deep < 0 or deep == 0 and (one in ",{}" or text[n:n + 2] in ("&&", "||", "=>", ">=")):
            return text[:n]
    return text

def turned(text):
    return text[::-1].translate(str.maketrans("()[]{}", ")(][}{"))

def compared(text, helpers):
    out, given = [], makes(area(text), helpers)
    fields = [rf"\.{name}\b(?!\()" for name in sorted(set(re.findall(rf"\b(\w+): (?:[\w.]+\()*(?:{given.pattern})", text)))]
    for _, first, lines in functions(text):
        names = []
        for n, line in enumerate(lines, first):
            if line.lstrip().startswith("//"):
                continue
            if (one := re.match(r"\s*let (\w+)(?::[^=]*)? = (.*)", line)) and given.search(one.group(2)) and "Vault.same(" not in line:
                names.append(rf"(?<![\w.]){one.group(1)}(?![\w.(:])")
            what = re.compile("|".join([given.pattern, *names, *fields]))
            for one in re.finditer(r"[!=]=", line):
                for beside in (turned(side(turned(line[:one.start()]))), side(line[one.end():])):
                    if "Vault.same(" not in beside and (it := what.search(beside)):
                        out.append((n, it.group()))
    return out

def found(path, text, helpers=frozenset()):
    if path.endswith("_tests.blood"):
        return []
    out, blood = [], path.endswith(".blood")
    for n, line in enumerate(text.split("\n"), 1):
        if not (blood and line.lstrip().startswith("//")):
            for what, instead in BLOOD if blood else PACKAGES:
                out += [(n, one.group(), instead) for one in what.finditer(line)]
    return out + ([(n, what, SAME) for n, what in compared(text, helpers)] if blood else [])

def allowance(path, what):
    for place, name in ALLOWED:
        if (path.startswith(place) if place.endswith("/") else path == place) and (what == name or what.startswith(name + ".")):
            return place, name

if __name__ == "__main__":
    bad, needed, texts = False, set(), {}
    files = subprocess.check_output(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "*.blood", "*package.json"], text=True)
    for path in filter(None, files.split("\0")):
        with open(path, encoding="utf-8") as file:
            texts[path] = file.read()
    helpers = helpers_in(text for path, text in texts.items() if path.endswith(".blood") and not path.endswith("_tests.blood") and not path.startswith("stand/"))
    if "--helpers" in sys.argv:
        print(*sorted(f"{at}.{name}" for at, name in helpers), sep="\n")
    for path, text in texts.items():
        for n, what, instead in found(path, text, helpers):
            if one := allowance(path, what):
                needed.add(one)
            else:
                bad = True
                print(f"{path}:{n}: {what}: {instead}. scripts/audited.py says what may stay.")
    for path, what in ALLOWED.keys() - needed:
        bad = True
        print(f"scripts/audited.py: {path} has no {what} any more, so it needs no leave.")
    sys.exit(bad)
