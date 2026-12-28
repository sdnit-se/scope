"""Packed release files fetched on a first visit to Companies in Swedish."""
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from zipfile import ZipFile

LIMIT = 8_000
PROGRAM = "*.screens.wasm.br"
FIRST = ("customers.first.br", "*.host.js.br", PROGRAM, "*.signs.svg.br", "*.sv.txt.br", "*.scope.woff2")
NOW = Path(".look/now.bytes")
BEFORE = Path(".look/first.bytes")


def count(files):
    sizes = {}
    for pattern in FIRST:
        matches = [size for name, size in files.items() if Path(name).match(pattern)]
        if len(matches) != 1:
            raise ValueError(f"Expected one {pattern} in the release, found {len(matches)}")
        sizes[pattern] = matches[0]
    return sum(sizes.values()), sizes[PROGRAM]


def read(text):
    page, program = map(int, text.split())
    if not 0 < program < page:
        raise ValueError("Invalid screen sizes")
    return page, program


def api(path):
    return subprocess.check_output(["gh", "api", f"repos/{os.environ['GITHUB_REPOSITORY']}/actions/{path}"])


def previous(base):
    runs = json.loads(api(f"workflows/scope-ci.yaml/runs?event=merge_group&head_sha={base}"))["workflow_runs"]
    run = next((r for r in runs if r["head_sha"] == base), None)
    if run:
        until = time.monotonic() + 300
        while True:
            files = json.loads(api(f"runs/{run['id']}/artifacts"))["artifacts"]
            by_name = {f["name"]: f["id"] for f in files if not f["expired"]}
            if "screens" in by_name or "build" in by_name:
                key = by_name.get("screens") or by_name["build"]
                with ZipFile(io.BytesIO(api(f"artifacts/{key}/zip"))) as archive:
                    if "screens" in by_name:
                        return read(archive.read("now.bytes"))
                    return count({f.filename: f.file_size for f in archive.infolist()
                                  if f.filename.startswith("cloud/build/next/")})
            if run["status"] == "completed" or time.monotonic() >= until:
                break
            time.sleep(10)
    sys.exit(f"::error::No release count for {base}. Retry after the preceding release finishes.")


def report(base, before, now, queue=False):
    lines = []
    for name, size, was in zip(("First page", "The program"), now, before):
        if was is None:
            lines.append(f"{name}  {size} bytes. No earlier count.")
        else:
            lines.append(f"{name} compared with main {base}  {(size-was)/1000:+.1f} KB ({size-was:+d} bytes), now {size/1000:.1f} KB ({size} bytes)")
    for line in lines:
        print(line)
    if not queue:
        return
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as summary:
        print("### Packed screens", *lines, sep="\n\n", file=summary)
    growth = [new - old for new, old in zip(now, before)]
    message = f"First page {growth[0]:+d} bytes, program {growth[1]:+d} bytes against {base[:8]}."
    print(f"::notice title=Packed screens::{message}")
    if max(growth) > LIMIT:
        body = subprocess.check_output(["git", "log", "-1", "--format=%b"], text=True)
        if not re.search(r"^Screens grow because[ \t]+\w", body, re.MULTILINE):
            sys.exit(f"::error::{message} Above {LIMIT} bytes, explain why in the pull request body "
                     "on a line starting with ‘Screens grow because ’ and queue it again.")


def main():
    key = os.getenv("FIRST_KEY", "").removeprefix("screens-first-")
    if "--queue" in sys.argv:
        base = os.environ["AGAINST"]
        before = read(BEFORE.read_text()) if key == base and BEFORE.exists() else previous(base)
        report(base, before, read(NOW.read_text()), queue=True)
    else:
        now = count({p.name: p.stat().st_size for p in Path("cloud/build/next").iterdir() if p.is_file()})
        NOW.write_text("%d %d\n" % now)
        if os.getenv("GITHUB_EVENT_NAME") != "merge_group":
            report(key, read(BEFORE.read_text()) if BEFORE.exists() else (None, None), now)
        else:
            print("Packed release, first page %d bytes, program %d bytes" % now)


if __name__ == "__main__":
    main()
