# Explore NESTRA

[Try the exact deposit](https://nestramarket.vercel.app/?lang=en#/exact) · [Check a completed order](https://nestramarket.vercel.app/?lang=en#/receipt/1673) · [Run locally](../README.md#how-to-run)

## Start here

| Time | What to do | What to look for |
|---|---|---|
| 1 minute | [Inspect the receipt](https://nestramarket.vercel.app/?lang=en#/receipt/1673) | Five deposits, 243.36 test USDC, zero change |
| 5 minutes | [Run a purchase](test-guide.md) | Compare a completed order and a refund |
| Technical review | [Trace the contracts](architecture.md) | Follow a buyer or an agent from deposit to settlement |

Each section points to the source for a different question. Monetary examples use USDC equivalents. Testnet receipts use test USDC.

## Evidence and verification

| Document | What it covers |
|---|---|
| [NESTRA at a glance](at-a-glance.md) | Problem, solution, innovation, use of Stellar, market, business model and team, one row each with its proof |
| [Judge's guide](test-guide.md) | What do I tap, and what should I see after each tap? Five minutes, with a finished purchase and a refund |
| [Evidence](evidence.md) | What is proved, what is simulated and what comes next, on one page? |
| [Check our claims](claims.md) | Which test, transaction or source backs each claim of the README? |
| [Pay the quoted amount](exact-deposit.md) | Can a buyer deposit exactly the quoted price with no change to claim, and where are those two orders? |
| [Transactions](transactions.md) | Where are the real Testnet transactions, failures and refunds included, and how do I compare the deployed code with this source? |
| [Testing](testing.md) | How do I run each suite, how many tests are there and where did they run? |
| [Test on a real phone](phone-test.md) | What do I tap on my own phone, what should I see and what do I save? Its results table is ready for the first run |
| [Rules and acceptance tests](rules.md) | What do names such as `W3`, `P8` or `A18` in tests and comments mean? |

## Product

| Document | What it covers |
|---|---|
| [The project, from start to finish](project.md) | What is the problem, what does NESTRA do about it, who is it for and who built it? |
| [Shops with open orders](product/shops.md) | What does Explore show, which materials does it list and which ones must never be cut with a laser? |
| [Inspire](product/inspire.md) | How does the page suggest what to make with a piece, and when does an AI take part? |
| [Hard questions](product/questions.md) | What would a skeptical reviewer ask about refunds, arbiters, shops, prices and real money, and what do we answer? |
| [Glossary](glossary.md) | What does each word of the page mean, in both languages, and what is its name in the code? |

## Business and market

| Document | What it covers |
|---|---|
| [Market evidence](market-validation.md) | What did we measure, what does each number mean and what would we measure next? |
| [Business model](business-model.md) | Who pays what, what do people really save, what does NESTRA keep and where does it not work? |
| [Supplier inquiry](supplier-inquiry.md) | Which suppliers can combine orders, and what does a local MDF quote look like once the costs are in? |
| [Field notes](field-notes.md) | What did Lucía buy herself, what did she ask her classmates and what did sellers answer? |
| [Buyer research](buyer-validation.md) | What did four buyers write about leftovers and shared orders, and what should we test next? |
| [First market](pilot.md) | Who are the first users in Resistencia, why start with shops and why in this region? |
| [Roadmap](roadmap.md) | What comes next, in which order, and what has to be true before mainnet? |

## Contracts and security

| Document | What it covers |
|---|---|
| [Architecture](architecture.md) | Where does each part live, what does the page decide and what does the contract decide? |
| [The contract](contract.md) | Which functions, limits, deadlines, events and errors does the main contract have, and how is the price worked out? |
| [Why a blockchain, and why Stellar](why-stellar.md) | Why does this need a contract and not a database, what does it cost and who pays the network? |
| [Agents](agents.md) | How does an AI agent buy a spot, with x402 or within a person's spending limit, and how do I check both? |
| [Security](security.md) | Who can do what with the money, what must never break and which risks remain? |
| [Reviews](audits/README.md) | Which reviews were done, and where is each one? |
| [What we found](audits/reviews.md) | Which problems did our reviews find, how was each one fixed and what did we decide to leave? |
| [Rules broken on purpose](audits/broken-rules.md) | If a rule of the contracts is removed, does a test notice? |
| [Static analysis](audits/static-analysis.md) | What did Clippy and Scout report, and what did we do with each alert? |
| [What someone could try](audits/threat-model.md) | Which attacks did we think of, against the purchase, an agent's order, the page and the server? |

## Project and process

| Document | What it covers |
|---|---|
| [Technical overview](technical-overview.md) | What is the depth behind the short README, what is real and what is simulated, and which limits do we already know? |
| [Publishing](publishing.md) | How are the contracts deployed and the site published, and which variables does it read? |

<a id="where-documents-overlap"></a>

## The rest of the repository

| Folder | What its README covers |
|---|---|
| [`web`](../web/README.md) | The page and its server functions: folders, variables, how to run and test |
| [`contracts`](../contracts/README.md) | The six contracts: roles, build, tests and how to check the deployed code |
| [`scripts`](../scripts/README.md) | Every script: what it does, how to run it and what it printed |

`images` holds the pictures the documents show and `brand` the logo files.

[Team](../README.md#team-and-prior-work) · [Contributing](../CONTRIBUTING.md) · [Report a concern](../SECURITY.md) · [License](../LICENSE)
