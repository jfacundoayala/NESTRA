# From a material minimum to a shared order

In Resistencia, 14 shops across seven material categories told us they could receive one combined order. Five set a minimum size and four described a possible discount.

A small purchase can face two different prices. A workshop may be able to buy exactly one piece at a premium, or a supplier may sell only a full unit. Sharing can help in either case. We have to compare each buyer's real alternatives to know which one applies.

## Where the idea came from

Lucía's team built a university project in Resistencia, Argentina. She recalls about USDC 34.29 for eucalyptus, USDC 22.86 for travel, 12 cuts at no charge and roughly half the wood left over. This is a first-hand account, from memory, and it is the purchase that started NESTRA. [Field notes](field-notes.md)

## Who comes first

**First users.** Industrial Design students at the Faculty of Architecture and Urbanism of National University of the Northeast (Universidad Nacional del Nordeste, UNNE), known as FAU-UNNE, in Resistencia. Industrial Design had [364 students in 2025](https://www.unne.edu.ar/wp-content/uploads/Estudiantes2025.pdf). The 5,453 figure in the same table is the whole school at its main campus, with Graphic Design (1,646) and Architecture (3,443) included. These are enrollment counts, the size of the school where NESTRA starts.

**The path.** We start at step 1. Steps 2 to 5 are hypotheses, and we test them in this order.

| Step | Who | What we have |
|---|---|---|
| 1 | Industrial Design students at FAU-UNNE | One purchase by our cofounder and six classmates asked informally. [Field notes](field-notes.md) |
| 2 | Graphic Design and Architecture students in the same school | Next. Lucía's account is that they also build models and prototypes |
| 3 | Makers and self-taught builders in Resistencia | Next: conversations |
| 4 | Small workshops | Next: interviews |
| 5 | Small and medium businesses in north-east Argentina | Next: interviews |

The independent maker and the small business in the demo are examples.

## What students told us

Lucía asked six Industrial Design classmates, informally, by message and in person. Three of them answered in writing, about MDF, gray cardboard and corrugated plastic. Lucía says those three told her they would use NESTRA.

Next: the [first real orders](pilot.md#the-first-real-orders) in Resistencia. [What each of the three answered](field-notes.md#what-lucía-asked-other-students)

## What we measured

| Evidence | Result | What it tells us |
|---|---|---|
| [Published prices](business-model.md) at 24 Argentine shops offering both formats | At 17, every smaller format we checked cost more per square meter | There is a price gap worth investigating. Area alone cannot tell us the final cost of a cut. |
| [Shops asked about one combined order](supplier-inquiry.md) in Resistencia, December 28 and 29, 2026 | 14 shops across seven material categories told us they could receive one combined order. | Shops in seven categories told us a group order can reach them as one sale. The question was about one order with a single payment. Next: the 4% provider fee, payment after pickup and USDC. |
| Buying terms among those 14 | Five minimum sizes and four possible discounts, with one supplier in both groups | Eight distinct suppliers gave us a concrete reason to compare prices. |
| [Local MDF quote](supplier-inquiry.md#local-mdf-quote-and-modeled-savings) | One full unit at USDC 77.70. An illustrative layout fits eight pieces for three buyers using about 91% of its area. | The material price is a real quote. A real order then confirms layout, cutting, pickup and buyer demand. |

The two supplier datasets answer different questions, so we report each on its own. One counts published prices and the other counts answers to an inquiry.

## Which product decisions the research supports

Shared units, price steps and cutting plans were already built when we asked the shops on December 28 and 29, 2026. The table shows which finding supports each decision.

| Market finding | Product decision it supports | Economic benefit | Evidence |
|---|---|---|---|
| Five of the 14 shops set a minimum size, and three of them sell whole units only | One unit is split into spots of different sizes, and each buyer pays for their own area and cutting | A buyer stops paying for material they do not need. In the demo example the piece costs 14.68 test USDC against 43.68 for the whole board | [What we learned](supplier-inquiry.md#what-we-learned) · [the rule and its test](technical-overview.md#what-is-new) |
| Four of the 14 described a possible discount for quantity | A full shared unit counts as one unit of the group order, so it can reach the next price step | Buyers who ordered earlier pay less too. In the demo example two units go from 87.36 to 81.12 | [What we learned](supplier-inquiry.md#what-we-learned) · [the price drop, step by step](test-guide.md#1-take-the-last-spot) |
| One local shop quoted a whole MDF board at USDC 77.70 and does not sell less | A cutting plan in **Cut** places several people's pieces on one board. Our layout uses about 91% of it | Each of the three example buyers would pay 61% to 72% less for material than for a whole board. Cutting is not included | [Local quote](supplier-inquiry.md#local-mdf-quote-and-modeled-savings) |
| Neither of the two glass suppliers reported a price advantage for a combined order | The pricing evaluator refuses a group when any buyer saves less than 4% against their own alternative | Every accepted group pays off for each of its buyers. The check runs on a local example, outside the contract | [`sharedPricing.ts`](../web/src/purchase/sharedPricing.ts) · [worked example](#worked-example) |
| All 14 said yes to one combined order with a single payment | The demo's shop screen shows one group order with each buyer's piece size. Today the contract pays buyer by buyer. Showing the shop its cutting plan and paying it once are later goals | Less work for each sale at the shop, to be measured in the first real orders | [What we asked and what we ask next](supplier-inquiry.md#what-we-asked-and-what-we-did-not) |
| Of three classmates with written answers, one bought a whole board, one ran short and one bought extra | Spots are sized to the pieces, and a buyer takes the deposit back if the group does not fill | No spending on a board that stays half unused | [Field notes](field-notes.md#what-lucía-asked-other-students) · [order 1672](exact-deposit.md#check-the-two-orders) |

The prices in test USDC are examples of the demo. The USDC equivalents come from one quote and our own layout.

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

Using the [local quote and explicit assumptions](supplier-inquiry.md#including-costs), the material and cutting total USDC 84.56. Buyer fees add USDC 3.38. Deposits total USDC 87.94, with USDC 5.14 in personal pickup outside the payment. The providers would receive USDC 81.18 after USDC 3.38 in provider fees. Both sides together generate USDC 6.76 in modeled gross fees. After the two taxes we assume on those fees, USDC 5.28 is left toward fixed costs, or USDC 2.75 if NESTRA paid the conversion between pesos and USDC for everyone. [The arithmetic](business-model.md). This illustrates a completed purchase with a 4% fee on each side.

Buyer C's all-in cost would be USDC 35.52. If an equivalent individual offer cost USDC 36.57, this buyer would save only 2.88%. The group would fail the proposed threshold even if the other two buyers saved much more. The USDC 36.57 counterexample is hypothetical.

## What we would measure

The [first real orders](pilot.md#the-first-real-orders) in Resistencia will count these.

| Measure | How to count it |
|---|---|
| Quote acceptance | Buyers accepting a fee-inclusive quote divided by buyers who saw a valid quote. Record stated interest separately. |
| Completion and speed | Groups completed before expiry divided by groups opened. Record median time to fill and the share canceled. |
| Buyer value | Report the minimum and median realized saving against matched alternatives. Track pickup trips, minutes and unused material separately. |
| Supplier value | Compare time spent handling one group with equivalent separate orders. Ask whether the supplier would take another order under the same terms. |
| Repeat use | Buyers completing another purchase within 60 days divided by first-time buyers who had 60 days of follow-up. |
| Economics | Track settled purchases, refunds, collected fees and variable costs separately. Report contribution per completed order and include failed-order costs. |

Testnet transactions demonstrate contract behavior. Keep them separate from commercial buyers, sales volume and revenue. See [transaction evidence](transactions.md), [fee calculation](business-model.md) and [the project guide](README.md).
