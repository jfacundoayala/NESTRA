# Agents

Buyers can reserve a piece themselves or delegate the purchase. A buyer who uses an external agent can ask it to check for an opening and pay through x402. The practice agent in the web app uses a spending limit instead. NESTRA does not run a continuous shopping service.

## Verify an x402 purchase

Open [the agent demo](https://nestramarket.vercel.app/?lang=en#/agent) and expand **Verify an x402 payment on Stellar Testnet**. These are public receipts for order **1670**. Reading them requires no account or payment.

| What happened | Stellar Testnet evidence |
|---|---|
| Our test client, built with `@x402/fetch`, requested the last piece, received HTTP 402, then paid the deposit | [20.0000 USDC deposited, ledger 6,527,109](https://stellar.expert/explorer/testnet/tx/e9a2a52b8fb484b0274e22bfd223320a69bfea9c3bd3aa00cea80f00eabb3a6f) |
| The order contract placed the deposit into the shared purchase | [Piece reserved, ledger 6,527,110](https://stellar.expert/explorer/testnet/tx/437a7fb2f9b6ec8cf110af2863a7ed7ab21b3198620caedb20942dc162a76ffc) |
| The group price was set and the difference returned | [5.3152 USDC returned, ledger 6,527,112](https://stellar.expert/explorer/testnet/tx/5033c4be3b378ce648b24ea3b0648bf6929a11b0d70a8b9b6238a28081a56250) |

The buyer's balance fell by **14.6848 test USDC**. The page rounds this to 14.68. Requesting the same receipt again left the balance unchanged. This test ended before the buyer confirmed pickup. All funds are test assets.

To repeat [test A14](../web/e2e/agent.spec.ts) from the repository root, use Node.js 24 and a POSIX shell. The test creates temporary accounts using Friendbot. It submits a new Testnet order and verifies the receipts through Stellar RPC. No personal account or wallet is needed.

```sh
cd web
npm ci
SITE=https://nestramarket.vercel.app VITE_NETWORK=testnet npm run e2e -- agent.spec.ts --grep 'A14: an agent'
```

## Check the spending cap

The [A14 test](../web/e2e/agent.spec.ts) checks the x402 Foundation's stock client (`@x402/fetch` with `@x402/stellar`) against a 20 USDC deposit request from NESTRA. It replays the real HTTP 402 response locally for the lower cap, then makes a live Testnet purchase at the higher cap.

| Per-payment cap | What happened | Evidence |
|---|---|---|
| 15 USDC | The client stopped before submitting a payment. The balance stayed at 50 USDC. | A14 checks the client error, request count and balance. A blocked request has no transaction hash. |
| 20 USDC | Order 1671 received 20 USDC. The buyer recovered 5.3152 USDC and retained 35.3152 USDC. | [Payment](https://stellar.expert/explorer/testnet/tx/a6f0253d05df9416cbdef4fb9de9d2389f0b1a268be223c5466dc4d66c17c601) · [Reservation](https://stellar.expert/explorer/testnet/tx/326f48162c1a436b019013dba31e9719623bca0f4fde812f37e798108a9e2a95) · [Return](https://stellar.expert/explorer/testnet/tx/cd43ff2f70de425716afd3930c471a9942ad554187155d8b12370aca119b1421) |

The cap applies to the amount requested up front, even if the final cost is lower. It limits one payment in this client. For a cumulative budget enforced on Stellar, see [delegated spending](#with-a-limit) and test A19. Stellar's docs say the same. x402 on Stellar has no policy layer today, and the real bound is the balance of the paying account or a token allowance ([Spending limits](https://developers.stellar.org/docs/tools/cli/agent-cli/guides/pay-for-apis-x402#spending-limits)). The allowance is what **With a limit** uses.

## Two ways to participate

| | [Its own money](#its-own-money) | [With a limit](#with-a-limit) |
|---|---|---|
| Who pays | The agent, with [x402](https://x402.org) | The person. The agent never holds the money |
| What the person signs | Nothing | One permission for this agent, in this shop, up to this much, until this date |
| What the agent needs | Test USDC in an account that can hold it. A `G…` account needs a USDC trustline and its own XLM reserve. It pays no network fee for the payment | A Stellar key and a little XLM for the network fee |
| Who enforces the limit | The agent's x402 client (`spendControls`), outside Stellar | The USDC token's allowance for the amount and the date. Our permit contract for the shop |
| Where the unspent money goes | To the refund address the agent gives | To the person, always |

Either way a contract holds the money until the pickup and **only the person can confirm it**. The x402 `exact` scheme we use settles the payment to the `payTo` address during the request, which fits paying a seller right away. Here `payTo` is a contract made for that order, and the shop is paid when the person has the piece. The buyer signs one `transfer` of that amount to `payTo` on the USDC contract ([what the payer signs](https://developers.stellar.org/docs/build/agentic-payments/x402/seller-and-agent-guide#what-the-payer-signs)). `payTo` may be a contract address (`C…`), which needs no trustline ([Stellar's guide](https://developers.stellar.org/docs/build/agentic-payments/x402/seller-and-agent-guide#networks-assets-and-trustlines)). The waiting happens after that payment, inside our contracts. If the spot was already taken, the same `enter` call that tries to use the payment sends it back. Money that is already in a purchase never returns by itself. Someone has to ask the contract for it with `claim`, and for these orders `collect` in the mailbox makes that call and anyone can send it.

**What exists today**

- **Testnet only.** Our server is its own x402 facilitator. It verifies and settles each payment with `ExactStellarScheme` from `@x402/stellar/exact/facilitator`. The account that pays the network fees is new each time the server starts and gets its test XLM from Friendbot. Friendbot does not exist on the main network, so this setup cannot run there. Stellar's docs also describe [running your own facilitator](https://developers.stellar.org/docs/build/agentic-payments/x402/built-on-stellar). On the main network we would need to fund that account or use a hosted facilitator, such as the Build on Stellar Relayer with OpenZeppelin's x402 plugin.
- **Not listed in a catalog.** An agent finds the spot through `/api/agents`. We do not publish the x402 Bazaar discovery extension.
- **x402 and not MPP.** NESTRA does not use MPP, [another agentic payment protocol on Stellar](https://developers.stellar.org/docs/build/agentic-payments/mpp), which settles without a facilitator.
- **One fixed demo spot.** [`/api/agents`](https://nestramarket.vercel.app/api/agents) lists one spot, the 460 × 304 mm piece of the demo with a deposit of 20 test USDC. Our server sets up the group order behind it and prepares a new one when the spot is taken. An agent cannot yet choose a material or a size.
- **The shop is our Demo contract.** No real shop is behind it.
- **You have to raise the client's cap.** The `@x402/fetch` client refuses any payment above 1 dollar by default and the deposit is 20 test USDC. [The buyer recipe](#a-buyer-in-twenty-lines) shows the setting.

**[Try it with the practice agent](https://nestramarket.vercel.app/?lang=en#/agent)** if you do not have one. The practice agent uses a limit and not x402.

## With a limit

The person opens [**Buy with your AI agent**](https://nestramarket.vercel.app/?lang=en#/agent), signs in with a fingerprint or face and chooses the agent, the limit and how long it lasts. One touch signs it. The page has a practice agent, so you can see how it works without an agent of your own, and keeps a list of what each agent bought.

The agent then signs **one contract call**, and either it gets the spot or no money moves:

1. `GET /api/agents`. Each spot has a `withALimitFromYourPerson` block with the contract, the call and its arguments.
2. Set `owner` to your user's account, and sign the call with the key they allowed:

```sh
stellar contract invoke --network testnet --source <the agent's key> \
  --id CAEQDFUOKJSVMGRACB4XZ3F42KA2A5ERL5RAPAU6Y33V4QCKWESGBHPX \
  -- buy --owner <your user's account> --purchase <from the list> --shared 0 --seat 2 --limit 200000000
```

3. `GET` the link in `then`. It closes the purchase, sends the change to the person and returns the receipt with `seeYourOrder`. Give them that link. This link **never asks for money**: if the order did not go through, it answers `404` and says so.

| Argument | Type | What it is |
|---|---|---|
| `owner` | Address | The person. They own the order and get the change |
| `purchase`, `shared`, `seat` | u32 | The spot, as the list gives it |
| `limit` | i128 | The most this order can cost, in units of 0.0000001 USDC. `200000000` is 20 USDC |

**All of `limit` counts against the permission,** even if the order ends up costing less. With a permission of 30, an order of 20 that costs 14.68 leaves 10 to spend. The other 5.32 goes back to the person, not to the agent's limit.

| Error | Meaning | What to do |
|---|---|---|
| `301` | No permission: it was never given, it was removed or it expired | Ask your user |
| `302` | The order could cost more than what is left of the limit. Nothing moved | Ask your user |
| `303` | NESTRA did not accept the order: the spot is gone, or `limit` is below the deposit in the list. Nothing moved | Read the list again, and send `limit` exactly as given |
| `304` | You already have this same order | Open the `then` link |
| `305` | Only the person can get this one: the limit is zero or the date has passed | |
| `306` | That purchase is from a shop your user did not choose. Nothing moved | Buy only from the `shop` that `get_permit` returns, or ask your user |
| `10` | This one comes from the USDC contract: your user has less money than the order needs. Nothing moved | Ask your user |

If the transaction was accepted and then **failed** on the ledger, someone else took the spot a moment before: nothing moved, so read the list again. If you **do not know** what happened, wait until your transaction has expired (its time bounds have passed) and open the `then` link: it says whether the order went through. `left` also tells you how much of the limit remains. Buying again without checking can take a second spot, because two different spots are two orders.

```sh
stellar contract invoke --network testnet --send=no --source-account <any account> \
  --id CAEQDFUOKJSVMGRACB4XZ3F42KA2A5ERL5RAPAU6Y33V4QCKWESGBHPX -- left --owner <your user's account>
```

`get_permit` returns the agent, the `shop`, the original limit and `until`, the last ledger in which it can buy. A new ledger closes about every 5 seconds. A limit can last at most about 180 days, the longest the network keeps an entry (3,110,400 ledgers when we read it on January 1, 2027). A later `until` makes `allow` fail with an error of the network or of the USDC contract, not with `305`. `get_orders` returns the last 20 orders bought for that person, so they can find them even if the agent says nothing.

A complete agent of this kind is the test `G11` in [`web/e2e/agent.spec.ts`](../web/e2e/agent.spec.ts). It uses only what `/api/agents` says.

**What the limit does not do**

- It controls how much and in which shop. It does not control what. The agent still chooses the spot.
- Trusting a shop includes trusting the workshops it chooses, and a workshop sets the price of its own shared units. An agent secretly working with one of them could make bad purchases, up to the limit. The person can still report a problem with each order.
- Each person has one permission at a time, and a new one replaces the one before. Removing it does not cancel what was already bought.
- The contract remembers the last 20 orders of each person. Older ones still work, but this list no longer shows them. Their events stay in Stellar's history, while the public RPC serves only about the last 7 days of events.

## Its own money

### For the person

1. Open **My Projects → Materials → Buy with your AI agent** and sign in with your fingerprint or face.
2. Copy the request and give it to your agent. It already contains your account as the `owner`.
3. When the agent finishes, it gives you a link. Open it to see the order.
4. After picking up the piece, confirm it there. **Only your fingerprint or face can do it.** You can also report a problem.

The `@x402/fetch` client has a default cap of 1 dollar per payment. The deposit is 20 test USDC, so you have to raise that cap first. [How](#a-buyer-in-twenty-lines).

### For the agent

`GET /api/agents` lists the open spots: material, size, deposit, expected cost and an `order` link.

`GET` the `order` link with an x402 client. Before paying, [check the address](#check-the-address-before-you-pay).

| Field | Meaning |
|---|---|
| `purchase` | Already filled in |
| `refund` | The Stellar address that receives what is not spent. It must be able to hold USDC: a `G…` account needs a USDC trustline first |
| `owner` | Optional. The address of the person who will pick it up. If it is missing, the owner is `refund` |

| Answer | Meaning |
|---|---|
| `402` | The price, and the address to pay. If an earlier payment was smaller than the deposit, it also says that it was returned. Scheme `exact`, network `stellar:testnet`, USDC. You pay no network fee |
| `200` | You have the spot. The receipt has every transaction and `seeYourOrder`, the link for the person |
| `202` | The payment was sent, or may have been, but you do not have the spot yet. Open the same link again. You will not pay twice |
| `400` | Something in the order is wrong. Nothing was charged |
| `409` | The spot was taken while you paid. The money went back |
| `410` | The spot is gone. This request did not charge you anything. If you had already paid, open the same link again: you will not pay twice |
| `429` | Too many requests. This request did not charge you anything. If you had already paid, open the same link in a minute: you will not pay twice |
| `503` | Stellar did not answer, so we cannot tell yet whether the payment arrived. Open the same link again |

`HEAD` and `OPTIONS` get an answer and prepare nothing. Any method other than `GET`, `HEAD` or `OPTIONS` gets `405`. The server answers the browser's CORS preflight request, so a client inside a web page is not blocked. Its wallet must support [auth-entry signing](https://developers.stellar.org/docs/build/guides/transactions/signing-soroban-invocations#method-2-auth-entry-signing), which x402 on Stellar requires.

### A buyer in twenty lines

This is what test `A14` in [`web/e2e/agent.spec.ts`](../web/e2e/agent.spec.ts) does, with `@x402/fetch` and `@x402/stellar` 2.35.0. You need Node 24 and a Stellar testnet account with a USDC trustline that holds 20 test USDC. Its secret key goes in `AGENT_SECRET` and its public address in `AGENT_ADDRESS`.

```sh
npm install @x402/fetch@2.35.0 @x402/stellar@2.35.0
```

```js
// buyer.mjs
import { wrapFetchWithPaymentFromConfig } from '@x402/fetch'
import { createEd25519Signer } from '@x402/stellar'
import { ExactStellarScheme } from '@x402/stellar/exact/client'

const NETWORK = 'stellar:testnet'
const USDC = 'CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA' // Circle's test USDC
const signer = createEd25519Signer(process.env.AGENT_SECRET, NETWORK)
const rpc = { url: 'https://soroban-testnet.stellar.org', horizonUrl: 'https://horizon-testnet.stellar.org' }

const payingFetch = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [{ network: NETWORK, client: new ExactStellarScheme(signer, rpc) }],
  // Without this the client stops at 1 dollar. 200000000 is 20 USDC in units of 0.0000001.
  spendControls: { allowedAssets: [{ network: NETWORK, asset: USDC, maxAmountPerPayment: '200000000' }] },
})

const { spots } = await (await fetch('https://nestramarket.vercel.app/api/agents')).json()
const order = spots[0].order.replace(/&refund=.*/, `&refund=${process.env.AGENT_ADDRESS}`)
const answer = await payingFetch(order)
console.log(answer.status, await answer.json())
```

`200` means you have the spot. The receipt has every transaction and the change, 5.32 USDC, goes back to `AGENT_ADDRESS`. To buy for a person add `&owner=` and their address to the link. Then only they can confirm the pickup.

Three things to know before you run it.

- The cap is yours to raise. Without `spendControls` the client refuses to pay 20 USDC and no money moves.
- The answer of `/api/agents` brings this same `spendControls` block, ready to pass to the client.
- If someone takes the spot first you get `409` with the money already back, or `410` before paying. Read `/api/agents` again. Our server then prepares the same spot in a new group order.

### Check the address before you pay

Our server tells you where to pay and an x402 client does not check it. **The contract can tell you the right address**, without us. It sends nothing and costs nothing:

```sh
stellar contract invoke --network testnet --send=no \
  --id CAC6IRSJMOVM5ENYZXQOSGQU7RBGTQGIAP6WUGOV4ZXOD7SMWP6C5KEJ \
  --source-account GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5 \
  -- address_of --order '{"purchase":495,"shared":0,"seat":2,"limit":"200000000",
    "owner":"CCOAFIOHCVOW3JFY5ERVP3K7J6D6LVYNNX5YWNZ3JNLW7PYZGPW36YT7",
    "refund":"GDFRZ75XW3YEKATGC7DE2MKUO76WYTLQQNOFZVDMX24VIDHJUX3LQKYO"}'
```

Put your own `purchase`, `owner` and `refund`. The address it returns must match the `payTo` in the `402`. This example is the [order we published](transactions.md#an-ai-agent-buys-with-x402), and it answers `CB7AWFOHUDH6M2GYQOG77YFRZSOBYN2D7SERDJNGACCDQCAF26LBUK46`. Any existing account works as `--source-account`: it signs nothing. If you gave no `owner`, use your refund address in both.

The address proves which order you are paying, not who published the purchase, because anyone can publish on NESTRA. The purchase itself says who the seller is:

```sh
stellar contract invoke --network testnet --send=no \
  --id CDPDANCHNY6O6YGKH32OCAA5G4WV2O6MXEUT63NLHA56TRMCAPTM5RMQ \
  --source-account GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5 \
  -- get --id 495
```

In the purchases that `/api/agents` lists today, `supplier` is `CAHYEA6Q7KF47NT3LCG3PXALW46FROLMZTAB6OOX4TWEIY6FHP3YDCKJ`, the contract of the demo.

## How the money is protected

The `exact` scheme settles during the request. Physical goods need something else, because the piece has not been cut yet.

```mermaid
sequenceDiagram
    participant A as Agent
    participant S as NESTRA server
    participant G as Gate contract
    participant M as Mailbox of this order
    participant N as NESTRA contract
    participant P as Person
    A->>S: GET order
    S-->>A: 402, pay to the mailbox
    A->>S: Signed payment
    S->>M: USDC arrives
    S->>G: enter(order)
    G->>M: Create it and use what arrived
    M->>N: take(spot)
    N-->>M: Change, once the purchase closes
    M-->>A: Change goes to the refund address
    P->>M: confirm() or dispute()
    M->>N: Same, for this order only
    N->>N: Shop and workshop get paid
```

- **Each order has its own mailbox.** Its address is calculated from the purchase, the spot, the limit, the owner and the refund address. Changing any of them changes the address, so nobody can alter an order that has been paid.
- **The contract checks what arrived**, not what the agent or our server says.
- **If the network fails halfway**, our server never says that nothing was charged. It asks you to open the same link again.
- **If the spot was taken, or the payment was short, late or repeated**, the money goes back to the refund address.
- **If our server stops halfway**, anyone can finish the order by calling `enter`.

With a limit, the same mailbox is used, and the first half is shorter:

```mermaid
sequenceDiagram
    participant P as Person
    participant A as Agent
    participant L as Permit contract
    participant U as USDC
    participant G as Gate and mailbox
    participant N as NESTRA contract
    P->>L: allow(agent, shop, 30, until)
    L->>U: Allowance for this contract, not for the agent
    A->>L: buy(person, spot, 20)
    L->>U: Move 20 from the person to the mailbox
    L->>G: enter(order)
    G->>N: take(spot)
    N-->>P: Change, once the purchase closes
    P->>G: confirm() or dispute()
```

The person's allowance is for the permit contract, which can only pay a NESTRA order that belongs to that person and whose change goes back to them. It holds no money, has no owner and cannot be changed. The USDC contract itself enforces the amount and the date, so a mistake in our contract could not spend more than what the person signed. The shop is checked by our contract, because USDC knows nothing about shops.
