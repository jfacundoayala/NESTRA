# The project, from start to finish

The story of NESTRA, from the problem to the team. The [technical overview](technical-overview.md) has the architecture, the rules of the contract, the security model and what runs on testnet today.

1. [In one sentence](#1-in-one-sentence)
2. [The problem](#2-the-problem)
3. [The solution](#3-the-solution)
4. [One purchase, step by step](#4-one-purchase-step-by-step)
5. [When something goes wrong](#5-when-something-goes-wrong)
6. [The parts of the site](#6-the-parts-of-the-site)
7. [Who it is for](#7-who-it-is-for)
8. [Why Stellar](#8-why-stellar)
9. [What is new](#9-what-is-new)
10. [How it earns money](#10-how-it-earns-money)
11. [What we know and what we measure next](#11-what-we-know-and-what-we-measure-next)
12. [Where it stands today](#12-where-it-stands-today)
13. [Team](#13-team)

## 1. In one sentence

**Buy what you need. Better prices. Less waste.** With NESTRA people buy materials together and each one pays only for the part they need. It is made to save money, time and space. A contract on Stellar holds the money until each one picks up their piece.

The full shared unit then [counts as one unit of a bigger order](#9-what-is-new). A shared board of wood is our first example. The same contract works for acrylic, stone, glass, metal, fabric or leather.

The name comes from *nesting*, the craft of fitting parts on a unit so that little is wasted. A *nest* is also where different things come together, and in Spanish NESTRA sounds like *nuestra*, "ours".

## 2. The problem

You need a piece of wood the size of a tray. The board in the shop is bigger than a door. You have three options and each one costs you something.

| What people do | What they lose |
|---|---|
| Buy a single cut piece | They usually [pay more for each square meter](business-model.md#buying-only-a-part-costs-more-per-square-meter) |
| Buy the whole board | They pay for all of it, and the rest ends up stored behind a door |
| Organize a group chat | One person pays first and then chases the others for the money |

It happened to Lucía while studying Industrial Design. For a university project, her team built a workstation you can carry with one hand. The leftover pieces she found were too small, so she bought a whole 0.90 × 2.40 m board of 15 mm eucalyptus. She also bought a can of paint for the front of one drawer. A lot of both was left over.

As she recalls it, with no receipts, the wood cost about USDC 34.29 and transport about USDC 22.86. The same lumberyard made the 12 cuts, at no charge that time. Close to half of the board was left over. [Field notes](field-notes.md).

The hard part is not the discount. It is finding people who need the same material, making their parts fit together, collecting the money and deciding who holds it. That is the work NESTRA does.

## 3. The solution

1. **It gathers** orders until the price goes down.
2. **It divides** one unit among several people.
3. **It protects the money.** Nobody in the group holds it, and neither do we.

| Who | Today | With NESTRA |
|---|---|---|
| Buyer | Overpays or is left with waste | Pays only for their piece, and knows from the start the most it can cost |
| Shop | Several promises by message | One sale, with the money already deposited |
| Workshop | Three separate small jobs | One full unit with one cutting plan |

## 4. One purchase, step by step

This is the example in the demo. The transactions are real, on the Stellar test network. People, shops and prices are examples.

Each unit costs 42 USDC if the group buys 3 or more, and 39 if it buys 5 or more.

1. An independent maker and a small business order 2 units each. That makes 4.
2. Anna and John share another unit. One spot is still open.
3. Mary finds it. Her piece, 460 × 304 mm, fits exactly. She deposits her limit: 20.00.
4. The unit is full, so it counts. **Now there are 5 units, and the price drops for the five people in the group order**, from 43.68 to 40.56 per unit with our fee.
5. The group order closes. Mary's piece costs 14.68 and she gets 5.32 back. Cut on its own it would have cost 22.00.
6. The shop says the goods are ready.
7. Mary picks up her piece and confirms, and the shop and the workshop get paid for it. If she forgets, they can be paid when the time to report a problem ends.

**Where Mary's 14.68 goes.** When she confirms the pickup 13.56 leave the contract, 5.99 to the shop and 7.56 to the workshop. NESTRA's 1.13 is recorded as a fee and stays in the contract until anyone calls `collect_fees`. To the last decimal 13.5552 of the 14.6848 leave and 1.1296 stay, which is why the rounded parts look one cent apart. In the demo the shop is our own Demo contract.

**Why the shared unit waits for everyone.** The group order buys whole units from the shop. The contract counts it only when all of its spots are paid, so nobody can be left paying for an empty one. That is why the last spot can lower the price for everyone. Here it does because the full unit is number 5 and the cheaper price step starts at 5.

## 5. When something goes wrong

If the group does not reach the minimum, or the shop is late, each buyer can take back all of their money. If only the shared unit stays open, the people on that unit can, and the rest of the order goes on. If a cut is wrong the buyer reports it and only that buyer's money is frozen until an arbiter decides.

The money does not move by itself. Somebody has to ask the contract for it, and it can only go to its owner. [Every case, one by one](technical-overview.md#when-something-goes-wrong).

You can cause several of these yourself in the demo, and report a problem from **My order**. The arbiter has no screen yet. See the [judge's guide](test-guide.md).

## 6. The parts of the site

| Part | What it is for | What runs behind it |
|---|---|---|
| **[The last spot](https://nestramarket.vercel.app/?lang=en#/last-spot)** | Take the open spot on a shared unit | Real transactions on testnet |
| **My order**, after you take the spot | Follow each step, get money back, confirm the pickup, see who holds the money | Real transactions on testnet |
| **[Watch the automatic demo](https://nestramarket.vercel.app/?lang=en#/judge)** | One tap. A program plays an order that works and one that fails, line by line | Real transactions on testnet |
| **[What if something goes wrong?](https://nestramarket.vercel.app/?lang=en#/what-if)** | Make the order fail and watch the money come back | Real transactions on testnet |
| **[Try to cheat](https://nestramarket.vercel.app/?lang=en#/cheat)** | Ask the contract for six things that nobody should get, and read why it refuses | The live contract on testnet answers. Nothing is signed or sent |
| **[Cut](https://nestramarket.vercel.app/?lang=en#/cut)** | See how your pieces fit on a unit, and share the plan with a link | Calculated by the page. If you ask, it opens your plan as a real shared unit on testnet with an example shop |
| **[Inspire](https://nestramarket.vercel.app/?lang=en#/inspire)** | Choose one of our 18 materials by its picture. It tells you what it is like, how to work with it safely and how not to waste it. Then it shows what you could make, with the cuts and the steps | The page checks that every idea fits. The ideas come from our own list and from an AI and the pictures are examples. [More](product/inspire.md) |
| **[Shops with open orders](https://nestramarket.vercel.app/?lang=en#/explore)** | Eight example shops that sell boards, ceramic tile, stone, acrylic, glass, aluminum unit, foamed PVC, cardboard, fabric, faux leather, tarpaulin and leather. In each one 2, 3 or 4 people are filling a unit, a slab, a length of fabric or a box. You take a spot, see your price and watch it fill up | Example data, and the screen says so. The sums are the same as the contract's |
| **[Bulk](https://nestramarket.vercel.app/?lang=en#/bulk)** | Sixteen example group orders, one for each of sixteen materials. A theater set, a tile mural at a school, bags for a design class. When the group reaches 10 units each one costs less. The screen ends with three purchases that other people made together without us | The orders are examples, and the screen says so. The three purchases at the end are real and have no relation with NESTRA |
| **[Explore](https://nestramarket.vercel.app/?lang=en#/explore) and the Material library** | Open spots, shops and leftover pieces, searched by material, by size and by budget. You can post a leftover of your own | Example data, and the screen says so |
| An extra: **[buy with your AI agent](https://nestramarket.vercel.app/?lang=en#/agent)** | Give your agent a limit and let it watch for the last spot. You find what it bought, and you confirm the pickup | Real transactions on testnet. The page runs the practice agent |

It works in Spanish and English and is designed for a phone 360 pixels wide. If the test network is down, the page says so and offers [the same demo without the network](https://nestramarket.vercel.app/?simulation#/last-spot).

## 7. Who it is for

Anyone who needs less than a shop sells at a time. We plan to reach them in three steps.

1. **Start** with Industrial Design students at the Faculty of Architecture and Urbanism of National University of the Northeast (Universidad Nacional del Nordeste, UNNE), in Resistencia, Argentina. They need a few pieces, and a class needs them by the same date.
2. **Fill the units** with more classes of that school, technical schools, artists and makers.
3. **Keep it going** with furniture workshops, independent makers and small businesses, which buy whole units.

The first market is [Resistencia and UNNE](pilot.md).

Each group makes the other one work. Students and makers fill the shared units, and workshops and small businesses bring the income of whole-unit orders. [What each group brings](business-model.md#who-it-is-for-and-what-each-group-brings).

**It is not for** someone who needs the material today, who already buys in bulk, who can share with friends a unit that is cut at no charge, or who wants home delivery.

## 8. Why Stellar

Strangers pay before anyone knows if the group will fill up, and the price is still moving. Somebody has to hold that money. With a normal transfer everybody has to trust that person or company. Here a contract holds it, with rules that nobody can change, us included.

Stellar has the pieces this needs. Circle issues USDC on it, an account can open with a fingerprint or a face and the five steps of our published order cost less than half a US cent. **[Why a blockchain, and why Stellar](why-stellar.md)** has the costs, who pays them and what a database could not give.

## 9. What is new

NESTRA is group buying made to **pay less and waste less material**. Group buying is a well-known idea and it already exists on Stellar. We chose it because it starts from everyday life and we give it our own turn.

In NESTRA each person buys the size they need, so one unit can belong to several people. Each spot has its own owner, its own size, its own share of the price and its own cutting cost. The unit joins the larger group only when all of them have paid.

So the person who takes the last spot can lower the price for people they never met. It happens when the full unit takes the group past one of the shop's price steps. In the demo it does, 43.68 → 40.56 per unit.

[The rule in the code, its tests and what else we looked at](technical-overview.md#what-is-new).

It is also made to take blockchain to a trade. Payments, wallets and finance are the most common and typical subjects of this hackathon and the base of decentralized finance. NESTRA builds on them. We think blockchain will also reach the real economy through shops, workshops and regions like ours. NESTRA is built so that each real order puts USDC payments on Stellar that come from buying a material. [Our position](../README.md#why-stellar).

As an extra, your own AI agent can take that spot while you are not looking, within a limit you sign. [Agents](agents.md).

## 10. How it earns money

4% from the buyer and 4% from the seller, only when an order is paid. The buyer always sees one final price. Why a shop would say yes, who brings the buyers, what it costs to run and when sharing pays off are in the [business model](business-model.md).

<a id="11-what-we-know-and-what-we-assume"></a>

## 11. What we know and what we measure next

| We know | How |
|---|---|
| A quarter of a full shared unit would cost 17.5% to 41% less than the same piece cut alone in the three board cases we calculated, with the unit 97% full. With the cut at USDC 1.43 that one seller quoted the range is 15% to 37%. These are calculations from published prices. For acrylic, the cutting price is the next one to confirm | Prices published by Argentine shops, read on December 23, 2026 |
| It does not pay off for small pieces of cheap board, nor for large ones if the unit is a quarter empty | The same calculation |
| Some people already do this by hand: in Austin and Vancouver, members of shared workshops agreed to split units of acrylic. Other attempts found nobody | [Public threads](business-model.md#who-does-this-by-hand-today) |
| In our own school, Industrial Design students already [pooled their money to buy leftover fabric](https://medios.unne.edu.ar/2025/09/19/con-insumos-locales-estudiantes-de-diseno-industrial-confeccionaron-sus-delantales-de-trabajo-y-suenan-con-una-cooperativa) ([saved copy](https://web.archive.org/web/20260819145805/https://medios.unne.edu.ar/2025/09/19/con-insumos-locales-estudiantes-de-diseno-industrial-confeccionaron-sus-delantales-de-trabajo-y-suenan-con-una-cooperativa/)). It was denim, not board, and they knew each other | The university's news site, September 2025 |
| Fabric is already bought this way too. In Olavarría seven textile workers bought it together with help from the municipality. In a rug hooking group one person orders a bolt of linen and cuts it for the others. None of these purchases has any relation with NESTRA | [The sources and their limits](business-model.md#who-does-this-by-hand-today) |
| One fixed order works from deposit to pickup on Stellar testnet | [Transactions](transactions.md) and the tests |
| A complete purchase with a real Varial wallet ran on Testnet on January 1, 2027 | Its [deposit](https://stellar.expert/explorer/testnet/tx/2f6b0209f36435444d86d45be8285d97061f6df3bc624bf7ac78ff1b3f24dc52), [close](https://stellar.expert/explorer/testnet/tx/79e61d2aae6ffe0d10af5568f2e2a86262e571923f2de0c3e006d52a35bdfb41), [refund](https://stellar.expert/explorer/testnet/tx/149a3e7f9f73e4636eda29ea2871b24a795e42d243bc3001478fcbeafb1f1c55) and [pickup](https://stellar.expert/explorer/testnet/tx/63110a965e6f8ccdc7ad06a00203b8dfb61cb1c7fa5ce9e8db119d0fe706c21c) |
| Order 1673 is fully paid. Five test accounts paid 243.36 test USDC | [The public receipt](https://nestramarket.vercel.app/?lang=en#/receipt/1673) reads it from Stellar Testnet |
| In Resistencia, 14 shops across seven material categories told us they could receive one combined order | [Supplier inquiry](supplier-inquiry.md) |

| Next commercial milestone | How we will measure it |
|---|---|
| Other people have the same problem as Lucía | More conversations about their last purchase, not about our idea, and outside one class. The first six, three of them with written answers, are in the [field notes](field-notes.md) |
| A coordinated order can save a supplier time | Compare handling time, net proceeds, and pickup arrangements on the same order |
| A workshop will cut pieces for several people from one unit | Showing a real cutting plan to three workshops |
| Strangers will deposit money together | The first real purchase |

NESTRA is a working MVP on Stellar testnet with test money. Next: the first real orders in Resistencia, with UNNE students.

Lucía asked six Industrial Design classmates how they bought materials, informally, by message and in person. We kept three written answers. One had to buy a whole MDF board and has the rest at home with no use, one threw away the small pieces of gray cardboard and kept the large ones, and one ran short of corrugated plastic and managed with what was there. Lucía says those three told her they would use NESTRA. [What was asked and answered](field-notes.md#what-lucía-asked-other-students).

## 12. Where it stands today

- The contracts are published on Stellar testnet and a whole order runs on them, from the deposit to the pickup. [Transactions](transactions.md).
- A complete purchase with a real Varial wallet ran on Testnet on January 1, 2027, and [order 1673](https://nestramarket.vercel.app/?lang=en#/receipt/1673) is fully paid.
- Next: an external audit, and then real money on mainnet. The open items are in [Known limits](technical-overview.md#known-limits), and the order of the work in the [roadmap](roadmap.md).

## 13. Team

**Lucía Paz and Juan Facundo Ayala have built NESTRA together since day one.** We are two students from Resistencia, Chaco, Argentina. Lucía studies Industrial Design and Business Administration. She brought the idea from her own purchase and her creativity from the start. She leads design, graphics, product and sales. Juan Facundo studies Law. He leads the engineering and all the technical side and works on product and sales. [Why us](../README.md#team-and-prior-work) and [why now](../README.md#problem-and-market-fit).

- **Lucía Paz** studies Industrial Design and Business Administration. She brought the idea after having this problem with her own materials for university. She is the creative side of the team and leads design, graphics, product and sales.
- **Juan Facundo Ayala** studies Law. He leads the engineering and all the technical side and works on product and sales. He is a Stellar Ambassador and founded [chaco.dev](https://chaco.dev.ar), a developer community in Chaco.

**Why us.** One of us lived the problem and together we are building the solution. Industrial Design, Graphic Design and Architecture students buy materials for their projects, so the first people we want to reach study next to Lucía. We divide the work and talk about every decision. In December 2026 another project of ours was selected for an Instaward from the Stellar Argentina chapter. It is [UMBRAL](https://github.com/jfacundoayala/umbral).

Lucía prepared the latest version of the identity and we adopted it on December 24, 2026.
