"""RED-first tests for validate_atlas.py. Run before the validator exists."""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VALIDATOR = ROOT / "scripts" / "validate_atlas.py"


def make_atlas(tmp: Path):
    src = ROOT / "atlas"
    dst = tmp / "atlas"
    shutil.copytree(src, dst)
    return dst


def run_validator(atlas_dir: Path):
    return subprocess.run(
        [sys.executable, str(VALIDATOR), "--root", str(atlas_dir)],
        capture_output=True,
        text=True,
    )


class ValidatorTests(unittest.TestCase):
    def test_valid_atlas_passes(self):
        with tempfile.TemporaryDirectory() as td:
            r = run_validator(make_atlas(Path(td)))
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
            self.assertIn("events", r.stdout)

    def test_dangling_place_id_fails(self):
        with tempfile.TemporaryDirectory() as td:
            atlas = make_atlas(Path(td))
            p = atlas / "regions" / "greece.json"
            data = json.loads(p.read_text())
            data["events"][0]["placeId"] = "no-such-place"
            p.write_text(json.dumps(data, ensure_ascii=False))
            r = run_validator(atlas)
            self.assertNotEqual(r.returncode, 0)
            self.assertIn("placeId", r.stdout + r.stderr)

    def test_duplicate_event_id_fails(self):
        with tempfile.TemporaryDirectory() as td:
            atlas = make_atlas(Path(td))
            p = atlas / "regions" / "greece.json"
            data = json.loads(p.read_text())
            data["events"][1]["id"] = data["events"][0]["id"]
            p.write_text(json.dumps(data, ensure_ascii=False))
            r = run_validator(atlas)
            self.assertNotEqual(r.returncode, 0)
            self.assertIn("duplicate", (r.stdout + r.stderr).lower())

    def test_bad_snapshot_date_fails(self):
        with tempfile.TemporaryDirectory() as td:
            atlas = make_atlas(Path(td))
            p = atlas / "regions" / "greece.json"
            data = json.loads(p.read_text())
            data["snapshots"][0]["date"] = "not-a-year"
            p.write_text(json.dumps(data, ensure_ascii=False))
            r = run_validator(atlas)
            self.assertNotEqual(r.returncode, 0)
            self.assertIn("date", (r.stdout + r.stderr).lower())

    def test_bad_image_key_fails(self):
        with tempfile.TemporaryDirectory() as td:
            atlas = make_atlas(Path(td))
            p = atlas / "images.json"
            data = json.loads(p.read_text())
            key = "greece:-3000"
            if key in data.get("snapshots", {}):
                data["snapshots"]["greece:-9999"] = data["snapshots"].pop(key)
            else:
                data["events"]["__bogus__"] = {}
            p.write_text(json.dumps(data, ensure_ascii=False))
            r = run_validator(atlas)
            self.assertNotEqual(r.returncode, 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
