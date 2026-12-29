"""Which checks a commit in the queue can reach. Everything else gets the whole suite, except the timer that refreshes the caches."""
import json
import os
import subprocess

# The cloud release, both halves of the server, and the screens with the native server.
# Keep the longer jobs first. A full entry can run beside three others on twenty machines.
checks = [
    dict(part="cloud", keeps=True),
    dict(part="server", of="others", keeps=True),
    dict(part="screens", own=True, keeps=True),
    dict(part="server", of="closed"),
]


def reached(paths):
    """Cloud always makes the release. A rename comes through as removal and addition.

    >>> reached(["screens/hand/company.json"]) == {"screens", "server", "cloud"}
    True
    >>> reached(["screens/page/list.blood"]) == {"screens", "cloud"}
    True
    >>> reached(["server/base/rights_tests.blood"]) == {"server", "cloud"}
    True
    >>> all("screens" in reached([p]) for p in ["server/mail/rights.txt", "server/designer/room.json"])
    True
    >>> all(matrix("merge_group", [p]) == checks for p in ["server/base/phone.blood", "server/a/a.blood", "try", "package.lock", "unknown"])
    True
    """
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
        elif path.startswith("stand/") or path in ("server/layout.sql", "server/kleer/nights.json"):
            parts.add("server")
        else:
            return None
    return parts


def matrix(event, paths, *, refresh=False):
    """
    >>> [(j["part"], j.get("of")) for j in matrix("schedule", [], refresh=True)]
    [('cloud', None), ('server', 'others'), ('screens', None)]
    >>> all(matrix(event, []) == checks for event in ("push", "schedule", "workflow_dispatch", "merge_group"))
    True
    >>> def plan(*paths):
    ...     return [(job["part"], job.get("of"), job.get("own", False)) for job in matrix("merge_group", paths)]
    >>> plan("screens/main.blood")
    [('cloud', None, False), ('screens', None, False)]
    >>> plan("server/client/package.json")
    [('cloud', None, False), ('own', None, False)]
    >>> plan("screens/part/written.json", "server/client/package.json")
    [('cloud', None, False), ('screens', None, True)]
    >>> plan("server/a/a_tests.blood")
    [('cloud', None, False), ('server', 'others', False), ('server', 'closed', False)]
    >>> [p for p in (["screens/main.blood"], ["screens/part/written.json"], ["screens/package.blood"], ["screens/main.blood", "stand/day"], []) if any(j.get("screens") for j in matrix("merge_group", p))]
    [['screens/main.blood'], ['screens/part/written.json']]
    >>> matrix("merge_group", ["unknown"], refresh=True) == checks
    True
    """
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
            # The Worker and its bill use their own fixtures.
            selected.append(dict(job, screens=True))
        elif part in parts:
            selected.append(job)
    return selected


def plan(event, paths, refresh=False):
    """
    >>> [job["part"] for job in plan("merge_group", ["screens/page/list.blood", "package.lock"]) if job.get("measure")]
    ['cloud']
    >>> any(job.get("measure") for job in plan("merge_group", ["server/layout.sql"]))
    False
    """
    jobs = matrix(event, paths, refresh=refresh)
    if event == "merge_group" and any(path.startswith("screens/") for path in paths):
        return [dict(job, measure=True) if job["part"] == "cloud" else job for job in jobs]
    return jobs


if __name__ == "__main__":
    event, base = os.environ["GITHUB_EVENT_NAME"], os.environ.get("BASE")
    changed = []
    if event == "merge_group" and base:
        names = subprocess.check_output(["git", "diff", "--name-only", "--no-renames", "-z", base, "HEAD", "--"])
        changed = os.fsdecode(names).split("\0")[:-1]
    print(json.dumps({"include": plan(event, changed, refresh=os.environ.get("REFRESH") == "true")}))
