import io
import json
import os
import unittest
from contextlib import redirect_stdout
from unittest.mock import patch
from zipfile import ZipFile

from scripts import size


def release():
    return {"customers.first.br": 7, "0.host.js.br": 12, "0.screens.wasm.br": 100,
            "0.signs.svg.br": 6, "0.sv.txt.br": 18, "0.scope.woff2": 30,
            "0.letter.wasm.br": 42, "0.latin.woff2": 22, "0.more.svg.br": 7}


class Size(unittest.TestCase):
    def test_only_the_files_on_the_first_visit(self):
        self.assertEqual(size.count(release()), (173, 100))
        with self.assertRaisesRegex(ValueError, "screens.wasm"):
            size.count({**release(), "1.screens.wasm.br": 90})
        files = release()
        del files["customers.first.br"]
        with self.assertRaisesRegex(ValueError, "customers.first"):
            size.count(files)

    def test_a_queue_entry_can_finish_before_its_base(self):
        archive = io.BytesIO()
        with ZipFile(archive, "w") as out:
            out.writestr("now.bytes", "173 100\n")
        runs = {"workflow_runs": [{"id": 1, "head_sha": "other"}, {"id": 2, "head_sha": "base", "status": "in_progress"}]}
        files = {"artifacts": [{"name": "screens", "id": 3, "expired": False}]}
        replies = [json.dumps(runs), '{"artifacts":[]}', json.dumps(files), archive.getvalue()]
        with patch.object(size, "api", side_effect=replies) as api, patch("time.sleep"):
            self.assertEqual(size.previous("base"), (173, 100))
            self.assertEqual(api.call_args_list[1].args, ("runs/2/artifacts",))

    def test_a_stale_cache_cannot_explain_away_growth(self):
        with patch.dict(os.environ, FIRST_KEY="screens-first-old", AGAINST="base"), \
                patch("sys.argv", ["size.py", "--queue"]), patch.object(size, "api", return_value='{"workflow_runs":[]}'):
            with self.assertRaisesRegex(SystemExit, "No release count for base"):
                size.main()

    def test_a_release_from_before_the_separate_count(self):
        archive = io.BytesIO()
        with ZipFile(archive, "w") as out:
            for name, length in release().items():
                out.writestr("cloud/build/next/" + name, b"x" * length)
            out.writestr("cloud/build/other/first.host.js.br", b"x")
        runs = {"workflow_runs": [{"id": 2, "head_sha": "base", "status": "completed"}]}
        files = {"artifacts": [{"name": "build", "id": 4, "expired": False}]}
        with patch.object(size, "api", side_effect=[json.dumps(runs), json.dumps(files), archive.getvalue()]):
            self.assertEqual(size.previous("base"), (173, 100))

    def compare(self, page, program, body=""):
        with patch.dict(os.environ, GITHUB_STEP_SUMMARY=os.devnull), \
                patch("subprocess.check_output", return_value=body), redirect_stdout(io.StringIO()) as out:
            size.report("base", (100000, 80000), (100000 + page, 80000 + program), queue=True)
            return out.getvalue()

    def test_either_cost_requires_a_reason(self):
        n = size.LIMIT
        self.assertIn(f"First page +{n} bytes, program -10 bytes", self.compare(n, -10))
        self.assertIn("program +1 bytes", self.compare(n + 1, 1, "Extra text.\n\nScreens grow because the importer reads a new format."))
        for page, program in [(n + 1, 1), (-1, n + 1)]:
            with self.assertRaisesRegex(SystemExit, "Screens grow because"):
                self.compare(page, program, "Screens grow because  \nAnother paragraph.")
