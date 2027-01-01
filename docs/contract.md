# The contract

[`contracts/nestra`](../contracts/nestra) holds the deposits of a group order and decides who receives them. It has no administrator and cannot be upgraded.

## The life of a purchase

```mermaid
stateDiagram-v2
    [*] --> Open: create
    Open --> Open: join, open_shared, take
    Open --> Failed: settle, minimum not reached
    Open --> Bought: settle, minimum reached
    Bought --> Ready: deliver
    Bought --> Undone: delivery time runs out
    Ready --> Paid: confirm, or release after the time to report a problem
    Ready --> Paid: claim, 30 days after the time to report a problem
    Ready --> Undone: the same claim, if the shop cannot receive
    Ready --> Disputed: dispute
    Disputed --> Paid: resolve, or confirm
    Disputed --> Undone: resolve, or the arbiter does not answer
    Failed --> [*]: claim
    Undone --> [*]: claim
    Paid --> [*]: claim
```

From *Ready* on, each order is separate: a complaint freezes that order and no other.

## Functions

| Function | Who signs | What it does |
|---|---|---|
| `create` | Shop | Publishes the purchase, with 1 to 5 price steps |
| `set_workshop` | Shop | Chooses who cuts. Fixed once the first shared unit is open |
| `open_shared` | Workshop | Opens a shared unit with 2 to 6 spots. Each has a weight in the price and an amount for the workshop. Signing it approves the plan |
| `drop_shared` | Workshop | Withdraws a shared unit in which nobody has deposited |
| `join` | Buyer | Orders whole units and deposits a limit |
| `take` | Buyer | Takes a spot and deposits a limit |
| `settle` | Anyone | Closes the purchase after its date, or earlier if everything was sold |
| `claim` | Anyone | Sends one buyer everything that is theirs |
| `deliver` | Shop | Says the goods are ready |
| `confirm` | Buyer | "I picked it up": pays the shop and the workshop for that part |
| `dispute` | Buyer | Reports a problem and freezes that part |
| `resolve` | Arbiter | Pays the shop and the workshop for that part, or refunds the buyer. Once the arbiter's time is over it answers `TooLate` |
| `release` | Anyone | After the time to report a problem, pays the shop and the workshop for the orders of buyers who said nothing |
| `collect_fees`, `collect_owed` | Anyone | Sends NESTRA its fee, or a workshop the money it could not receive |
| `quote`, `get`, `get_config`, `check_layout` | Nobody | Read-only calls. They change nothing |

Functions that anyone can call are safe to leave open because the caller cannot choose where the money goes.

## How the price is worked out

All amounts are integers in the smallest unit of USDC, which has 7 decimal places.

```text
sheet_i     = price × weight_i / total weight      rounded down
              the last spot of the plan takes what is left
work_i      = preparation and cutting of this spot, fixed when it was opened
pays_i      = (sheet_i + work_i) × 1.04            rounded up
shop_i      = sheet_i − 4%
workshop_i  = work_i − 4%
NESTRA_i    = pays_i − shop_i − workshop_i
```

NESTRA's part is a subtraction, so the parts always add up to exactly what the buyer paid.

**For Mary:** the unit costs 39.00 and her weight is 16 of 100, so 6.24. Her work is 7.88. Together, 14.12; with 4%, 14.6848. She deposited 20 and gets 5.3152 back.

**Which price applies.** The cheapest step whose minimum is reached *counting only the buyers whose limit covers it*. A full shared unit counts as one.

## Limits

| What | Limit | Why |
|---|---|---|
| Orders of whole units per purchase | 20 | Keeps every step small |
| Orders + 2 × spots | 50 | Keeps the stored purchase and the work of `release` small. A spot counts twice because it pays the shop and the workshop |
| Unfinished shared units at once | 3 | |
| Shared units ever opened in a purchase | 12 | So a workshop cannot make the purchase too large to close |
| Time open, and time to deliver | 30 days each | |
| Fee per side | 20% at most, 4% here | Fixed when the contract is deployed |
| Time to report a problem | From 5 minutes to 14 days, 5 minutes here | The same |
| Time for the arbiter to answer | From 5 minutes to 30 days, 5 minutes here | The same |

We measured the two fullest shapes the limits allow: 20 orders with 15 spots, and 14 orders with 18 spots, both with 5 price steps and 12 shared units. The stored purchase takes about 9 KB of the 64 KB the network allows. The heaviest step, `release`, uses 11 million of the 400 million CPU instructions allowed. To repeat it, after `sh contracts/build.sh`:

```sh
(cd contracts/nestra && NESTRA_WASM=../wasm/nestra.wasm cargo test --locked measure_wasm -- --ignored --nocapture)
```

### Known limits of this version

None of these lets anyone take a deposit. They describe the code as it is deployed. The contracts are frozen for the hackathon, so each one has the change we would make afterward.

