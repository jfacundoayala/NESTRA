# Why a blockchain, and why Stellar

**The short answer.** People who do not know each other put money together before anyone knows if the group will fill up. Somebody has to hold that money. In NESTRA it is a public contract that nobody can change, us included. The five steps of our published order cost less than half a US cent in network fees.

## What NESTRA uses from Stellar's 2026 stack

The brief of this hackathon lists what landed on Stellar in 2026 and invites entries to build with it. NESTRA uses three of those pieces. Each one has a transaction on testnet, and the table says what the tests cover. Testnet and Mainnet have moved on since then, to Protocol 30 in November 2026. These three pieces still work there and NESTRA's transactions use them.

| Piece | What Stellar added | What NESTRA does with it | Proof |
|---|---|---|---|
| Yardstick, Protocol 26 | The `trust` function of an asset's contract lets another contract [create a trustline for an account inside a call](https://developers.stellar.org/docs/tokens/stellar-asset-contract#creating-trustlines-from-a-contract). Before, the account's owner had to send a separate transaction first | The demo's `prepare` calls `trust`, gives a new test account its 20 test USDC and sets up its order, all in one transaction | [The transaction](https://stellar.expert/explorer/testnet/tx/1f62bc08cfdbb8327d584872140490164d7b9cd8307bf71853528ae735e2707a) shows the trustline being created and the 20 test USDC arriving. The call is in [`contracts/demo/src/lib.rs`](../contracts/demo/src/lib.rs#L123-L132). The test [`whole_story_with_only_emily_signing`](../contracts/demo/src/test.rs#L71-L96) covers only that `prepare` makes the call and that one approval is enough. Its test address is a contract, which needs no trustline, so no trustline is created in the test |
| Zipper, Protocol 27 | [Address-bound credentials](https://developers.stellar.org/docs/build/guides/transactions/signing-soroban-invocations#auth-entry-structure), from the second part of [CAP-71](https://github.com/stellar/stellar-protocol/blob/master/core/cap-0071.md). What is signed also contains the address of the account that approves. NESTRA does not use the first part, authentication delegation | Each fingerprint approval of our published order is signed this way. The version of Stellar's JavaScript SDK that we use asks for this form by default. Our part is the check. Before it asks for the fingerprint, the page reads the address and the call inside what will be signed and refuses anything else. The check reads the older form too | [Mary's deposit](https://stellar.expert/explorer/testnet/tx/b04f4d8a5e03266743b22586269ec4779c3607eb1aee66651fd279d32791f2ed) and [her pickup](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc) carry credentials of the type `SOROBAN_CREDENTIALS_ADDRESS_V2`. The page reads them in [`guard.ts`](../web/src/stellar/guard.ts#L20-L23). The test "W3: an approval written in the newer address form is read the same" in [`guard.mutation.test.ts`](../web/src/stellar/guard.mutation.test.ts#L15-L18) covers it |
| x402 on Stellar | A payment inside a web request. The facilitator can [pay the network fee](https://developers.stellar.org/docs/build/agentic-payments/x402/seller-and-agent-guide#fee-sponsorship), so the buyer needs no XLM for it | Our test agent, built with the x402 Foundation's stock client (`@x402/fetch` with `@x402/stellar`), pays the 20 test USDC deposit of a spot. Our server is the facilitator, on testnet only, and pays that fee | [The payment](https://stellar.expert/explorer/testnet/tx/9dd33fb3ba63185d971be70151a245931f177156e9b06d97e736baae68ecdeb5): one account signs the transfer and another pays the fee. [The whole order](transactions.md#an-ai-agent-buys-with-x402), [how to check it](agents.md#verify-an-x402-purchase) and test `A14` in [`agent.spec.ts`](../web/e2e/agent.spec.ts#L77) |

The fee that x402 covers is the network fee of that payment. An agent's account still needs its own XLM reserve to exist and to hold USDC. The passkey check, USDC and the allowance that NESTRA also uses are older than 2026. They are under [Why Stellar](#why-stellar).

## The moment that needs it

Every shared purchase has a delicate moment. The money is in, the final price is still moving and nothing has been cut yet. Somebody has to hold the money right then.

| Who holds the money | What everybody else has to accept |
|---|---|
| One of the buyers | They trust a stranger who also has to do the sums, chase people and send refunds |
| The shop | It has their money before the group is full and before it cuts anything |
| NESTRA, with an ordinary database | They trust our company. We could change a balance, hold back a refund or close |
| A contract on Stellar | Its code can only pay the shop, the workshop and our fee, or give the money back to its buyer |

NESTRA uses the last one. The blockchain is there for exactly this moment.

## What a database could not give

With a database each of these would be a promise of ours. Here anyone can check it without asking us.

| What you get | Check it yourself |
|---|---|
| Nobody has a key to take the money | The contract has [no administrator](contract.md#functions). `node scripts/judge.mjs` tries ten forbidden calls on the live contract and all ten are refused |
| The rules cannot change after you pay | GitHub [compares the code on testnet with this source](https://github.com/jfacundoayala/nestra/actions/runs/51842942854) and looks for any call that could replace it |
| Once an order closes you can get back what is yours, even if our site is gone | [A refund](transactions.md#taking-money-back-without-our-site) sent by an account with no role in that order. The money still went to its buyer |
| The contract holds what it owes | `node scripts/solvency.mjs`, after `npm ci` in `web`, adds up every purchase and compares the sum with the balance |
| One confirmation pays the shop and the workshop | [One transaction](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc) that pays 5.99 and 7.56 |
| A shop does not need our permission | Opening a group order asks only for [the signature of the shop](contract.md#functions) |

## What it costs

These are the fees that Stellar's test network charged in one run of each. They are not fixed prices. Another run of Mary's five steps cost 0.015 XLM. `node scripts/fees.mjs` asks Stellar for them again. The account has its own link.

| What | Network fee | In US cents |
|---|---:|---:|
| [Opening the fingerprint account](https://stellar.expert/explorer/testnet/tx/b8e1647486bce93bc6af07de4583fc9f3529dc58d262a6cfce6fc5469848bcdc) of that order | 0.011 XLM | 0.1 |
| [Mary's five steps](transactions.md#a-whole-purchase), from the deposit to the pickup | 0.035 XLM | 0.4 |
| [Publishing a group order](transactions.md#nobody-answers-a-complaint) | 0.096 XLM | 1.1 |
| [An agent's order with x402](transactions.md#an-ai-agent-buys-with-x402), four transactions | 0.127 XLM | 1.5 |

The cents use XLM at 0.115 dollars (CoinGecko, December 23, 2026). The main network may charge a different amount. Setting up the whole demo for one visitor costs more, [0.32 XLM](https://stellar.expert/explorer/testnet/tx/f134dcf841fca3bc76e32ee76ace656d769961edbfc5535f394a49e0ca35593a), because it also creates the example buyers.

**The usual cost, not one lucky run.** `node scripts/costs.mjs`, after `npm ci` in `web`, reads the newest transactions of our contracts on testnet, up to 20 of each step from about two days, and takes the middle one. The totals for a shared unit and for a whole visit below are sums of those middle fees, one per step, and not the cost of one single run. This is what it printed on December 25, 2026, with the same price of XLM.

| What | Network fee | In US cents | Part of it that is storage |
|---|---:|---:|---:|
| Publishing a group order | 0.108 XLM | 1.2 | 99% |
| Opening three spots on one unit | 0.083 XLM | 1.0 | 99% |
| Each buyer of a spot, from the deposit to the pickup | 0.010 XLM | 0.1 | 68% |
| A shared unit for three people, from opening it to the last pickup | 0.233 XLM | 2.7 | 95% |
| A whole visit to our demo, with its example buyers | 0.329 XLM | 3.8 | 97% |

On December 31, 2026 the same script printed 0.523 XLM for the shared unit, 0.650 XLM for a whole visit and 0.010 XLM for each buyer. On January 1, 2027 it printed 0.542, 0.657 and 0.017. Every figure moves with the last two days of traffic. In these three runs each buyer stayed under 0.02 XLM.

Almost everything we pay is storage. Stellar charges rent for keeping data, and each step that changes a purchase pays to keep it for 110 days or more. The work itself is small. The heaviest step, preparing the demo, asks for about 13 million instructions, and [the limit of the main network](https://developers.stellar.org/docs/networks/resource-limits-fees) is 400 million for one transaction. So a cheaper version would store less, not calculate less. Storing less means fewer or smaller entries, not fewer days. On the main network a new lasting entry is kept for at least about 120 days anyway, and our contract already pays for that long on testnet.

**Is it efficient?** On Mary's piece NESTRA charges 1.13 and in that run the network charged about 0.004 dollars. So the network costs around 0.4% of what we earn on that order. That is why a purchase of 14.68 can be split among three recipients, with the change sent back, and still make sense.

## Who pays the network

The buyer never sees this fee as a charge. It is paid in XLM, Stellar's own currency, and not in USDC. This is what the code does today.

| Who sends the transaction | Who pays its fee |
|---|---|
| A visitor, with a fingerprint or without an account | A throwaway account that the browser creates, with test XLM from Friendbot. It pays the network and cannot move the money of a fingerprint account ([`account.ts`](../web/src/stellar/account.ts)) |
| A visitor with a wallet they already had | That wallet's account, for the steps only the buyer can take: setting up the order, the deposit, and confirming the pickup or reporting a problem. A new one gets test XLM from Friendbot ([`asWallet.ts`](../web/src/stellar/asWallet.ts)) |
| An agent that pays with x402 | Our server, also with test XLM ([`agent-facilitator.ts`](../web/server/agent-facilitator.ts)) |
| An agent with a limit | The agent, with a little XLM of its own |
| Anyone who sends somebody else's refund | Whoever sends it |

**On the main network a relayer takes this role.** Today the demo pays with test XLM from Friendbot, which exists only on the test network. A fingerprint account is a contract, and a contract [cannot pay its own fees](https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship). A fee bump alone does not solve it, because a contract [cannot sign the inner transaction](https://developers.stellar.org/docs/build/guides/transactions/fee-bump-transactions). Real buyers need a relayer that sends the transaction and pays for it while they keep the only right to approve it. They would depend on that relayer to get a transaction in. Stellar documents [the open source one by OpenZeppelin](https://developers.stellar.org/docs/tools/openzeppelin-relayer) and a managed service. Smart Account Kit can send through a relayer with its `relayerUrl` setting. Connecting one is on the [roadmap](roadmap.md#finish-what-is-open).

## Why Stellar

NESTRA already uses the first four. The fifth is the way to local money.

- **Dollars that can wait.** Circle's USDC is [native on Stellar](https://developers.stellar.org/docs/tokens/cross-chain-transfers), so a deposit keeps its value in dollars while the group fills up.
- **No wallet to install.** Stellar contracts can check [a passkey](https://developers.stellar.org/docs/learn/fundamentals/contract-development/authorization#secp256r1-passkeys-and-contract-accounts), the key behind a fingerprint or a face. The person writes down no secret words. Someone who already has Varial (Freighter), xBull or Albedo can use it in the last spot or the fixed-price order through [Stellar Wallets Kit](https://github.com/Creit-Tech/Stellar-Wallets-Kit). A complete purchase with a real Varial wallet ran on Testnet on January 1, 2027: [deposit](https://stellar.expert/explorer/testnet/tx/2f6b0209f36435444d86d45be8285d97061f6df3bc624bf7ac78ff1b3f24dc52), [close](https://stellar.expert/explorer/testnet/tx/79e61d2aae6ffe0d10af5568f2e2a86262e571923f2de0c3e006d52a35bdfb41), [refund](https://stellar.expert/explorer/testnet/tx/149a3e7f9f73e4636eda29ea2871b24a795e42d243bc3001478fcbeafb1f1c55) and [pickup](https://stellar.expert/explorer/testnet/tx/63110a965e6f8ccdc7ad06a00203b8dfb61cb1c7fa5ce9e8db119d0fe706c21c).
- **Limits inside the money itself.** The USDC contract has [an allowance with an amount and a last ledger](https://developers.stellar.org/docs/tokens/token-interface#allowances). It works as an end date because a ledger closes about every 5 seconds. The network caps how far ahead that ledger can be. So the limit you give an agent is not only our word.
- **Fees we measured.** They are in the table above.
- **A way to local money, next.** Stellar has [a standard for businesses that change pesos and tokens](https://developers.stellar.org/docs/learn/fundamentals/anchors). Connecting one is on the roadmap. [What it takes](roadmap.md#from-pesos-to-usdc-and-back).

Other networks have some of these pieces. NESTRA uses the five on Stellar, and the fees above are the ones we measured on it.

<a id="what-it-does-not-solve"></a>

## What stays with people

The contract knows what each person signed, and [an arbiter](contract.md#deadlines) decides a reported problem about the cut itself. Finding the buyers and the shop is NESTRA's work as a company. Friends who already trust each other can share with a group chat. NESTRA is for the people who do not know each other yet.

## Blockchain for the real economy

**NESTRA is made to take blockchain to board shops, cutting workshops and the people who buy from them.** Payments, wallets and finance are the most common and typical subjects of this hackathon. That is natural, because they are the base of decentralized finance. NESTRA builds on that same base. Orders are paid in USDC and a contract holds the money. What we add is a different place to use it, which is buying materials.

**This is our position.** Blockchain will reach the real economy when it also solves problems that people have in their daily work. NESTRA is built so that each real order puts USDC payments on Stellar that come from buying a material.

- **New places.** We come from Chaco. With Corrientes, Formosa and Misiones it forms the northeast of Argentina. We see [a big opportunity](pilot.md#why-here) in regions like ours.
- **New trades.** Board shops, cutting workshops, carpenters and design students can be part of decentralized finance. We want them inside the chain of value and not as an audience.
- **A role for each one.** The shop sells a full unit, the workshop cuts it and each buyer takes a part. The contract holds the money and pays each one for their work. Nobody has to learn what DeFi is.

[The first market](pilot.md) is Resistencia and the students of National University of the Northeast (Universidad Nacional del Nordeste, UNNE) who buy materials there.

## In short

**The hard part is who holds the money.** Strangers pay before anyone knows if the group will fill up. **Nobody has a key to take it or change the rules, not even us.**

| | Payment app and group chat | NESTRA's contract |
|---|---|---|
| Who can take the money | Whoever collects it | Only the people in the next table |
| The group does not fill up | Somebody refunds one by one | Each one takes it back, [even without our site](transactions.md#taking-money-back-without-our-site) |

### Where your money goes

Your money comes back only when you press the button, and it can only go to you. Refunds open once the order closes.

| What happened | Who gets the money | Proof |
|---|---|---|
| You confirm the pickup | The shop and the workshop. Our fee waits in the contract | [Payment](https://stellar.expert/explorer/testnet/tx/2fc084665281401210f15703b0b29978649d3fc827a14edf90a038f061ceeffc) |
| The final price is below your deposit | You, the difference | [Refund](https://stellar.expert/explorer/testnet/tx/ba01e527bb55b03ec52b644023c1e15a7ca4b898d7c78a78f517a94ad08fe26c) |
| The group misses the shop's minimum or the shop is late | Each buyer, all of it | [No group](https://stellar.expert/explorer/testnet/tx/5f6dc47336b1fae93d629d95dbe2710b45a80e77f72ebf16526097ab868941e0), [late shop](https://stellar.expert/explorer/testnet/tx/5d8dac961d132e5af25f3c579ee7815d9ff18f8774f5fd8c386c89c8f382ddb8) |
| Your shared unit still has an open spot | Each person on that unit, all of it. The rest of the order can go on | [Refund](https://stellar.expert/explorer/testnet/tx/4bebd393dbbbe8f82d92bd08fb6928beaf492e43d2a9a71681387604186dfb22) |
| You report a problem before the deadline | Frozen until an arbiter refunds you or pays the shop and the workshop | [Refund](https://stellar.expert/explorer/testnet/tx/e88ea9b001db316e81c5ce841ea77acffb8df1c89d99c94cb9b2eac01b489b79), [payment](https://stellar.expert/explorer/testnet/tx/1665d45541b174809673ef394c07263f631242f54f6a0c313e2ed5b71fbe549c) |
| The arbiter never answers | You, everything you paid | [Refund](https://stellar.expert/explorer/testnet/tx/666158ea6011c60ee09ddf8342fcb3ae66336c86805e352d02981d8a879bb0dc) |
| The shop says it is ready and you stay silent past the deadline | The shop and the workshop, even if nothing came | [Test](../contracts/nestra/src/test.rs#L176) |

On the test network our team is the arbiter. An independent arbiter comes before mainnet. [Every rule and deadline](contract.md).

### The four reasons in one place

- **Low cost.** The five steps of the finished order above cost [0.035 XLM in fees](business-model.md#what-it-costs-to-run), less than one US cent. Another run cost 0.015. Opening the account is a separate 0.011 XLM. [The full answer, with the costs and who pays them](why-stellar.md).
- **A stable amount.** Circle issues USDC [on Stellar itself](https://developers.stellar.org/docs/tokens/cross-chain-transfers), so a deposit can wait for days in dollars.
- **No secret words.** The account opens with a fingerprint or face. We tested it in desktop browsers with a simulated fingerprint. Real phones come [next](roadmap.md#finish-what-is-open).
- **New on Stellar in 2026.** NESTRA uses three pieces that the brief of this hackathon lists for this year: trustlines created by a contract, address-bound credentials and x402. [Each one with its transaction and its test](#what-nestra-uses-from-stellars-2026-stack).

**A small extra.** Your own AI agent can take the last spot while you sleep, with a budget you sign or with x402 from its own test USDC. The agent is the buyer's own. The demo adds a practice agent, a program and not an AI, to show the steps. [Agents](agents.md).
