# From a material minimum to a shared order

A small purchase can face two different prices. A workshop may be able to buy exactly one piece at a premium, or a supplier may sell only a full unit. Sharing can help in either case. We have to compare each buyer's real alternatives to know which one applies.

## Where the idea came from

Lucía's team built a university project in Resistencia, Argentina. She recalls about ARS 60,000 for eucalyptus, ARS 40,000 for travel, 12 cuts at no charge and roughly half the wood left over. This is a first-hand account with no receipts. We treat it as a reason to test the product. [Field notes](field-notes.md)

## Who comes first

**First users.** Industrial Design students at the Faculty of Architecture and Urbanism of National University of the Northeast (Universidad Nacional del Nordeste, UNNE), known as FAU-UNNE, in Resistencia. Industrial Design had [364 students in 2025](https://www.unne.edu.ar/wp-content/uploads/Estudiantes2025.pdf). The 5,453 figure in the same table is the whole school at its main campus, with Graphic Design (1,646) and Architecture (3,443) included. These are enrollment counts. They say how many people study there. They do not say how many have this problem or would buy.

**The path.** Step 1 is where we start. Steps 2 to 5 are hypotheses.

| Step | Who | What we have |
|---|---|---|
| 1 | Industrial Design students at FAU-UNNE | One purchase by our cofounder and six classmates asked informally. [Field notes](field-notes.md) |
| 2 | Graphic Design and Architecture students in the same school | A hypothesis. Lucía's account is that they also build models and prototypes. Nobody from those courses was asked |
| 3 | Makers and self-taught builders in Resistencia | A hypothesis. Nobody was asked |
| 4 | Small workshops | A hypothesis. No workshop has been interviewed |
| 5 | Small and medium businesses in north-east Argentina | A hypothesis. No business has been interviewed |

No workshop and no business has been interviewed yet. The sign shop and the small business in the demo are examples.

## What students told us

Lucía asked six Industrial Design classmates, informally, by message and in person. We keep written answers from three of them, about MDF, gray cardboard and corrugated plastic. We have no record of what the other three said, so we report nothing about them. Lucía says the three with written answers told her they would use NESTRA. That is her account and not a written answer.

There is no waiting list, no commitment and no real purchase. [What each of the three answered](field-notes.md#what-lucía-asked-other-students)

## What we measured

| Evidence | Result | What it tells us |
|---|---|---|
| [Published prices](business-model.md) at 24 Argentine shops offering both formats | At 17, every smaller format we checked cost more per square meter | There is a price gap worth investigating. Area alone cannot tell us the final cost of a cut. |
| [Shops asked about one combined order](supplier-inquiry.md) in Resistencia, December 28 and 29, 2026 | 37 contacted. 19 replied and 18 did not. 14 answered the question and all 14 said yes, across seven material categories. 5 replied without answering it. | Each shop counts once. This is a count of affirmative answers to a specific question. It does not estimate an acceptance rate for all suppliers. The question was about one order with a single payment. Nobody asked about the 4% provider fee, being paid after pickup or USDC. |
| Buying terms among those 14 | Five minimum sizes and four possible discounts, with one supplier in both groups | Eight distinct suppliers gave us a concrete reason to compare prices. |
| [Local MDF quote](supplier-inquiry.md#local-mdf-quote-and-modeled-savings) | One full unit at ARS 135,978.57. An illustrative layout fits eight pieces for three buyers using about 91% of its area. | Material price is quoted. Layout, cutting, pickup and buyer demand still need confirmation for a real order. |

The two supplier datasets answer different questions and may overlap. We do not add them together or extrapolate these rates to the region. None of these counts measures signed partnerships, orders placed or acceptance of a fee.

## Which product decisions the research supports

Shared units, price steps and cutting plans were already built when we asked the shops on December 28 and 29, 2026. The table shows which finding supports each decision.

| Market finding | Product decision it supports | Economic benefit | Evidence |
|---|---|---|---|
| Five of the 14 shops set a minimum size, and three of them sell whole units only | One unit is split into spots of different sizes, and each buyer pays for their own area and cutting | A buyer stops paying for material they do not need. In the demo example the piece costs 14.68 test USDC against 43.68 for the whole board | [What we learned](supplier-inquiry.md#what-we-learned) · [the rule and its test](technical-overview.md#what-is-new) |
| Four of the 14 described a possible discount for quantity | A full shared unit counts as one unit of the group order, so it can reach the next price step | Buyers who ordered earlier pay less too. In the demo example two units go from 87.36 to 81.12 | [What we learned](supplier-inquiry.md#what-we-learned) · [the price drop, step by step](test-guide.md#1-take-the-last-spot) |
| One local shop quoted a whole MDF board at ARS 135,978.57 and does not sell less | A cutting plan in **Cut** places several people's pieces on one board. Our layout uses about 91% of it | Each of the three example buyers would pay 61% to 72% less for material than for a whole board. Cutting is not included | [Local quote](supplier-inquiry.md#local-mdf-quote-and-modeled-savings) |
| Neither of the two glass suppliers reported a price advantage for a combined order | The pricing evaluator refuses a group when any buyer saves less than 4% against their own alternative | The goal is that nobody joins an order that does not pay off for them. Today this check runs in a local example and not in the contract | [`sharedPricing.ts`](../web/src/purchase/sharedPricing.ts) · [worked example](#worked-example) |
| All 14 said yes to one combined order with a single payment | The demo's shop screen shows one group order with each buyer's piece size. Showing the shop its cutting plan and paying it once are not built. Today the contract pays buyer by buyer | Less work for each sale at the shop. We have not measured it | [What we asked and what we did not](supplier-inquiry.md#what-we-asked-and-what-we-did-not) |
| Of three classmates with written answers, one bought a whole board, one ran short and one bought extra | Spots are sized to the pieces, and a buyer takes the deposit back if the group does not fill | No spending on a board that stays half unused | [Field notes](field-notes.md#what-lucía-asked-other-students) · [order 1672](exact-deposit.md#check-the-two-orders) |

The prices in test USDC are examples of the demo. The figures in pesos come from one quote and our own layout. None is a sale.

- **Start with shared materials.** One supplier recommended grouping compatible cuts. A full-unit minimum creates a reason to cooperate even without a discount. Start with a local supplier that can sell and cut in the same place.
- **Keep the supplier's job simple.** Agree on stock, permitted cuts, a price, expiry and pickup in advance. Present one confirmed order with its cutting plan. A single payout is a later commercial goal. The [first market](pilot.md) is Resistencia.
- **Check each buyer's alternative.** Neither of the two glass suppliers reported a price advantage for the same work. An offcut, another shop or a shorter trip can also be cheaper. Exclude a combination if anyone loses money.
- **Expand only where the terms support it.** Textile thresholds justify testing volume pricing. Eligible products at a single supplier could later count toward a spend minimum. [Expansion plan](roadmap.md)

## How to evaluate an order

The [pricing evaluator](../web/src/purchase/sharedPricing.ts) checks quoted costs, minimum savings, provider proceeds, and contribution in a local example. It uses integer cents and requires fresh approval when terms change. The live [Testnet flow](test-guide.md) uses a maximum deposit followed by a claim for the difference. The [pricing script](../scripts/prices.py) checks published examples. The examples use stated inputs rather than a live market feed.

1. Match the material, thickness, quality, dimensions, quantity and pickup window. Verify stock, usable layout, cutting losses and the expiry of the supplier's terms.
2. For each buyer, find the lowest available equivalent standalone cost, including cutting and pickup. Use a whole unit as a baseline only if the buyer would actually need to purchase it. If a comparable cost is missing, leave the saving unverified.
3. Allocate the actual material and cutting costs once. Reconcile rounding to the supplier quote. Add the 4% buyer fee to compute the amount due. Deduct 4% from each provider’s gross share and confirm that each accepts its net proceeds. Add the buyer's own travel separately for the economic comparison.
4. Calculate **savings = (standalone cost − shared all-in cost) / standalone cost** for each buyer. Compare with a proposed 4% minimum for each person. This threshold is independent of the two 4% fee rates. A positive average can hide a loss for one person.
5. Calculate **order contribution = collected fees − variable costs**, counting processing, conversion, applicable taxes, support and expected failed-order costs once. Reject or regroup when any buyer falls below the threshold or contribution is zero or negative.
6. [Two Testnet orders](exact-deposit.md) demonstrate exact funding and full recovery if the target is missed. For the future buyer interface, reserve first, confirm the final group and show each person the exact amount due. Request payment after acceptance. A change in price, supplier, quantity or deadline requires a new decision. A fixed quote would remove the routine excess deposit. Failed orders would still need a refund path.

### Worked example

Using the [local quote and explicit assumptions](supplier-inquiry.md#including-costs), the material and cutting total ARS 147,978.57. Buyer fees add ARS 5,919.16. Deposits total ARS 153,897.73, with ARS 9,000 in personal pickup outside the payment. The providers would receive ARS 142,059.44 after ARS 5,919.13 in provider fees. Both sides together generate ARS 11,838.29 in modeled gross fees. After the two taxes we assume on those fees, ARS 9,234.84 is left toward fixed costs, or ARS 4,804.67 if NESTRA paid the conversion between pesos and USDC for everyone. [The arithmetic](business-model.md). This illustrates a completed purchase with a 4% fee on each side.

Buyer C's all-in cost would be ARS 62,155.78. If an equivalent individual offer cost ARS 64,000, this buyer would save only 2.88%. The group would fail the proposed threshold even if the other two buyers saved much more. The ARS 64,000 counterexample is hypothetical.

## What we would measure

None of this has been measured. The [planned pilot](pilot.md#the-planned-pilot) with 12 students over 30 days would count it. The pilot has not started.

| Measure | How to count it |
|---|---|
| Quote acceptance | Buyers accepting a fee-inclusive quote divided by buyers who saw a valid quote. Record stated interest separately. |
| Completion and speed | Groups completed before expiry divided by groups opened. Record median time to fill and the share canceled. |
| Buyer value | Report the minimum and median realized saving against matched alternatives. Track pickup trips, minutes and unused material separately. |
| Supplier value | Compare time spent handling one group with equivalent separate orders. Ask whether the supplier would take another order under the same terms. |
| Repeat use | Buyers completing another purchase within 60 days divided by first-time buyers who had 60 days of follow-up. |
| Economics | Track settled purchases, refunds, collected fees and variable costs separately. Report contribution per completed order and include failed-order costs. |

Testnet transactions demonstrate contract behavior. Keep them separate from commercial buyers, sales volume and revenue. See [transaction evidence](transactions.md), [fee calculation](business-model.md) and [the project guide](README.md).
