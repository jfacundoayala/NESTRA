# Pay the quoted amount on Stellar Testnet

**Five accounts funded one order with exactly the amount each owed: 243.36 test USDC and zero change.** They are test accounts created by our script. Mary deposited 14.6848 test USDC. Her final cost was 14.6848. No buyer needed to claim change. A second order shows how buyers recover their deposits when the group falls short.

The same deployed NESTRA contract supports two ways of purchasing. The [interactive walkthrough](https://nestramarket.vercel.app/?lang=en#/last-spot) lets buyers commit before they know the final volume price. Mary deposits 20 and recovers 5.3152. The separate integration test below offers a single conditional price that applies only once the group reaches five boards. It has no more expensive fallback.

## Share a payment receipt

[Open the public receipt for order 1673](https://nestramarket.vercel.app/?lang=en#/receipt/1673). The URL contains only a public order number and language. Each visit reads the campaign from Stellar Testnet and checks the fixed tier, quantities, cutting costs, five paid positions and zero change before displaying the total. An incomplete order or a missing ledger record cannot produce a verified receipt. If Stellar does not answer, the page says so and offers to try again. This is a test payment summary, not a tax invoice.

Orders 1673 and 1672 live on Stellar Testnet. After a Testnet reset they must be regenerated with the script below, and the order numbers updated here, in the README, in `web/src/purchase/fixedOffer.ts` and in `web/e2e/exact.spec.ts`.

## Try the browser checkout

The example price is valid for opening an order for 15 minutes. Before funding the temporary accounts, the browser checks the expiration against local time and Stellar ledger time. If either clock says the price expired, the page says so and offers to refresh it. Refreshing an expired example requires a new click to deposit. The price itself is a fixed example and does not change when refreshed. Once opened, the contract fixes the price and sets a separate 60-second deadline for the group. Commercial suppliers would provide their own terms and expiration dates.

[Open the fixed-price order](https://nestramarket.vercel.app/?lang=en#/exact). The browser prepares temporary Testnet accounts for all participants. The other four buyers deposit at the same moment, and so do their pickups at the end, which keeps the run to about two minutes. Deposit the displayed amount, wait for the closing deadline, then confirm the simulated pickup. Keep the tab open. Reloading discards the temporary keys. The app checks the five paid positions and verifies that each returned amount is zero.

Follow a completed browser run from [deposit](https://stellar.expert/explorer/testnet/tx/815149d6efc29d41757dfdc467374c2f94d513e2c2b77112b204918dc06716e7) through [settlement](https://stellar.expert/explorer/testnet/tx/18f50b3e378996661c9b86e7abe4fd33d86d7f2d61f3b68b2ad562ab7fbda752) and [pickup](https://stellar.expert/explorer/testnet/tx/1ce6e8ed5d9f9c4057576655b5262210deffcbe18352541e50f75c0fe7348695). The separate script below also tests an incomplete group.

## Use your own wallet

On the same screen, **Enter with your Stellar wallet** puts your own account in Mary's spot. The deposit is exactly 14.6848 test USDC, so there is no change to claim afterwards. The screen says how many times the wallet will ask before you choose it. On January 1, 2027 a buyer did it with their own Varial wallet: [deposit of exactly 14.6848 USDC](https://stellar.expert/explorer/testnet/tx/616a689b1641f3228704722941d2c19cb659d7e3dd3b86066deb6a154faa1878) and [pickup that paid the shop and the workshop](https://stellar.expert/explorer/testnet/tx/76a21b3434ad09d62dc017079e278f75062c6d90a53712dd5047d8e8d620cc43).

| The wallet signs | When |
|---|---|
| Enabling this test USDC in the account (`trust` on the token contract) | Only on an account that has never held it, once, before the order is prepared |
| The deposit, `take` with a transfer of exactly 14.6848 test USDC | Every run |
| The pickup, `confirm` | Every run |

That is two signatures, and three on an account's first run. Opening the wallet shares its public address and signs nothing. The first signature cannot be merged into the deposit: only the account itself can allow it to hold an asset, and a transaction that calls a contract makes one call. Any account that already went through the [interactive walkthrough](https://nestramarket.vercel.app/?lang=en#/last-spot) with a wallet holds this test USDC and signs two times.

The wallet needs no test USDC beforehand. The page sends the account exactly the 14.6848 the order needs, in the same transaction that funds the temporary accounts, and a new account gets its test XLM from Friendbot. The account sends its own transactions and pays their network fees in test XLM. Before the wallet is asked, the page compares the whole transaction with what was tapped. It compares what the wallet returns before sending it.

An order with a wallet stays open for four minutes instead of one, so that a person has time to read and approve. The page prepares the order first, which takes about one minute, and then shows the time left to deposit. The deposit transaction expires when the group closes. One that is approved after that is not taken by the network and nothing is deposited. Allow about six minutes for the whole run.

### If a run stops after your deposit

The page asks Stellar again when a question about the time goes unanswered while the group closes, so one lost answer does not stop a run. If the run stops anyway, the screen keeps the step it was on. **Continue** asks the contract where the order stands and goes on from there: it closes the order if nobody did, marks it ready if it is not, and asks only for the confirmations that are missing. The wallet is not asked to sign the deposit again. If Stellar never said whether the deposit got in, the page asks for that transaction first, and asks the wallet again only when the answer is no and the group is still open.

Before the wallet is asked for the deposit, the page saves three public facts in the browser: the order number, the wallet's address and the group's deadline. It saves no key. If the tab is reloaded after the deposit, the temporary shop key is gone and nobody marks the order ready, so the deposit stays in the contract. The screen then shows that order and the time from which the deposit can be asked for. From 10 minutes after the group's deadline, **Get my deposit back** calls `settle`, if the order is still open, and `claim(id, buyer)` from a new temporary account. The contract lets anyone make those two calls and sends the whole deposit only to the buyer's account, so the wallet signs nothing. If the shop did mark the order ready before the tab was reloaded, the deposit pays for the piece and the screen says it cannot be asked back.

[`web/e2e/exact-wallet.spec.ts`](../web/e2e/exact-wallet.spec.ts) runs the route on Testnet with real transactions. A stand-in signer takes the place of the wallet library. The first test runs two orders with the same account and counts three approvals on the first run and two on the second, 14.6848 out of the account each time and nothing returned. The second test cuts the page off from Stellar's clock after the deposit until the run stops, continues it with one tap and no second deposit signature, then reloads the tab after the deposit of another order and gets the 14.6848 back without the wallet. Run them with `CI=1 VITE_NETWORK=testnet npx playwright test exact-wallet` in `web`. Allow about 35 minutes.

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
