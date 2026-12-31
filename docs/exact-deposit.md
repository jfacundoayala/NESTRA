# Pay the quoted amount on Stellar Testnet

**Five buyers funded an order with exactly the amount each owed.** Mary deposited 14.6848 test USDC. Her final cost was 14.6848. No buyer needed to claim change. A second order shows how buyers recover their deposits when the group falls short.

The same deployed NESTRA contract supports two ways of purchasing. The [interactive walkthrough](https://nestramarket.vercel.app/?lang=en#/last-spot) lets buyers commit before they know the final volume price. Mary deposits 20 and recovers 5.3152. The separate integration test below offers a single conditional price that applies only once the group reaches five boards. It has no more expensive fallback.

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
