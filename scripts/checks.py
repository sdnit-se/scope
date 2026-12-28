"""Which checks a commit in the queue can reach. Everything else gets the whole suite, except the push that refreshes the caches."""
import json
import os
import subprocess

checks = [
    dict(part="screens", keeps=True),
    dict(part="cloud", keeps=True),
    dict(part="server", of="others", keeps=True),
    dict(part="server", of="closed"),
    dict(part="front", of="others", keeps=True),
    dict(part="front", of="tests 1/2"),
    dict(part="front", of="tests 2/2"),
    dict(part="own", keeps=True),
]


def reached(paths):
    """Cloud always makes the release. A rename comes through as removal and addition.

    >>> reached(["screens/page/list.blood"]) == {"screens", "cloud"}
    True
    >>> reached(["screens/part/written.json", "screens/part/new.json"]) == {"screens", "front", "cloud"}
    True
    >>> reached(["front/src/areas/tasks/index.ts"]) == {"front", "screens", "cloud"}
    True
    >>> reached(["server/base/rights_tests.blood"]) == {"server", "icons", "cloud"}
    True
    >>> all("front" in reached([p]) for p in ["server/mail/rights.txt", "server/designer/room.json", "server/client/live.ts"])
    True
    >>> all(len(matrix("merge_group", "", [p])) == 8 for p in ["server/base/phone.blood", "server/a/a.blood", "try", "package.lock", "unknown"])
    True
    """
    parts = {"cloud"}
    for path in paths:
        if path.endswith("/package.blood"):
            return None
        if path.startswith("front/") or path == "screens/part/written.json":
            # The editor checks written.json. The new screens read menu labels from front and use its TypeScript.
            parts.update(("front", "screens"))
        elif path.startswith("screens/"):
            parts.add("screens")
        elif path.startswith("server/client/") and not path.endswith((".blood", "/rights.txt")):
            parts.update(("front", "own"))
        elif path.startswith("server/") and path.endswith("_tests.blood"):
            # UsualIcons.test.ts scans even the test files. The Swedish and screens checks exclude them.
            parts.update(("server", "icons"))
        elif path.startswith("server/") and (path.endswith("/rights.txt") or path == "server/designer/room.json"):
            parts.update(("server", "screens", "front"))
        elif path.startswith("stand/") or path in ("server/layout.sql", "server/kleer/nights.json"):
            parts.add("server")
        else:
            # In particular, what can change the generated client reaches all of front, including Jest.
            return None
    return parts


def matrix(event, ref, paths):
    """
    >>> [job["part"] for job in matrix("push", "refs/heads/main", [])]
    ['screens', 'cloud', 'server', 'front', 'own']
    >>> all(len(matrix(event, "refs/heads/try/check", [])) == 8 for event in ("push", "schedule", "workflow_dispatch", "merge_group"))
    True
    >>> [p for p in (["screens/main.blood"], ["screens/part/written.json"], ["screens/package.blood"], ["screens/main.blood", "stand/day"], []) if any(j.get("screens") for j in matrix("merge_group", "", p))]
    [['screens/main.blood'], ['screens/part/written.json']]
    >>> [job.get("of") for job in matrix("merge_group", "", ["server/a/a_tests.blood"]) if job["part"] == "front"]
    ['others']
    """
    if event == "push" and ref == "refs/heads/main":
        return [job for job in checks if job.get("keeps")]
    if event == "merge_group" and paths:
        parts = reached(paths)
        if parts:
            # The Worker and its bill use their own fixtures. Front tests written.json, but the release does not read it.
            screens = all(path.startswith("screens/") for path in paths)
            return [dict(job, screens=True) if screens and job["part"] == "cloud" else job
                    for job in checks if job["part"] in parts or
                    ("icons" in parts and job["part"] == "front" and job["of"] == "others")]
    return checks


if __name__ == "__main__":
    event, base = os.environ["GITHUB_EVENT_NAME"], os.environ.get("BASE")
    changed = []
    if event == "merge_group" and base:
        names = subprocess.check_output(["git", "diff", "--name-only", "--no-renames", "-z", base, "HEAD", "--"])
        changed = os.fsdecode(names).split("\0")[:-1]
    print(json.dumps({"include": matrix(event, os.environ["GITHUB_REF"], changed)}))
