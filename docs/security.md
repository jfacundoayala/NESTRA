# Security

**NESTRA keeps every deposit in a Soroban contract until the order is paid or refunded.** Five rules protect that money. Random tests build 2,150 purchases looking for a way to break them, and the page compares every transaction with what you tapped before anything is signed. Our reviews found three serious problems and all three are fixed. [How it was reviewed](#how-it-was-reviewed) has each one.

The fingerprint account is code by OpenZeppelin, opened with Smart Account Kit. Its audit status is in [Third-party code](../THIRD_PARTY.md).

## Who can do what with the money

| Who | Can | Cannot |
|---|---|---|
| Buyer | Deposit, confirm the pickup, report a problem and get back what is theirs | Leave after depositing, before the purchase closes |
| Shop | Publish, choose the workshop, say the goods are ready | Be paid before the buyer confirms, the time to report a problem ends or the arbiter decides in its favor |
| Workshop | Open shared units in purchases where the shop chose it | Change a unit after opening it |
| Arbiter | Decide one complaint: approve the payment (shop, workshop and fee, as in any order) or refund that buyer | Send the money anywhere else, or touch other orders |
| NESTRA | Receive its fee | Move deposits, change the rules or replace the contract |
| An agent with a limit | Take spots for the person who gave it, in the shop they chose, up to that limit and until that date | Hold the money, buy from another shop, keep the change, confirm the pickup or report a problem |
| Anyone | Close a finished purchase, send a refund to its owner, trigger an overdue payment | Choose where the money goes |

The contract refuses the same address as arbiter and as fee account. In the demo the NESTRA team holds the arbiter key. The contract compares addresses, not people, and NESTRA earns its fee when the shop is paid, so in a real service the arbiter is someone independent.

## What must never break

1. What comes in equals what goes out plus what is still held.
2. Nobody pays more than their limit.
3. An order is paid or refunded, never both.
4. Every deposit has a date by which it can leave, unless the account that must receive it can never hold USDC again, or the issuer of USDC freezes the contract's own balance.
5. The money can only reach the buyer, the shop, the workshop or NESTRA's fee account.

Two kinds of random tests look for a way to break this:

- `any_step_in_any_order_1` to `4` let anyone do anything, in any order. After **each** step they add up what the contract owes and compare it with what it holds. Few of these purchases get as far as paying a shared unit, and the next ones cover that.
- `random_campaigns_1` to `4` and `random_shared_purchases` build 2,150 purchases and calculate separately how much everyone should end up with.

Accounts that cannot receive USDC have their own tests: `a_workshop_that_cannot_receive_does_not_stop_the_supplier` and `money_the_supplier_cannot_receive_goes_back_in_the_end`.

## In the page

- **Before asking for a fingerprint**, the page compares what the network asks you to sign with what you tapped: contract, purchase, amount and destination. If anything differs it stops, and there is no "continue anyway". Test `W3` checks this with an RPC server that lies.
- **Before a wallet is asked to sign**, the page compares the whole transaction with what you tapped ([`guard.ts`](../web/src/stellar/guard.ts), [`asWallet.ts`](../web/src/stellar/asWallet.ts)). The wallet's account must be the one that sends it. It must hold one operation and no memo, and that operation must be the same contract call with the same arguments. The network fee may not pass 10 XLM. It may carry one approval at most, for that call alone or with the one thing it does with your USDC. A wallet that says it is on another network is not asked. **After it signs**, what comes back must be that same transaction, with the same hash and not wrapped in another one, signed by the account you entered with for this network. If anything differs the page stops and sends nothing. The transaction lasts up to 5 minutes and the wallet is waited for as long. It gets 2 minutes to give its address. The wallet library is loaded only when somebody opens the list of wallets, never on a visit without one. Tests `W3` in `guard.test.ts`, and `asWallet.test.ts`, `wallet.test.ts` and `late.test.ts`.
- **When you give a limit to an agent, two things are compared**: the permission, and the USDC allowance inside it. Agent, shop, amount, date and contract have to be the ones on the screen.
- **If the network does not answer after sending**, the page asks about that same transaction until it expires, instead of sending another one. If it still does not know, it says so. What you approve with a fingerprint works the same way. The number of each step of the demo, of a unit opened from **Cut** and of a purchase by the practice agent is written in the browser before it leaves, with no key and no signature. The steps that prepare a purchase are not written, because they move no money of yours. So if you reload in the middle, the page asks for that step first and sends nothing until it knows. If you reload while the practice agent is buying, the page looks for that purchase before it buys another. When you answer about an agent's order, the page reads that order again instead.
- **The page never holds keys that control real money.** The fingerprint key stays inside the device.
- **A link to join a unit is only a request to look.** The page reads the purchase from the contract and compares the areas, the shop's prices, the dates and who already deposited. If one is different it says so and offers no deposit. The contract does not store the material or the shape of the pieces, so the page cannot check those.
- The published site cannot be shown inside another page, so nobody can trick you into tapping it. It runs only its own files, and talks only to itself and to Stellar.

## In the server

- It decides nothing about the money. It verifies and settles x402 payments (it is its own facilitator) and asks the AI for ideas. It does say where to pay, and [the contract lets anyone check it](agents.md#check-the-address-before-you-pay).
- `GEMINI_API_KEY` and `GROQ_API_KEY`, both optional, live only there. If one is set, what someone writes in Inspire goes to that provider. Everything else is generated when it starts, and holds only test money.
- What someone writes in Inspire is the only free text that reaches the server. It is cut to 120 characters. Emails, links and long numbers are taken out, and the AI is told to treat it as a description and not as an instruction. Whatever it answers, only ideas whose parts fit are shown.
- Each server asks the AI at most 40 new questions an hour for everybody and 10 for each IP address. These limits are kept in memory. A new server starts from zero, so they slow abuse down but do not stop someone determined. A limit shared by all of them needs a rule in Vercel's firewall or a database, and today there is none.
- The agent API accepts 120 requests a minute from each IP address. Each server counts its own, so someone determined could still keep it busy. Anyone can also use up the demo's test USDC by calling the demo contract directly. The page buys more when it runs low, and the purchase contract depends on neither.

## How it was reviewed

Our team reviewed the project in repeated rounds, with AI agents that did not see each other's conclusions. Those reviews found three serious problems, all fixed:

- **A workshop could lock a purchase forever** by opening and withdrawing units again and again, until the stored purchase was too large to close. Now a purchase accepts 12 shared units in total.
- **The mailbox's compiled Wasm file was an old, deliberately broken version**, left over from a test. The source was right and the file was not. Now the contracts are always compiled again, `deploy.sh` deploys only after the tests of the demo, the gate and the permit pass with those same files, and GitHub [compares them with the ones on Stellar](https://github.com/jfacundoayala/nestra/actions/workflows/verify-contracts.yml).
- **An agent with a limit could open its own shop, buy from itself and keep the whole limit.** Now the person signs the shop too, and the contract refuses any other.

**Two outside reviews.** [What we found](audits/reviews.md) has two entries from December 25, 2026 that say "an outside review". [The first](audits/reviews.md#an-outside-review) read the project. [The second](audits/reviews.md#links-the-simulation-and-the-phone) used the page on a phone and on a computer. We checked each finding against the code or the page before changing anything, and both entries say that no contract changed. The repository does not record who did them or how, so they count as reviews of the product and not as a security audit of the contracts.

NESTRA runs on Stellar Testnet with test funds. An independent audit of the contracts comes before any version with real money.

| To see | Read |
|---|---|
| Every problem we found and how each was fixed, and the small ones we decided to leave | [What we found](audits/reviews.md) |
| Each threat, what stops it and what is still open | [What someone could try](audits/threat-model.md) |
| The rules of the contracts, broken on purpose one at a time | [Rules broken on purpose](audits/broken-rules.md) |
| What Clippy and Scout say | [Static analysis](audits/static-analysis.md) |

## Known risks

- If the shop says the goods are ready and they are not, a buyer who does not report it in time loses the money.
- If a buyer complains without a reason and the arbiter does not answer in time, that buyer gets the money back and may already have the goods. The others keep the lower price that order helped to reach. A real service needs an arbiter who answers.
- An agent with a limit chooses what to buy. A bad one can spend the whole limit on spots its user did not want, but only in the shop they chose. Trusting a shop includes trusting its workshops, which set the price of their shared units. Those orders follow the same rules as any other: the person finds them in their list and can report a problem.
- The issuer of USDC controls the token. On testnet its account has the revocable flag on and the clawback and authorization-required flags off (read from Horizon on January 1, 2027). So it can freeze a balance, and with those flags it cannot take one back.
  - If it freezes a shop, that shop cannot be paid. 30 days after the time to report a problem ends, the buyer can take everything back.
  - If it freezes the NESTRA contract's own balance, no payment or refund can leave until it is unfrozen. The contract has no answer to that.
  - If an issuer had clawback on when the contract first received the token, it could also remove money the contract owes. Whoever deploys again has to read the issuer's flags first.
- When a shop publishes or chooses a workshop, the contract checks that a `G...` account has a USDC trustline. It does not detect an account that is already frozen or has reached its own USDC limit. For a contract address (`C...`) the check always passes.
- A purchase takes 20 orders of whole units, counted by order and not by quantity. In our test, 20 accounts order 1 unit each for 124.80 USDC in total and fill a purchase of 100 units. A real buyer of 10 units is refused, the purchase fails at its date and the 20 accounts get everything back. Shared spots can still be taken, but only enough for 7 units, short of the first price step of 10. Tests `twenty_orders_of_one_unit_keep_real_buyers_out` and `shared_sheets_cannot_save_a_purchase_full_of_tiny_orders`.
- The wallet entry has two completed purchases with a real Varial wallet on Testnet, on January 1, 2027. The fixed-price order: [deposit of 14.6848 USDC](https://stellar.expert/explorer/testnet/tx/616a689b1641f3228704722941d2c19cb659d7e3dd3b86066deb6a154faa1878) and [pickup](https://stellar.expert/explorer/testnet/tx/76a21b3434ad09d62dc017079e278f75062c6d90a53712dd5047d8e8d620cc43). The last spot: [deposit of 20 USDC](https://stellar.expert/explorer/testnet/tx/2f6b0209f36435444d86d45be8285d97061f6df3bc624bf7ac78ff1b3f24dc52), [group closes](https://stellar.expert/explorer/testnet/tx/79e61d2aae6ffe0d10af5568f2e2a86262e571923f2de0c3e006d52a35bdfb41), [5.3152 USDC back to the buyer](https://stellar.expert/explorer/testnet/tx/149a3e7f9f73e4636eda29ea2871b24a795e42d243bc3001478fcbeafb1f1c55) and [pickup that pays the shop and the workshop](https://stellar.expert/explorer/testnet/tx/63110a965e6f8ccdc7ad06a00203b8dfb61cb1c7fa5ce9e8db119d0fe706c21c). Its automated journeys run with a stand-in signer in the place of the wallet library. An independent audit of the wallet entry is next.
- Stellar Wallets Kit adds 33 findings to `npm audit --omit=dev` in `web`: 13 high, 7 moderate and 13 low. The advisories are in es-toolkit, zod, semver, stream-json, uuid and elliptic, which arrive through the kit's WalletConnect, Reown and HOT wallet packages. The page does not load those, and the built page carries none of the six. `@stellar/freighter-api`, which the page does load, also declares semver, and its built file has none of it. [The list](../THIRD_PARTY.md).
- A buyer who changes their mind cannot cancel. A purchase can stay open for up to 30 days. If the order goes ahead it stands. If it does not the buyer can take everything back. [More](product/questions.md#1-if-the-order-does-not-fill-when-does-the-money-come-back).
- Sizes and account addresses are public on Stellar. Names, phone numbers and postal addresses are never stored there.
- Testnet is reset 2 to 4 times a year. `scripts/deploy.sh testnet` deploys everything again.

## Reporting a problem

[Open an issue](https://github.com/jfacundoayala/NESTRA/issues/new/choose). The project uses test funds only, so the report can be public.
