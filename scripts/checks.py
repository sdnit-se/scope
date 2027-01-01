import json
import os
import re
import subprocess
from pathlib import Path

checks = [
    dict(part="cloud", keeps=True),
    dict(part="server", of="others", keeps=True),
    dict(part="screens", own=True, keeps=True),
    dict(part="server", of="closed"),
]

def reached(paths):
    parts = {"cloud"}
    for path in paths:
        if path.endswith("/package.blood"):
            return None
        if path in ("screens/hand/company.json", "screens/part/note_lines.json"):
            parts.update(("screens", "server"))
        elif path.startswith("screens/"):
            parts.add("screens")
        elif path.startswith("server/client/") and not path.endswith((".blood", "/rights.txt")):
            parts.add("own")
        elif path.startswith("server/") and path.endswith("_tests.blood"):
            parts.add("server")
        elif path.startswith("server/") and (path.endswith("/rights.txt") or path == "server/designer/room.json"):
            parts.update(("server", "screens"))
        elif path == "stand/certificates.sh" or path.startswith("lookout/"):
            parts.add("own")
        elif path in ("stand/doors.blood", "stand/tls.blood"):
            parts.update(("server", "own"))
        elif path.startswith("stand/") or path in ("server/layout.sql", "server/kleer/nights.json"):
            parts.add("server")
        else:
            return None
    return parts

def matrix(event, paths, *, refresh=False):
    if event == "schedule" and refresh:
        return [job for job in checks if job.get("keeps")]
    if event != "merge_group" or not paths:
        return checks
    parts = reached(paths)
    if not parts:
        return checks
    selected = []
    for job in checks:
        part = job["part"]
        if part == "screens":
            if "screens" in parts:
                selected.append(dict(job, own="own" in parts))
            elif "own" in parts:
                selected.append(dict(part="own"))
        elif part == "cloud" and all(path.startswith("screens/") for path in paths):
            selected.append(dict(job, screens=True))
        elif part in parts:
            selected.append(job)
    return selected

def plan(event, paths, refresh=False):
    jobs = matrix(event, paths, refresh=refresh)
    if event == "merge_group" and any(path.startswith("screens/") for path in paths):
        return [dict(job, measure=True) if job["part"] == "cloud" else job for job in jobs]
    return jobs

def single_string(line):
    body = re.fullmatch(r'\s*(?:return )?\w*"(.*)",?', line)
    if not body:
        return re.fullmatch(r"\s*(?:return )?\0+\)?,?", line) is not None
    stack = ['"']
    for token in re.findall(r'\\.|\$\$|\$\{|["{}]', body[1]):
        if token == stack[-1]:
            stack.pop()
            if not stack:
                return False
        elif token == '"':
            stack.append('"')
        elif token == '${' or token == '{' and stack[-1] == '}':
            stack.append('}')
    return stack == ['"']

def long_lines(paths):
    blocks = re.compile(r'"""\n.*?"""|(?<![\w"\\])r(#*)".*?"\1', re.S)
    for path in paths:
        text = blocks.sub(lambda m: re.sub(r"[^\n]", "\0", m[0]), Path(path).read_text())
        for n, line in enumerate(text.splitlines(), 1):
            if len(line) > 140 and not single_string(line):
                yield f"{path}:{n}: {len(line)} characters (limit 140)"

if __name__ == "__main__":
    files = subprocess.check_output(["git", "ls-files", "-z", "*.blood"])
    if errors := list(long_lines(os.fsdecode(files).split("\0")[:-1])):
        raise SystemExit("\n".join(errors))
    event, base = os.environ["GITHUB_EVENT_NAME"], os.environ.get("BASE")
    changed = []
    if event == "merge_group" and base:
        names = subprocess.check_output(["git", "diff", "--name-only", "--no-renames", "-z", base, "HEAD", "--"])
        changed = os.fsdecode(names).split("\0")[:-1]
    print(json.dumps({"include": plan(event, changed, refresh=os.environ.get("REFRESH") == "true")}))
