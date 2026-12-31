# From a material minimum to a shared order

A small purchase can face two different prices. A workshop may be able to buy exactly one piece at a premium, or a supplier may sell only a full unit. Sharing can help in either case. We have to compare each buyer's real alternatives to know which one applies.

## Where the idea came from

Lucía's team built a university project in Resistencia, Argentina. She recalls about ARS 60,000 for eucalyptus, ARS 40,000 for travel, 12 free cuts and roughly half the wood left over. This is a first-hand account. Lucía also asked six Industrial Design classmates, informally, by message and in person. We kept three written answers, and Lucía says those three told her they would use NESTRA, but we have no written answer about that. We treat that as a reason to test the product. [Field notes](field-notes.md)

## What we measured

| Evidence | Result | What it tells us |
|---|---|---|
| [Published prices](business-model.md) at 24 Argentine shops offering both formats | At 17, every smaller format we checked cost more per square meter | There is a price gap worth investigating. Area alone cannot tell us the final cost of a cut. |
| [Suppliers who confirmed combined orders](supplier-inquiry.md) in Resistencia, December 28–29, 2026 | 14 confirmations across seven material categories | Each shop counts once. This is a count of affirmative answers to a specific question. It does not estimate an acceptance rate for all suppliers. |
| Buying terms | Five minimum sizes and four possible discounts, with one supplier in both groups | Eight distinct suppliers gave us a concrete reason to compare prices. |
| [Local MDF quote](supplier-inquiry.md#local-mdf-quote-and-modeled-savings) | One full unit at ARS 135,978.57. An illustrative layout fits eight pieces for three buyers using about 91% of its area. | Material price is quoted. Layout, cutting, pickup and buyer demand still need confirmation for a real order. |

The two supplier datasets answer different questions and may overlap. We do not add them together or extrapolate these rates to the region. None of these counts measures signed partnerships, orders placed or acceptance of a fee.

## What changed because of the research

- **Start with shared materials.** One supplier recommended grouping compatible cuts. A full-unit minimum creates a reason to cooperate even without a discount. Start with a local supplier that can sell and cut in the same place.
- **Keep the supplier's job simple.** Agree on stock, permitted cuts, a price, expiry and pickup in advance. Present one confirmed order with its cutting plan. A single payout is a later commercial goal. The [first market](pilot.md) is Resistencia.
- **Check each buyer's alternative.** Two glass suppliers reported equal prices for the same work whether grouped or separate. An offcut, another shop or a shorter trip can also be cheaper. Exclude a combination if anyone loses money.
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

Using the [local quote and explicit assumptions](supplier-inquiry.md#including-costs), the material and cutting total ARS 147,978.57. Buyer fees add ARS 5,919.16. Deposits total ARS 153,897.73, with ARS 9,000 in personal pickup outside the payment. The providers would receive ARS 142,059.44 after ARS 5,919.13 in provider fees. Both sides together generate ARS 11,838.29 in modeled gross fees. Subtracting ARS 3,000 in assumed variable costs leaves ARS 8,838.29 before fixed costs. This illustrates a completed purchase with a 4% fee on each side.

Buyer C's all-in cost would be ARS 62,155.78. If an equivalent individual offer cost ARS 64,000, this buyer would save only 2.88%. The group would fail the proposed threshold even if the other two buyers saved much more. The ARS 64,000 counterexample is hypothetical.

## What we would measure

| Measure | How to count it |
|---|---|
| Quote acceptance | Buyers accepting a fee-inclusive quote divided by buyers who saw a valid quote. Record stated interest separately. |
| Completion and speed | Groups completed before expiry divided by groups opened. Record median time to fill and the share canceled. |
| Buyer value | Report the minimum and median realized saving against matched alternatives. Track pickup trips, minutes and unused material separately. |
| Supplier value | Compare time spent handling one group with equivalent separate orders. Ask whether the supplier would take another order under the same terms. |
| Repeat use | Buyers completing another purchase within 60 days divided by first-time buyers who had 60 days of follow-up. |
| Economics | Track settled purchases, refunds, collected fees and variable costs separately. Report contribution per completed order and include failed-order costs. |

Testnet transactions demonstrate contract behavior. Keep them separate from commercial buyers, sales volume and revenue. See [transaction evidence](transactions.md), [fee calculation](business-model.md) and [the project guide](README.md).
