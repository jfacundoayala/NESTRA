"""Build separate candidates with SEP-55 source metadata. Never deploy."""
import os
import subprocess
from verify_build import ROOT, NAMES, sha

CONTRACTS = ROOT / "contracts"
OUT = CONTRACTS / "target/sep55"
SOURCE = "github:jfacundoayala/nestra"


def check(directory):
    files = {"nestra.wasm" if n == "nestra" else f"nestra_{n}.wasm" for n in NAMES}
    if {p.name for p in directory.glob("*.wasm")} != files:
        raise ValueError("Expected exactly the six NESTRA contracts")
    for name in sorted(files):
        file = directory / name
        meta = subprocess.check_output(
            ["stellar", "contract", "info", "meta", "--wasm", str(file)],
            encoding="utf-8", env={**os.environ, "NO_COLOR": "1"})
        repos = [line.split("source_repo:", 1)[1].strip()
                 for line in meta.splitlines() if "source_repo:" in line]
        if repos != [SOURCE]:
            raise ValueError(f"Unexpected source metadata in {name}")
        print(sha(file.read_bytes()), name)


if __name__ == "__main__":
    for crate in NAMES:
        subprocess.run(["stellar", "contract", "build", "--locked",
                        "--manifest-path", f"{crate}/Cargo.toml",
                        "--meta", f"source_repo={SOURCE}", "--out-dir", "target/sep55"],
                       cwd=CONTRACTS, check=True,
                       env={**os.environ, "CARGO_TARGET_DIR": str(CONTRACTS / "target")})
    check(OUT)
