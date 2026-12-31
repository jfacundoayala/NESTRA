# NESTRA documentation

[Try Mary's purchase](https://nestramarket.vercel.app/?lang=en#/last-spot) · [Run locally](../README.md#how-to-run) · `node scripts/judge.mjs` from the repository root runs the live Testnet checks

Every document in this folder is listed once, with the question it answers. Everything runs on Stellar Testnet with test USDC.

## Start here

Four pages for whoever judges NESTRA, in this order.

| Document | The question it answers |
|---|---|
| [Judge's guide](test-guide.md) | What do I tap, and what should I see after each tap? Five minutes, with a finished purchase and a refund |
| [Evidence](evidence.md) | What is proved, what is simulated and what is not proved yet, on one page? |
| [Check our claims](claims.md) | Which test, transaction or source backs each claim of the README? |
| [Transactions](transactions.md) | Where are the real Testnet transactions, failures and refunds included, and how do I compare the deployed code with this source? |

## Product

| Document | The question it answers |
|---|---|
| [The project, from start to finish](project.md) | What is the problem, what does NESTRA do about it, who is it for and who built it? |
| [Glossary](glossary.md) | What does each word of the page mean, in both languages, and what is its name in the code? |
| [Shops with open orders](shops.md) | What does Explore show, which materials does it list and which ones must never be cut with a laser? |
| [Inspire](inspire.md) | How does the page suggest what to make with a piece, and when does an AI take part? |
| [Agents](agents.md) | How does an AI agent buy a spot, with x402 or within a person's spending limit, and how do I check both? |
| [Pay the quoted amount](exact-deposit.md) | Can a buyer deposit exactly the quoted price with no change to claim, and where are those two orders? |
| [Hard questions](questions.md) | What would a skeptical reviewer ask about refunds, arbiters, shops, prices and real money, and what do we answer? |

## Contracts and security

| Document | The question it answers |
|---|---|
| [Technical overview](technical-overview.md) | What is the depth behind the short README, what is real and what is simulated, and which limits do we already know? |
| [Architecture](architecture.md) | Where does each part live, what does the page decide and what does the contract decide? |
| [The contract](contract.md) | Which functions, limits, deadlines, events and errors does the main contract have, and how is the price worked out? |
| [Why a blockchain, and why Stellar](why-stellar.md) | Why does this need a contract and not a database, what does it cost and who pays the network? |
| [Security](security.md) | Who can do what with the money, what must never break and which risks remain? |
| [Reviews](audits/README.md) | Which reviews were done, and where is each one? |
| [What we found](audits/reviews.md) | Which problems did our reviews find, how was each one fixed and what did we decide to leave? |
| [Rules broken on purpose](audits/broken-rules.md) | If a rule of the contracts is removed, does a test notice? |
| [Static analysis](audits/static-analysis.md) | What did Clippy and Scout report, and what did we do with each alert? |
| [What someone could try](audits/threat-model.md) | Which attacks did we think of, against the purchase, an agent's order, the page and the server? |

## Business and market

| Document | The question it answers |
|---|---|
| [Business model](business-model.md) | Who pays what, what do people really save, what does NESTRA keep and where does it not work? |
| [Market evidence](market-validation.md) | What did we measure, what does each number mean and what would we measure next? |
| [Field notes](field-notes.md) | What did Lucía buy herself, what did she ask her classmates and what did sellers answer? |
| [Supplier inquiry](supplier-inquiry.md) | Which suppliers can combine orders, and what does a local MDF quote look like once the costs are in? |
| [First market](pilot.md) | Who are the first users in Resistencia, why start with shops and why in this region? |

## Project and process

| Document | The question it answers |
|---|---|
| [Roadmap](roadmap.md) | What comes next, in which order, and what has to be true before mainnet? |
| [Testing](testing.md) | How do I run each suite, how many tests are there and where did they run? |
| [Test on a real phone](phone-test.md) | What do I tap on my own phone, what should I see and what do I save? Not run yet |
| [Rules and acceptance tests](rules.md) | What do names such as `W3`, `P8` or `A18` in tests and comments mean? |
| [Publishing](publishing.md) | How are the contracts deployed and the site published, and which variables does it read? |

## Where documents overlap

Some subjects appear in more than one page. When two pages differ, trust the one named here.

| Subject | Canonical page | The other pages |
|---|---|---|
| The story, the people and the team | The project, from start to finish | The technical overview repeats the problem and the solution in short |
| What is real, what is simulated and the known limits | Technical overview | Evidence has the one-page version |
| Folders, who decides what, the six contracts and the server | Architecture | The technical overview has a summary of it |
| Functions, limits and deadlines of the main contract | The contract | The technical overview and the glossary describe them in fewer words |
| Why Stellar, and what the network costs | Why a blockchain, and why Stellar | The README, section 8 of the project page, the technical overview and question 5 of Hard questions are short versions |
| Savings, fees and what NESTRA keeps | Business model | The README and the project page quote its figures |
| Test counts | Testing | Other pages point to it or to the CI run |
| Claim by claim proof | Check our claims | Evidence is the summary |

## The rest of the repository

| Folder | What its README covers |
|---|---|
| [`web`](../web/README.md) | The page and its server functions: folders, variables, how to run and test |
| [`contracts`](../contracts/README.md) | The six contracts: roles, build, tests and how to check the deployed code |
| [`scripts`](../scripts/README.md) | Every script: what it does, how to run it and what it printed |

`images` holds the pictures the documents show and `brand` the logo files.

[Team](../README.md#team-and-prior-work) · [Contributing](../CONTRIBUTING.md) · [Report a concern](../SECURITY.md) · [License](../LICENSE)
