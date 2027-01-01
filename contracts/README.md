# contracts

Six Soroban contracts in Rust, each one its own crate with its own `Cargo.lock`. None of them has an administrator and none can be upgraded after it is deployed. 115 tests pass on them, and anyone can check that the code on Stellar is this code.

| Contract | Role | Holds money | Tests |
|---|---|---|---|
| [`nestra`](nestra) | The group order: price steps, shared units, deposits, pickups, complaints, refunds and payments. See [The contract](../docs/contract.md) | Yes, until the pickup | 82 passed, 1 ignored |
| [`gate`](gate) | Gives the address of the mailbox of an agent's order and creates it once the payment is there | No | 9 passed |
| [`mailbox`](mailbox) | One per agent's order. Takes one spot with the x402 payment it received, or sends the payment back | Only on the way | Run compiled by the tests of `gate` and `permit` |
| [`permit`](permit) | A person's spending limit for their agent, in one shop. It moves the person's USDC only to the mailbox of that person's own order | No | 16 passed |
| [`demo`](demo) | Prepares a purchase for each visitor in one transaction. To `nestra` it is just another shop | Test USDC for visitors | 8 passed |
| [`person`](person) | One automatic buyer of the demo | Test USDC | Run compiled by the tests of `demo` |

That is 115 tests passing and 1 ignored. The counts are the ones in [Testing](../docs/testing.md#counts), which names the CI job that runs each suite. [`mutants.txt`](mutants.txt) lists the rules that [`scripts/mutants.py`](../scripts/README.md) breaks on purpose, one at a time, and the results are in [Rules broken on purpose](../docs/audits/broken-rules.md).

## Build

You need Rust 1.99.1 with the `wasm32v1-none` target, which [`rust-toolchain.toml`](rust-toolchain.toml) pins, and the Stellar CLI 30.0.1.

```sh
sh contracts/build.sh
```

[`build.sh`](build.sh) runs `stellar contract build --locked` for the six crates and leaves the files in `contracts/wasm`, which Git ignores. A plain `cargo build` for Wasm fails. On Windows use Git Bash and a short `CARGO_TARGET_DIR`, such as `C:/t/nestra`.

## Test

Build first, because the tests of `demo`, `gate` and `permit` load the compiled files.

```sh
(cd contracts/nestra && cargo test --locked)      # 82 pass, 1 ignored
(cd contracts/demo && cargo test --locked)        # 8 pass
(cd contracts/gate && cargo test --locked)        # 9 pass
(cd contracts/permit && cargo test --locked)      # 16 pass
```

## The deployed contracts

[`deployments/testnet.json`](../deployments/testnet.json) holds the addresses of `nestra`, `demo`, `gate` and `permit`, and under `wasm` the SHA-256 of the six compiled files. `mailbox` and `person` have no fixed address: the gate creates one mailbox per agent's order and the demo one person per automatic buyer. [`scripts/deploy.sh`](../scripts/README.md) writes that file, and the page reads it.

The contracts run on Stellar Testnet with test USDC. An independent audit comes before any version with real money.

## Check that the deployed code is this code

1. **Without installing Rust.** `node scripts/judge.mjs`, from the repository root, asks Testnet which code each of the six contracts runs and compares its hash with the ones in `deployments/testnet.json`. It only reads.
2. **From this source.** Build, then compare the hash of your file with the one of the contract on Testnet:

   ```sh
   sh contracts/build.sh
   sha256sum contracts/wasm/nestra.wasm
   stellar contract fetch --network testnet --id CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ --out-file published.wasm
   sha256sum published.wasm
   ```

   Both lines should print the `nestra` hash recorded in `deployments/testnet.json`. The other contracts and their hashes are in [Transactions](../docs/transactions.md#the-code-here-is-the-code-on-stellar).
3. **On GitHub.** The [Verify contracts](https://github.com/jfacundoayala/nestra/actions/workflows/verify-contracts.yml) workflow ([source](../.github/workflows/verify-contracts.yml)) does step 2 for the six contracts on every push to `main` that touches this folder or the deployment record. It also fails if any contract contains a call that replaces its own code.

## Reproduce the six builds

Run from the repository root with Python 3.12 or newer. No wallet or secret keys are needed.

```sh
python scripts/verify_build.py
python scripts/verify_build.py --rebuild
```

The first command checks the source archive and build metadata offline. The second uses Stellar CLI 30.0.1, Rust 1.99.1 and the `wasm32v1-none` target. It extracts the archive in a temporary directory, runs six locked builds and checks their outputs against [the recorded Testnet hashes](../deployments/testnet.json). Cargo needs network access unless dependencies are cached. Use `--wasm contracts/wasm` to check existing outputs. To check the live network separately, run `node scripts/judge.mjs`.

[Build records](../deployments/build.json) use the off-chain vocabulary of [SEP-58 draft 0.6.0](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0058.md). Each record binds the same source archive to one Wasm hash and a set of `bldopt` arguments for the default `stellar contract build` command. The toolchain is supplied locally. No historical container digest or SEP-55 attestation is claimed.

To save the exact archive, use `python scripts/verify_build.py --archive nestra-source.tar` with a new output path. The single root is `contracts/`. It contains the build script, toolchain file and each crate's manifest, lockfile and Rust sources. USTAR entries use sorted paths, fixed modes, zero timestamps and LF source files. The SHA-256 of those archive bytes is `source_sha256`. The archive excludes build outputs and credentials. Run `python scripts/test_verify_build.py` to test rejection of modified sources, records and binaries.

## Candidate provenance for the next deployment

Run `python scripts/candidate_build.py` from the repository root with the same tools listed above. The six candidate files under `contracts/target/sep55/` each carry `source_repo=github:jfacundoayala/nestra`. Adding metadata changes their hashes. Keep the current Testnet evidence separate.

The [provenance workflow](../.github/workflows/attest-contracts.yml) runs on this repository's main branch when the workflow or candidate builder changes, or on manual request. It builds from the selected commit, checks the source metadata, requests an individual GitHub provenance attestation for each file and verifies each against the workflow and commit before uploading the candidates. It cannot deploy them. Local builds produce no GitHub attestations.

To check a downloaded file, use the full commit SHA from the successful workflow run and the GitHub CLI.

```sh
gh attestation verify nestra.wasm --repo jfacundoayala/nestra \
  --signer-workflow jfacundoayala/nestra/.github/workflows/attest-contracts.yml \
  --source-digest "$COMMIT_SHA"
```

[SEP-55](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0055.md) ties provenance to the exact Wasm hash. Only claim an attested deployment after matching that hash to the contract on the network.

## Read more

- [The contract](../docs/contract.md): the life of a purchase, every function, how the price is worked out, limits and deadlines.
- [Security](../docs/security.md): who can do what with the money, what must never break and the known risks.
- [Architecture](../docs/architecture.md#the-contracts): how the six contracts fit with the page and the server.
- [Rules and acceptance tests](../docs/rules.md): what the rule names in the tests, such as `P8` or `E3`, mean.
