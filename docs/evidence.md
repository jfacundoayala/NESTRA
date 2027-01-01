# Evidence

One page for whoever judges or checks NESTRA. Each row says what is proved and how to see it. [Every claim with its proof](claims.md) is the long version. Everything runs on Stellar **testnet** with test money.

## What is proved

| What | How to check it | Result |
|---|---|---|
| A purchase works from the deposit to the pickup | [The last spot](https://nestramarket.vercel.app/?lang=en#/last-spot), no wallet needed | [Deposit](https://stellar.expert/explorer/testnet/tx/b04f4d8a5e03266743b22586269ec4779c3607eb1aee66651fd279d32791f2ed), [close](https://stellar.expert/explorer/testnet/tx/ff8cf1d488b94062d847e31b523f622fbeed15de0fe009513201da5e899ae2c6), [5.32 back](https://stellar.expert/explorer/testnet/tx/ba01e527bb55b03ec52b644023c1e15a7ca4b898d7c78a78f517a94ad08fe26c), [ready](https://stellar.expert/explorer/testnet/tx/1210d8a9654f432db5bbc48e54ade7722c80db62541ad61094fd54efeb602820), [pickup](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc) |
| A Varial wallet deposits the exact amount in the fixed-price order | Done on January 1, 2027 | [Deposit of 14.6848](https://stellar.expert/explorer/testnet/tx/616a689b1641f3228704722941d2c19cb659d7e3dd3b86066deb6a154faa1878), [pickup that pays the shop and the workshop](https://stellar.expert/explorer/testnet/tx/76a21b3434ad09d62dc017079e278f75062c6d90a53712dd5047d8e8d620cc43) |
| A buyer completes the purchase with their own Varial wallet | Done on January 1, 2027 | [Deposit](https://stellar.expert/explorer/testnet/tx/2f6b0209f36435444d86d45be8285d97061f6df3bc624bf7ac78ff1b3f24dc52), [close](https://stellar.expert/explorer/testnet/tx/79e61d2aae6ffe0d10af5568f2e2a86262e571923f2de0c3e006d52a35bdfb41), [5.32 back](https://stellar.expert/explorer/testnet/tx/149a3e7f9f73e4636eda29ea2871b24a795e42d243bc3001478fcbeafb1f1c55), [pickup](https://stellar.expert/explorer/testnet/tx/63110a965e6f8ccdc7ad06a00203b8dfb61cb1c7fa5ce9e8db119d0fe706c21c) |
| The money comes back if the shop is late or the group does not fill up | [What if something goes wrong?](https://nestramarket.vercel.app/?lang=en#/what-if) | [Late shop](https://stellar.expert/explorer/testnet/tx/5d8dac961d132e5af25f3c579ee7815d9ff18f8774f5fd8c386c89c8f382ddb8), [no group](https://stellar.expert/explorer/testnet/tx/5f6dc47336b1fae93d629d95dbe2710b45a80e77f72ebf16526097ab868941e0) |
| The contract refuses to be cheated | `node scripts/judge.mjs` | Ten attempts and ten refusals |
| The contract holds what it owes | `node scripts/solvency.mjs` after `npm ci` in `web` | 1,698 purchases read on December 31, 2026 and a difference of 0. They are tests and demo visits |
| The contracts on testnet are built from this code | [GitHub verification](https://github.com/jfacundoayala/nestra/actions/runs/51842942854) | The six match |
| The rules are tested | `cargo test --locked` in `contracts/nestra` | 82 passed and 1 ignored. All the contracts have 115 |
| The page is tested | `npm test` in `web` and [CI](https://github.com/jfacundoayala/nestra/actions/workflows/ci.yml) | 1,427 unit tests and browser checks in Chromium and WebKit |

**Every transaction in this table was on the network on January 1, 2027.** Stellar Testnet is [reset 2 to 4 times a year](https://developers.stellar.org/docs/networks#testnet-and-futurenet-data-reset) with at least two weeks' notice, and on that day Stellar's docs had no reset date for 2027. After a reset these links stop working until `scripts/deploy.sh testnet` deploys the contracts again, the orders shown here are made again and their numbers and hashes are updated in these pages and in `scripts/judge.mjs`.

## What is simulated

People, shops, workshops, demo prices and the notice that the goods are ready. **Bulk** and **Explore** too, except the last spot at Taller Norte.

## What comes next

- **Demand.** NESTRA starts from a real purchase: Lucía's team bought a full board at a lumberyard for a university project and brought nearly half of it home. Six classmates were asked informally, and three written answers tell how they buy. [Field notes](field-notes.md). Next: the [first real orders](pilot.md#the-first-real-orders) in Resistencia.
- **Shops.** In Resistencia, 14 shops across seven material categories told us they could receive one combined order. [Supplier inquiry](supplier-inquiry.md). Next: the fee, the payment timing and USDC.
- **Savings.** Calculated at published prices, without delivery. [The sums](business-model.md#what-people-really-save).
- **Fingerprint.** Tested in desktop browsers with a stand-in fingerprint. Next: a real phone.
- **Outside review.** An independent audit of the contracts is next.

## The contracts

**Six contracts and four fixed addresses.** Each contract has one job and the main one is enough for a purchase. [Demo](https://stellar.expert/explorer/testnet/contract/CAHYEA6Q7KF47NT3LCG3PXALW46FROLMZTAB6OOX4TWEIY6FHP3YDCKJ) prepares each visit, [Gate](https://stellar.expert/explorer/testnet/contract/CAC6IRSJMOVM5ENYZXQOSGQU7RBGTQGIAP6WUGOV4ZXOD7SMWP6C5KEJ) receives the orders that agents pay with x402 and [Permit](https://stellar.expert/explorer/testnet/contract/CAEQDFUOKJSVMGRACB4XZ3F42KA2A5ERL5RAPAU6Y33V4QCKWESGBHPX) keeps the limit you give your agent. The other two get a new address each time. Mailbox has one for each agent order and Person has one for each automatic buyer. [What each one does](architecture.md#the-contracts).

## The command

**One command.** It tries to cheat the live contract in ten ways and gets ten refusals. It needs only Node 22 or newer. Stellar's simulator runs the calls, so nothing is signed or sent. A line with `??` means that the network did not answer, so run it again. Some of its lines:

```text
$ node scripts/judge.mjs
  ok    nestra, which holds the money: 1bfc9d07…
  ok    20.00 went in, 5.32 came back, so Mary paid 14.68
  ok    Take the same money back twice: refused, error 108 NothingToClaim. The same call worked once, in ba01e527…
  ok    Take the free spot with the money of somebody who did not sign: refused, Error(Auth, InvalidAction). With the signature taken as given it says yes
26 ok, 0 FAIL, 0 could not be checked, 1 skipped. It took 1 seconds.
```

After `npm ci` in `web` it also compares what the contract holds with what it owes. The difference was 0 on December 31, 2026.

**Where it reads.** The command asks Stellar RPC for the live state and the refusals. It asks Horizon for the old transactions of the finished order, because the public RPC keeps only about 7 days. Stellar's docs say Horizon is nearing end-of-life, so a real service would keep its own index of its events. That is on the [roadmap](roadmap.md#finish-what-is-open).
