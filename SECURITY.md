# Security policy

NESTRA keeps every deposit in a Soroban contract until the order is paid or refunded. The shop is paid when the buyer confirms the pickup, when the time to report a problem ends or when the arbiter decides in its favor. This is what protects the money today.

- **The money has four possible destinations.** It can reach the buyer, the shop, the workshop or NESTRA's fee account. NESTRA cannot move deposits, change the rules or replace the contract. None of the six contracts can be upgraded after it is deployed. [Who can do what with the money](docs/security.md#who-can-do-what-with-the-money)
- **Every deposit has a deadline and a way out.** An order is paid or refunded, never both. The one outside dependency is the USDC issuer, which can freeze a balance. [The five rules that must never break](docs/security.md#what-must-never-break) give each one in full.
- **The tests attack those rules.** 115 contract tests pass. Some let anyone take any step in any order and compare what the contract owes with what it holds after each one. We also broke 151 rules on purpose, one at a time. The tests caught 149 and another check covers the other two. [Testing](docs/testing.md) · [Rules broken on purpose](docs/audits/broken-rules.md)
- **The page checks what you sign.** Before a fingerprint or a wallet signs, the page compares the transaction with what you tapped. If anything differs it stops and sends nothing. [In the page](docs/security.md#in-the-page)
- **The code on Stellar is this code.** GitHub [builds the contracts and compares them with the deployed ones](https://github.com/jfacundoayala/NESTRA/actions/workflows/verify-contracts.yml). `node scripts/judge.mjs` checks the deployed contracts against the recorded hashes from your computer and signs nothing.

The [threat model](docs/audits/threat-model.md) lists each threat, what stops it, how we checked it and what is still open.

Our team reviewed the contracts in repeated rounds. The findings, their fixes and the tests that keep them fixed are in [What we found](docs/audits/reviews.md). NESTRA runs on Stellar Testnet with test funds, and an independent audit comes before any version with real money.

## Report a problem

[Open an issue](https://github.com/jfacundoayala/NESTRA/issues/new/choose). The project uses test funds only, so the report can be public. Tell us what you did, what you expected and what happened. If it is about a purchase, add the link to its transaction.

The version we maintain is the one in `main`, which is also the one on [nestramarket.vercel.app](https://nestramarket.vercel.app).

## Temporary checkout accounts

Without a wallet, the fixed-price checkout uses disposable Testnet accounts in browser memory. With one, the buyer's account is their own and the other accounts are disposable. Keep the tab open until pickup is confirmed. Reloading or closing the tab loses access to those keys. Share only public transaction links in reports. Never post private keys, recovery phrases or browser storage.

## Known limits on Testnet

- The demo contract gives test USDC to anyone who calls `prepare`. That is on purpose and only on Testnet. The site tops it up when it runs low.
- One person with many accounts can take several spots with deposits they get back later. Nobody loses money, but the others wait. A version with real money needs a minimum deposit or a list of accounts.
- The arbiter can only approve the normal payment of a disputed order or refund that buyer. In the demo our team holds the arbiter key. An independent arbiter is the next step for a real service.

## Where to read more

| To see | Read |
|---|---|
| Who can do what with the money, and what must never break | [Security](docs/security.md) |
| Each threat, what stops it and what is still open | [Threat model](docs/audits/threat-model.md) |
| What we found and how we fixed it | [Reviews](docs/audits/README.md) |
| The audit status of the code we did not write | [Third-party code](THIRD_PARTY.md) |
