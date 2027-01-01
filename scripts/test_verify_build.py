"""Regression tests for the source archive and six build records."""
import copy
import io
import json
from pathlib import Path
import tarfile
from tempfile import TemporaryDirectory
import unittest

from verify_build import NAMES, RECORD, ROOT, archive, check, manifest, sha, verify_wasm


class BuildChecks(unittest.TestCase):
    def setUp(self):
        self.data = archive(ROOT)
        self.record = json.loads(RECORD.read_text())
        self.expected = manifest(self.data, json.loads((ROOT / "deployments/testnet.json").read_text()))

    def test_source_record(self):
        check(self.record, self.expected)
        with TemporaryDirectory() as temp:
            with tarfile.open(fileobj=io.BytesIO(self.data)) as tar:
                tar.extractall(temp, filter="data")
            root = Path(temp)
            self.assertEqual(archive(root), self.data)
            for relative in ("gate/Cargo.lock", "nestra/src/sheet.rs", "build.sh"):
                file = root / "contracts" / relative
                original = file.read_bytes()
                file.write_bytes(original + b"\n")
                self.assertNotEqual(sha(archive(root)), self.record["contracts"]["demo"]["source_sha256"])
                file.write_bytes(original)

    def test_different_metadata(self):
        for key in ("source_sha256", "bldopt", "wasm_sha256"):
            altered = copy.deepcopy(self.record)
            altered["contracts"]["gate"][key] = "different"
            with self.assertRaises(ValueError):
                check(altered, self.expected)

    def test_missing_and_different_binaries(self):
        with TemporaryDirectory() as temp:
            for name in NAMES:
                file = Path(temp) / ("nestra.wasm" if name == "nestra" else f"nestra_{name}.wasm")
                file.write_bytes(name.encode())
                self.record["contracts"][name]["wasm_sha256"] = sha(file.read_bytes())
            verify_wasm(Path(temp), self.record)
            file.write_bytes(b"different")
            with self.assertRaisesRegex(ValueError, "permit"):
                verify_wasm(Path(temp), self.record)
            file.unlink()
            with self.assertRaisesRegex(ValueError, "permit"):
                verify_wasm(Path(temp), self.record)


if __name__ == "__main__":
    unittest.main()
