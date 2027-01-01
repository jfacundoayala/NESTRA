# Third-party code

Everything in this repository is ours except what is listed here. Exact versions are in each `Cargo.lock` and in `web/package-lock.json`.

| Piece | Version | License | Used for |
|---|---|---|---|
| [soroban-sdk](https://github.com/stellar/rs-soroban-sdk) | 30.1.0 | Apache-2.0 | The contracts |
| [@stellar/stellar-sdk](https://github.com/stellar/js-stellar-sdk) | 17.5.0 | Apache-2.0 | Talking to Stellar from the web page |
| [@google/genai](https://www.npmjs.com/package/@google/genai) | 3.12.0 | Apache-2.0 | The ideas and pictures of Inspire, from the server |
| [smart-account-kit](https://www.npmjs.com/package/smart-account-kit) | 0.11.1 | Apache-2.0 | The account opened with a fingerprint or face |
| [@simplewebauthn/browser](https://github.com/MasterKale/SimpleWebAuthn) | 13.3.0 | MIT | Asking the device for the fingerprint or face |
| [@creit.tech/stellar-wallets-kit](https://github.com/Creit-Tech/Stellar-Wallets-Kit) | 2.8.0 | MIT | Connecting a wallet the person already has |
| [@x402/core, @x402/stellar](https://github.com/x402-foundation/x402) | 2.35.0 | Apache-2.0 | Payments from AI agents |
| [@vercel/functions](https://github.com/vercel/vercel) | 4.0.7 | Apache-2.0 | Lets the server finish a purchase after it answers |
| [uqr](https://github.com/unjs/uqr) | 0.1.3 | MIT | The QR code to share an open unit |
| [React](https://react.dev) | 19.3.1 | MIT | The screens |

**One version we set by hand.** `@stellar/stellar-sdk` 17.5.0 asks for axios 1.20.0. That version has two published security advisories, [one fixed in 1.21.0](https://github.com/advisories/GHSA-6746-99mh-37fc) and [one fixed in 1.22.0](https://github.com/advisories/GHSA-26pv-57r2-4g6r). The `overrides` entry in `web/package.json` sets axios 1.23.0, which has both fixes.

**What comes with Stellar Wallets Kit.** The page loads three parts of the kit and nothing else of it: `modules/varial`, `modules/xbull` and `modules/albedo`, from the one file [`web/src/stellar/wallet.ts`](web/src/stellar/wallet.ts). With them the built page carries the library of each wallet:

| Piece | Version | License |
|---|---|---|
| [@stellar/freighter-api](https://github.com/stellar/freighter) | 6.0.0 | Apache-2.0 |
| [@creit.tech/xbull-wallet-connect](https://github.com/Creit-Tech/xbull-wallet-connect) | 0.4.0 | Its package names none |
| [@albedo-link/intent](https://github.com/stellar-expert/albedo) | 0.12.0 | MIT |

The same file of the built page also carries what those three and the kit use: preact and @preact/signals (MIT), rxjs (Apache-2.0), tslib (0BSD), and tweetnacl and tweetnacl-util (Unlicense).

The kit also declares packages for wallets this page does not offer: WalletConnect and Reown, Ledger, Trezor, Lobstr, MetaMask, and the HOT wallet with its NEAR and Solana libraries. `npm ci` installs them, and `wallet.ts` never imports them, so they are not in the page that is built. They are why `npm audit --omit=dev` in `web/` reports 33 findings (13 high, 7 moderate, 13 low) where it reported none before the kit. All 33 come from these advisories, each in a package that arrives only through the kit:

| Package | Severity | Advisory | Arrives through |
|---|---|---|---|
| es-toolkit 1.39.3 and 1.44.0 | High | [GHSA-mc5p-3gj7-h877](https://github.com/advisories/GHSA-mc5p-3gj7-h877) | `@walletconnect/core` |
| zod 3.22.4 | High | [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) | `@reown/appkit-wallet` |
| semver 7.7.1 and 7.7.2 | Moderate | [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) | `@stellar/freighter-api`, `@reown/appkit` |
| stream-json 1.9.1 | Moderate | [GHSA-528h-pc64-c93x](https://github.com/advisories/GHSA-528h-pc64-c93x), [GHSA-hqr4-qq8f-hg3x](https://github.com/advisories/GHSA-hqr4-qq8f-hg3x), [GHSA-mjw6-4jj6-33hc](https://github.com/advisories/GHSA-mjw6-4jj6-33hc) | `@hot-wallet/sdk` (Solana) |
| uuid 8.3.2 | Moderate | [GHSA-w5hq-g745-h8pq](https://github.com/advisories/GHSA-w5hq-g745-h8pq) | `@hot-wallet/sdk` (Solana) |
| elliptic 6.6.1 | Low | [GHSA-848j-6mx2-7j84](https://github.com/advisories/GHSA-848j-6mx2-7j84) | `@hot-wallet/sdk` (NEAR) |

The other findings are the packages that depend on these. Only one of the six is declared by something the page does load: `@stellar/freighter-api` asks for semver 7.7.1. Its published build does not carry semver, and the file of the wallets in the built page has none of its code. We set no version by hand here, unlike axios: each of these packages is asked for at one exact version or at an older major than the one with the fix, so an override would put in a version its user never declared, for code the page does not run. The fix `npm audit` offers is the kit at 1.9.2, an older major. These findings go when the kit updates what it declares.

**Two contracts we did not write.** The fingerprint account and the contract that checks its signatures are OpenZeppelin's smart account code, as already deployed on Stellar Testnet. We use them untouched, by hash. `scripts/deploy.sh` downloads them for the local network and stops if the hash is not the expected one.

| Contract | Wasm hash |
|---|---|
| Account | `c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1` |
| Signature verifier | `e63a030d0f1a1481e36059a4837c433083b33e704c1f9625b7314795b6d72b76` |

That account hash is version 0.8.0, as [the list of builds of Smart Account Kit](https://github.com/stellar/smart-account-kit/blob/main/docs/deployments-stellar-accounts-0.8-2026-10-25.md) shows. It already has the fix for [a published security advisory](https://github.com/OpenZeppelin/stellar-contracts/security/advisories/GHSA-jpg9-m7w4-c7wc) about accounts that accept another account or contract as a signer. Our page opens each account with one fingerprint key and adds no other signer.

**Audit status of this code.** Smart Account Kit says in its README that the SDK has not had an independent security audit. It also says that OpenZeppelin's contracts have [a separate audit](https://www.openzeppelin.com/news/stellar-contracts-rc-v0.7.0-audit) and that the deployed 0.8.0 build uses later source than the audit covered. Treat the fingerprint account as Testnet software. Unlike our own contracts, the account contract can be upgraded with the approval of its own passkey.

**Fonts.** Jost for the name and Space Grotesk for titles. Both are under the SIL Open Font License 1.1 and their license files are next to them in `web/public/fonts`. The rest of the text uses Arial, which comes with the device.

Tools used only to build and test: Vite, TypeScript, Vitest, Playwright, @x402/fetch, jsQR and the Stellar CLI.