| Known limit | What the code does today | What would fix it |
|---|---|---|
| Two purchases published in the same ledger can aim at the same number | `create` reads a counter, `Key::Next`, from instance storage and stores the purchase under `Key::Campaign(id)` ([`lib.rs`, lines 537 to 543](../contracts/nestra/src/lib.rs#L537-L543)). A Stellar transaction can only write the ledger entries it declared when it was simulated. Two calls simulated on the same counter value both declare the same purchase number. The network applies them one after the other. The first one takes the number. The second one then needs the next number, an entry it did not declare, so it fails and moves no money. The contract has no retry. The retry is in the page: [`sendInTurn` in `turn.ts`](../web/src/stellar/turn.ts#L9-L19) tries up to 10 times in total, with a random wait of up to 3 seconds, and stops when it does not know whether the transaction went through. It is used when a visitor's demo is set up ([`visit.ts`, line 93](../web/src/stellar/visit.ts#L93)), when a unit is opened from **Cut** ([`own.ts`, line 145](../web/src/stellar/own.ts#L145)) and when a fixed-price order opens ([`exact.ts`, line 125](../web/src/stellar/exact.ts#L125)). On January 1, 2027 five fixed-price orders started at the same moment on Testnet and all five finished, orders 1759 to 1763. [`scripts/exact-deposit.mjs`](../scripts/exact-deposit.mjs) calls `create` once. Someone who calls the contract without our page has to simulate and send again | Take the number from something each caller already owns, such as the shop's address and a number the shop chooses, so that no two calls write the same entry. Or keep the counter and document the retry as part of the interface. We have not measured how often this happens with many shops at once |
| The token is trusted, not checked | The token's address is stored once, when the contract is deployed, and can never change ([`Config`](../contracts/nestra/src/lib.rs#L79-L94), [`__constructor`](../contracts/nestra/src/lib.rs#L494-L505)). The constructor does not check that this address is a token contract or which one it is. The contract uses two of the token's functions: `balance`, always through `try_balance`, and `transfer`, directly or through `try_transfer`. It takes for granted that a transfer that does not fail moved exactly the amount asked, because it never reads its own balance before and after ([`join`](../contracts/nestra/src/lib.rs#L700), [`take`](../contracts/nestra/src/lib.rs#L651)). It treats an address as able to receive when a `balance` call for it does not fail ([`can_receive`](../contracts/nestra/src/lib.rs#L458-L460)), and it only asks that of a shop and a workshop when they are named, never of a buyer. For a contract address (`C...`) the USDC contract always answers, so there the check says nothing. It never reads the token's decimals. The prices in our tests and on our page assume 7 | This is right for the USDC contract on Stellar that the deployment names in [`deployments/testnet.json`](../deployments/testnet.json). A token that kept a part of each transfer, or whose `balance` answered for a `G...` account that cannot receive, would break the sums. Whoever deploys it again has to check the token address and the [issuer's flags](security.md#known-risks) by hand, and [`scripts/solvency.mjs`](../scripts/solvency.mjs) compares what the contract owes with what it holds. A later version would check the token in the constructor |
| Types are copied by hand between contracts | Each contract is its own crate, with no shared code. The demo writes `Tier` and `SeatPlan` again and its own list of the functions it calls ([`demo/src/lib.rs`, lines 36 to 49](../contracts/demo/src/lib.rs#L36-L49)). `Order` is written three times, in the [mailbox](../contracts/mailbox/src/lib.rs#L28-L40), the [gate](../contracts/gate/src/lib.rs#L10-L13) and the [permit](../contracts/permit/src/lib.rs#L54-L57). If one copy changed and another did not, the compiler would not notice. The call would fail on the network | One crate with the shared types, or `contractimport!` of the compiled contract in the code and not only in the tests. Today only the tests of the gate, the permit and the demo import the compiled contracts they call, so a difference shows up there only in a function those tests use |
| No formatting check | CI runs the tests and Clippy with warnings as errors ([`ci.yml`](../.github/workflows/ci.yml)). It does not run `cargo fmt --check`, and the repository has no `rustfmt.toml`. The Rust code is formatted by hand, with long lines | Add a `rustfmt.toml` that matches the current style, format once in a commit that changes nothing else, and add `cargo fmt --check` to CI. Formatting does not change the compiled contract's behavior, but the Wasm hashes would have to be checked again |

## Deadlines

Every buyer's deposit has a way out, even if everybody else disappears. The exception is an account that can never receive USDC again. What is owed to that buyer or workshop stays in the contract.

| If nobody… | Then |
|---|---|
| closes the purchase | Anyone can, after its date |
| delivers | Each buyer takes everything back |
| confirms or complains | Anyone can trigger the payment to the shop |
| answers a complaint | The buyer takes everything back |
| requests the payment within 30 more days | The next `claim` tries to pay the shop. If it cannot receive, the buyer takes everything back |

A buyer can report a problem from the moment the shop says the goods are ready. The time is counted from that moment or from the closing date the purchase was published with, whichever is later, even if it sold out and closed earlier. In the demo that date is 29 days away.

On testnet the time to report a problem and the arbiter's time to answer are 5 minutes each. Real purchases would use days. The arbiter's time starts when the time to report a problem ends, not when the buyer complains.

## Events and errors

Each step publishes an event: `Created`, `WorkshopSet`, `Joined`, `SharedOpened`, `SharedDropped`, `SeatTaken`, `Closed`, `Ready`, `Paid`, `Owed`, `Disputed`, `Undone`, `Returned` and `Collected`.

Errors are numbered from 101 so they are never mistaken for those of the USDC contract. The full list is in [`lib.rs`](../contracts/nestra/src/lib.rs).

<a id="what-it-does-not-do"></a>

## What stays outside the contract

- **The goods.** The contract relies on the shop's "ready" message and gives buyers time to report a problem.
- **The cutting plan.** `check_layout` checks one when asked. Opening a shared unit does not require it.
- **The saving.** The page's listing rule checks that a purchase saves the buyer money ([rule B1](rules.md#page)). The contract does not compare prices.
