"""Recreate NESTRA's SEP-58 source archive and verify its six Testnet builds."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parents[1]
RECORD = ROOT / "deployments" / "build.json"
NAMES = ("nestra", "person", "demo", "mailbox", "gate", "permit")


def archive(root):
    """Canonical USTAR with a single root, fixed timestamps, permissions and order."""
    directory = root / "contracts"
    paths = [directory / "rust-toolchain.toml", directory / "build.sh"]
    for name in NAMES:
        crate = directory / name
        paths.extend([crate / "Cargo.toml", crate / "Cargo.lock"])
        paths.extend((crate / "src").rglob("*.rs"))
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w", format=tarfile.USTAR_FORMAT) as tar:
        for path in sorted(paths, key=lambda p: p.as_posix()):
            if path.is_symlink() or not path.resolve().is_relative_to(directory.resolve()):
                raise ValueError(f"Expected a regular contract source file at {path}")
            data = path.read_bytes()
            entry = tarfile.TarInfo(path.relative_to(root).as_posix())
            entry.size = len(data)
            entry.mode = 0o755 if path.name == "build.sh" else 0o644
            tar.addfile(entry, io.BytesIO(data))
    return buf.getvalue()


def sha(data):
    return hashlib.sha256(data).hexdigest()


def manifest(data, deployment):
    if deployment["network"] != "testnet" or set(deployment["wasm"]) != set(NAMES):
        raise ValueError("Expected exactly six NESTRA Testnet hashes")
    return {
        "format": "SEP-58 draft 0.6.0, off-chain records",
        "archive": "nestra-source.tar",
        "toolchain": {"rust": "1.99.1", "target": "wasm32v1-none", "stellar_cli": "30.0.1"},
        "contracts": {
            name: {
                "wasm_sha256": deployment["wasm"][name],
                "source_sha256": sha(data),
                "bldopt": ["--locked", f"--manifest-path={name}/Cargo.toml", "--out-dir=wasm"],
            } for name in NAMES
        },
    }


def verify_wasm(directory, record):
    errors = []
    for name, fields in record["contracts"].items():
        file = directory / ("nestra.wasm" if name == "nestra" else f"nestra_{name}.wasm")
        if not file.is_file() or sha(file.read_bytes()) != fields["wasm_sha256"]:
            errors.append(name)
    if errors:
        raise ValueError("Missing or different Wasm for " + ", ".join(errors))


def check(record, expected):
    if record != expected:
        raise ValueError("Contract sources, build options or Testnet hashes differ from deployments/build.json")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, help="Write a new copy of the verified source tar")
    parser.add_argument("--wasm", type=Path, help="Compare six existing binaries with Testnet records")
    parser.add_argument("--rebuild", action="store_true", help="Build in a clean temporary directory and compare")
    args = parser.parse_args()
    data = archive(ROOT)
    deployment = json.loads((ROOT / "deployments/testnet.json").read_text(encoding="utf-8"))
    record = json.loads(RECORD.read_text(encoding="utf-8"))
    check(record, manifest(data, deployment))
    print(f"Verified source archive {sha(data)} and six Testnet build records")
    if args.archive:
        with args.archive.open("xb") as output:
            output.write(data)
    if args.wasm:
        verify_wasm(args.wasm, record)
        print("All six supplied Wasm files match the Testnet record")
    if args.rebuild:
        import tempfile
        with tempfile.TemporaryDirectory() as temp:
            with tarfile.open(fileobj=io.BytesIO(data)) as tar:
                tar.extractall(temp, filter="data")
            directory = Path(temp) / "contracts"
            for fields in record["contracts"].values():
                subprocess.run(["stellar", "contract", "build", *fields["bldopt"]],
                               cwd=directory, check=True)
            verify_wasm(directory / "wasm", record)
            print("All six rebuilt Wasm files match the Testnet record")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        raise SystemExit(f"Build verification failed: {error}") from error
