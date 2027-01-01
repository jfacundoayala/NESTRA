# Pay the quoted amount on Stellar Testnet

**Five accounts funded one order with exactly the amount each owed: 243.36 test USDC and zero change.** They are test accounts created by our script. Mary deposited 14.6848 test USDC. Her final cost was 14.6848. No buyer needed to claim change. A second order shows how buyers recover their deposits when the group falls short.

The same deployed NESTRA contract supports two ways of purchasing. The [interactive walkthrough](https://nestramarket.vercel.app/?lang=en#/last-spot) lets buyers commit before they know the final volume price. Mary deposits 20 and recovers 5.3152. The separate integration test below offers a single conditional price that applies only once the group reaches five boards. It has no more expensive fallback.

## Share a payment receipt

[Open the public receipt for order 1673](https://nestramarket.vercel.app/?lang=en#/receipt/1673). The URL contains only a public order number and language. Each visit reads the campaign from Stellar Testnet and checks the fixed tier, quantities, cutting costs, five paid positions and zero change before displaying the total. An incomplete order or a missing ledger record cannot produce a verified receipt. If Stellar does not answer, the page says so and offers to try again. This is a test payment summary, not a tax invoice.

Orders 1673 and 1672 live on Stellar Testnet. After a Testnet reset they must be regenerated with the script below, and the order numbers updated here, in the README, in `web/src/purchase/fixedOffer.ts` and in `web/e2e/exact.spec.ts`.

## Try the browser checkout

The example price is valid for opening an order for 15 minutes. Before funding the temporary accounts, the browser checks the expiration against local time and Stellar ledger time. If either clock says the price expired, the page says so and offers to refresh it. Refreshing an expired example requires a new click to deposit. The price itself is a fixed example and does not change when refreshed. Once opened, the contract fixes the price and sets a separate two-minute deadline for the group. Commercial suppliers would provide their own terms and expiration dates.

[Open the fixed-price order](https://nestramarket.vercel.app/?lang=en#/exact). The browser prepares temporary Testnet accounts for all participants. Deposit the displayed amount, wait for the closing deadline, then confirm the simulated pickup. Keep the tab open. Reloading discards the temporary keys. The app checks the five paid positions and verifies that each returned amount is zero.

Follow a completed browser run from [deposit](https://stellar.expert/explorer/testnet/tx/815149d6efc29d41757dfdc467374c2f94d513e2c2b77112b204918dc06716e7) through [settlement](https://stellar.expert/explorer/testnet/tx/18f50b3e378996661c9b86e7abe4fd33d86d7f2d61f3b68b2ad562ab7fbda752) and [pickup](https://stellar.expert/explorer/testnet/tx/1ce6e8ed5d9f9c4057576655b5262210deffcbe18352541e50f75c0fe7348695). The separate script below also tests an incomplete group.

## Check the two orders

| Testnet order | Evidence | Result |
|---|---|---|
| 1673, target met | [Mary deposits](https://stellar.expert/explorer/testnet/tx/8a28b84e3c278cbef58de85ddab5204f306a96f12efb7e4e2bf7ca2299103580) · [Group settles](https://stellar.expert/explorer/testnet/tx/7e04f2d85a32bb35b849fa8f411ffd400a1a6aadff96f0f8a834a227a986c8ca) · [Mary confirms pickup](https://stellar.expert/explorer/testnet/tx/970e00c7dc9945ec797a41b42e94ebf22feaa1f832528643f7797c995cdaa144) | The five deposits cover the final price exactly |
| 1672, target missed | [Mary recovers her deposit](https://stellar.expert/explorer/testnet/tx/046c9af2a6580f68280dba6b3311b979222caf9793550bf758b679ff68144dbb) | The full 14.6848 test USDC returns to Mary |

Two businesses deposited 81.12 each. The three buyers sharing the final board deposited 44.928, 21.5072, and 14.6848. Their combined 243.36 test USDC covers 187.20 for the supplier, 37.44 for cutting, and 18.72 in fees. The script checks the balances and confirms zero change on all five paid positions.

## Reproduce the test

Use Node.js 24 and install the web dependencies with `npm ci` in `web`. From the repository root, run:

```sh
node scripts/exact-deposit.mjs --testnet
```

The script creates two new orders with temporary accounts and test assets. It waits for the closing deadlines. Allow several minutes and a working internet connection to Stellar Testnet, Friendbot, and the test asset market. Each run produces new identifiers. No user keys or real funds are required.
