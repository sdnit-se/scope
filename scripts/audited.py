"""Refuses cryptography that nobody outside has checked. Blood's own (`std.crypto`, its TLS) says itself that it is not for production, so what
protects something goes through `host.Crypto`: OpenSSL on a server of one's own, `node:crypto` at Cloudflare and `crypto.subtle` in a browser.
docs/cryptography.md says what does what. It also refuses `==` for what a key has made, by whatever function of the same area that came."""
import re
import subprocess
import sys

BLOOD = [
    (re.compile(r"\bstd\.crypto\b(?:\.\w+)*|\bstd\.hash\b(?!\.fnv1a)(?:\.\w+)*"), "it is not audited: take host.Crypto or scope.Vault"),
    (re.compile(r"\bstd\.rand\b(?:\.\w+)*"), "it can be foretold: take std.sys.Random or scope.Vault.random"),
    (re.compile(r"\bhttp\.tls\b(?:\.\w+)*|\bhttp\.(?:Client\.(?:Live|Reactor)|ClientFetch)\b|(?<![\w.\"])tls\.\w+(?:\.\w+)*"), "it is not audited: take host.Web, or own.OpenSsl"),
    (re.compile(r'\bname: "(?:tls|tls\.io|jwt|quic|grpc|secp256k1|bls|kzg|merkle)"'), "this package is not audited"),
]
PACKAGES = [(re.compile(r'"(?:crypto-js|js-sha\d*|js-md5|blueimp-md5|md5|sjcl|node-forge|tweetnacl|elliptic|jsrsasign|bcryptjs|hash\.js)"\s*:'), "node:crypto and crypto.subtle are there already")]
MAKES = r"\b(?:Vault\.(?:sign|hmac|name|hash)|host\.Crypto\.(?:hmac|digest))(?=\()"
SAME = "compare it with scope.Vault.same, which tells nobody how much of it was right"
FUNCTION = re.compile(r"^(?:pub |priv )?fn (?:\w+\.)?(\w+)(?:<[^>]*>)?\(", re.M)
GIVES = re.compile(r"\)\s*->\s*(?:view )?(?:str|Vec<u8>|\(str)")

ALLOWED = {
    ("stand/", "std.crypto"): "the pretended world is a program of its own, which checks what Scope signs by other means than Scope's",
    ("screens/web/trial.blood", "std.crypto.sha256"): "it stands in for crypto.subtle in a trial, and no program that people get has the file",
    ("screens/page/picked.blood", "std.crypto.siphash13"): "it names the place on the page where something half written belongs, with a key that all can read",
    ("server/activity/activity.blood", "std.crypto.sha1"): "the id of a link, a UUID of version 5, has to be the one that older databases have, and is no secret",
    ("server/mail/read.blood", "std.crypto.sha256"): "the id of a mail that came without one, all of which its writer chose",
    ("server/base/call.blood", "mark"): "it says whether a call is the same as before to whoever made that one, and has no key",
    ("server/designer/pictures.blood", "Vault.hash"): "whether a picture came whole, which its sender knows the hash of",
}


def functions(text):
    """The name, the first line and the lines of each function.

    >>> functions("namespace a\\nfn one() -> str { two() }\\npriv fn two(\\n) -> str {\\n    x\\n}\\nconst A: u64 = 1\\n")
    [('one', 2, ['fn one() -> str { two() }']), ('two', 3, ['priv fn two(', ') -> str {', '    x', '}'])]
    """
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
    """What gives something that a key or a hash has made, as it is called in this area."""
    own = [rf"(?<![\w.]){name}(?=\()" for at, name in sorted(helpers) if at == space]
    others = [rf"\b{re.escape(at)}\.{name}(?=\()" for at, name in sorted(helpers) if at]
    return re.compile("|".join([MAKES, *own, *others]))


def helpers_in(texts):
    """The functions that give what a key has made, also by way of each other.

    >>> sorted(helpers_in(["namespace a\\nfn one(x: str) -> str { two(x) }\\nfn two(x: str) -> str { hex(scope.Vault.sign(x)) }\\nfn three() -> bool { scope.Vault.sign(x).is_empty() }"]))
    [('a', 'one'), ('a', 'two')]
    """
    every = [(area(text), name, "\n".join(lines)) for text in texts for name, _, lines in functions(text)]
    every = [(at, name, body) for at, name, body in every if GIVES.search(body.split("{")[0])]
    known = set()
    while True:
        more = {(at, name) for at, name, body in every if makes(at, known).search(body.split("{", 1)[-1])}
        if more <= known:
            return known
        known |= more


def side(text):
    """What stands beside `==`, up to where another thought begins.

    >>> side(" mark(w, a) && b"), side(" x, other(y)"), side(" .Some(mark(w))) {")
    (' mark(w, a) ', ' x', ' .Some(mark(w))')
    >>> side(' 2 => link_for(w)'), turned(side(turned("_ => printed(b), a ")))
    (' 2 ', ' a ')
    """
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
    """
    >>> helpers = {("a", "mark_of")}
    >>> compared("namespace a\\nfn b() {\\n    let ours = mark_of(x)\\n    if theirs != ours { }\\n}", helpers)
    [(4, 'ours')]
    >>> compared("namespace a\\nfn b() -> bool { x == 1 && hex(scope.Vault.hmac(.Sha256, k, t)) == mark }", helpers)
    [(2, 'Vault.hmac')]
    >>> compared("namespace c\\nfn b() { d(a.mark_of(x) == y, z != 1, mark: a.mark_of(z)) }", helpers)
    [(2, 'a.mark_of')]
    >>> compared("namespace a\\nfn b() { Way { nonce: mark_of(x), at } }\\nfn c() -> bool { told.nonce != way.nonce && way.at == 1 }", helpers)
    [(3, '.nonce'), (3, '.nonce')]
    >>> compared("namespace a\\nfn b() -> bool { scope.Vault.same(mark_of(x), y) && z == 1 }", helpers)
    []
    """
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
    """Each use in this file, as its line, what it is and what to do instead.

    >>> [it[:2] for it in found("server/a/a.blood", 'fn a() {\\n    "${std.crypto.sha256(x)}"\\n}')]
    [(2, 'std.crypto.sha256')]
    >>> found("server/a/a_tests.blood", "std.crypto.sha256(x)") + found("a.blood", "// as std.crypto has it") + found("a.blood", "std.hash.fnv1a(x)")
    []
    >>> [it[1] for it in found("a.blood", "provide { http.tls.Live, http.Client.Live } {}\\nstd.hash.blake3(x)\\ntls.connect(x)")]
    ['http.tls.Live', 'http.Client.Live', 'std.hash.blake3', 'tls.connect']
    >>> len(found("server/package.blood", 'Dep { name: "jwt", source: .Blood }')), len(found("screens/package.json", '"crypto-js": "4"'))
    (1, 1)
    """
    if path.endswith("_tests.blood"):
        return []
    out, blood = [], path.endswith(".blood")
    for n, line in enumerate(text.split("\n"), 1):
        if not (blood and line.lstrip().startswith("//")):
            for what, instead in BLOOD if blood else PACKAGES:
                out += [(n, one.group(), instead) for one in what.finditer(line)]
    return out + ([(n, what, SAME) for n, what in compared(text, helpers)] if blood else [])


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
