# Business model

**One buyer’s last piece can lower the price for an entire group.** In the [Stellar Testnet demo](https://nestramarket.vercel.app/?lang=en#/last-spot), Mary pays 66% less than one whole uncut board and 33% less than the same piece cut on its own. Her order also saves two businesses 6.24 USDC each. The supplier sells five full boards and the workshop earns the cutting fee.

Our model charges buyers 4% on materials and cutting. Each provider pays 4% on its share of a completed order. To evaluate an opportunity, we compare what each buyer would pay alone with the shared cost including fees, cutting, and pickup. We then check provider payouts and subtract variable costs from NESTRA’s fees.

**Follow the money.** This [three-project example](supplier-inquiry.md#including-costs) uses a local MDF quote. Cutting is our estimate and buyers arrange pickup separately. Every line is in USDC equivalents, and `python scripts/prices.py` repeats the lines from the gross fees down.

| Three projects sharing one order | USDC | Where the line comes from |
|---|---:|---|
| Quoted board | 77.70 | The one supplier quote we have |
| Estimated cutting | 6.86 | Our assumption |
| Buyer fees | 3.38 | 4% of each buyer's material and cutting, rounded up to local cents before conversion |
| Deposits | **87.94** | The three lines above |
| Supplier and workshop payouts | 81.18 | Board and cutting, less 4% each |
| Gross fees, including USDC 3.38 from providers | **6.76** | Deposits less payouts |
| VAT inside the fee | −1.17 | 21%, the general rate ([Law 23,349](https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/42701/texact.htm), article 28). 6.76 less 6.76 ÷ 1.21 |
| Turnover tax | −0.31 | 5.61% of the 5.59 that is left. It is our assumption for Chaco and an accountant still has to confirm it |
| Left after those two taxes | **5.28** | The same rate as in [what NESTRA keeps](#what-nestra-keeps) |
| Bringing in the three deposits through a peso ramp | −0.90 | 1% and USDC 0.0057 for each deposit, the fee [one anchor publishes](#how-a-student-would-get-usdc) |
| Paying out to the two providers through it | −1.63 | 2% and USDC 0.0057 for each withdrawal, from the same file |
| Left if NESTRA paid the ramp for everyone | **2.75** | |

So one order like this leaves between USDC 2.75 and USDC 5.28 toward fixed costs. The first figure is NESTRA paying the ramp for everyone. The second is each buyer and each shop paying their own, which costs each buyer about 1% of the deposit and each shop about 2% of what it receives.

**What comes on top of these lines.** Income tax, the tax on bank debits and credits, the swap from that anchor's peso token to USDC, support, complaints and failed orders are the next costs to estimate. The network fee is in [what it costs to run](#what-it-costs-to-run). On Testnet a whole purchase cost less than half a US cent. The ramp fees are applied to the amounts of the example as they are. Every line is a calculation, and the first real orders turn it into a result.

**How to read prices.** Published prices and supplier quotes are shown as USDC equivalents at a fixed presentation rate of 1 USDC per 1,750 Argentine pesos. This is not a live exchange rate. We calculate percentages and totals before conversion, so displayed amounts may differ by a cent. The separate Testnet example uses its original test USDC amounts.

## What each participant gets

| Participant | Value | Terms in the demo |
|---|---|---|
| Buyer | A custom piece at a group price | 4% on materials and cutting, included in the price |
| Supplier | Enough demand to sell a whole unit | 4% on the material share |
| Workshop | Several cuts on one plan | 4% on the cutting share |
| NESTRA | Revenue from completed purchases | Provider fees apply only to the amount each provider earns |

**Start in Resistencia.** Agree on stock, cuts, prices, pickup windows, and minimum quantities before publishing an offer. Concentrate orders around one material and one weekly deadline. Track whether buyers save after pickup, whether the group fills on time, and whether buyers and providers return. The [market evidence](market-validation.md) separates supplier terms from estimates.

## Evaluate the business

- **What a buyer saves.** [17.5% to 41% less](#what-people-really-save) than the same piece cut alone in three calculations with published prices. [Supplier inquiry](supplier-inquiry.md).
- **Why it is new.** [What makes it different](#what-makes-it-different).
- **When buying alone costs less.** [Small pieces of inexpensive material](#where-it-does-not-work) and [operating metrics](#what-we-will-measure).
- **How order size affects revenue.** [Compare gross fees and estimated proceeds](#what-nestra-keeps) across MDF, acrylic, and melamine orders.
- **Who comes first.** [Industrial Design students](#who-it-is-for-and-what-each-group-brings).
- **What covers a fixed cost.** [Break-even](#break-even), as a sensitivity table. Student units bring people in and larger orders carry the revenue.
- **What the fee buys.** [What the 4% buys](#what-the-4-buys) over sharing by hand.
- **Real money.** [How a student would get USDC](#how-a-student-would-get-usdc) and [the registry and the invoice](#virtual-assets-the-registry-and-the-invoice), researched at their official sources for [stage 4](roadmap.md#stages).

NESTRA earns its fee when the order settles. Buyers can recover their deposits if the group misses its target.

## What makes it different

| | Ordinary group buying | Friends with a group chat | NESTRA |
|---|---|---|---|
| What each person gets | Usually the same thing | Whatever they agree on | A part of the size they need |
| Who finds the others | The site | One of the friends | The site |
| Who holds the money | Usually the company | One of the friends | A Soroban contract with published rules |
| Can one unit shared by several people lower the price of a bigger order | Not in the ones we read | Only among themselves | Yes, when it is full |

**What we compared.** We searched the other entries of this hackathon on December 25 and 26, 2026 and the Stellar projects we could list. That is the scope of the search. Circuit board makers already put orders from several customers on one panel. [How we searched and what we found](technical-overview.md#what-is-new).

## What the 4% buys

Sharing a unit by hand costs nothing, and NESTRA adds 4% to what the buyer pays. On the quarter of MDF 5.5 mm in [our tables](#what-people-really-save) that is USDC 0.29 of the USDC 7.56. In the Testnet demo it is 0.56 of Mary's 14.68 test USDC. The shop and the workshop pay their own 4%.

| What the fee pays for | By hand | With NESTRA | Scope |
|---|---|---|---|
| **A deposit with a way out** | One person pays the shop first and collects from the others | A contract holds each deposit until that person confirms the pickup. If the unit does not fill or the shop does not deliver in time, each person can take their deposit back by pressing a button | The buyer presses the button to take the deposit back. Cutting and delivery stay with the shop. If the shop says it is ready and the buyer says nothing in time, the shop is paid ([rule E7](rules.md)) |
| **Finding the other buyers** | Somebody has to know enough people who need the same material that week | The page lists each open unit with the spots that are left and gives a link and a QR code to share it | A unit fills when enough buyers join. The first real orders test that with real buyers |
| **The price rule** | A group gets the price for more units only if one of them buys them all | A unit shared by several people counts as one unit of a larger order once every spot is paid, and everybody pays the best step that the order reached | The price drops when the shop publishes a lower price for more units |

The first real orders show whether people who do not know each other fill a unit together. Whether they pay 4% for the deposit is measured in [stage 4](roadmap.md#stages), because in the first orders people pay the shop in pesos and the contract holds only test USDC. Friends who already trust each other, near a shop that cuts at no charge, pay less without us. [Where it does not work](#where-it-does-not-work).

## Who it is for, and what each group brings

<details>
<summary>View supporting evidence and assumptions</summary>

**Anyone who needs less material than shops sell at a time.** That is wide on purpose, because the same contract works for all of them. What changes is the job each group does in the business.

| Step | Who | What they need from us | What they bring |
|---|---|---|---|
| **1. Try it** | Industrial Design students at the Faculty of Architecture and Urbanism of National University of the Northeast (Universidad Nacional del Nordeste, UNNE), known as FAU-UNNE, in Resistencia, then Graphic Design and Architecture, from more than one class. The school had [5,453 students](https://www.unne.edu.ar/wp-content/uploads/Estudiantes2025.pdf) in 2025 (364, 1,646 and 3,443) | One piece before a deadline | Proof. We assume a class has the same assignment on the same date |
| **2. Fill the units** | More classes of the same school. Then student unions, technical schools, artists and makers | Pieces and spots | Full units. About USDC 0.45 for each person on a unit of MDF 5.5 mm and 1.01 on one of melamine |
| **3. Keep it going** | Furniture workshops, independent makers, small businesses and people fixing their home. There were 93 registered furniture companies in Chaco, [2020 data](http://biblioteca.cfi.org.ar/wp-content/uploads/sites/2/2025/01/informe-final-obra-oferta-y-demanda-de-habilidades-digitales-ex-2022-00136476-cfi-gesdc-1.pdf) | Whole units, at the price for ten | Income. About USDC 31.08 for each order of 10 melamine units |

**The first real orders in Resistencia.** The first market is UNNE students who need a piece, not a full unit. A few shared units are enough to see whether people who did not plan it together buy together. [First market](pilot.md).

**Why they need each other.** Without the first two groups there is nobody to fill a unit. Without the third there is not enough money. NESTRA keeps the same share of any purchase. It is about USDC 3.57 of every USDC 57.14 of material at the shop's price, after estimated sales taxes. To be left with USDC 232.23 a month, [the legal minimum wage](https://www.boletinoficial.gob.ar/detalleAviso/primera/346775/20260902) in December 2026, people would have to buy about USDC 3,714.29 a month through NESTRA. One mix gets there with 4 orders of 10 melamine units, 12 shared units of melamine, 15 of MDF and 4 of acrylic. With cheap board alone it would take 129 units of MDF 5.5 mm, so the mix matters. [Break-even](#break-even) has the table.

**Who it is not for:** someone who needs the piece today, someone who already buys in quantity, and a group of friends who can get a unit cut at no charge.

The student and company counts are public and give the size of each group. How often each group buys is our assumption.

In all of Argentina there were [1,605 formal furniture companies](https://www.argentina.gob.ar/sites/default/files/documento_resumen_de_misiones_1.pdf) in 2021 with 8 registered jobs each on average (page 360, Ministry of Economy, March 2023). That is a ceiling for formal companies and not our customers. It leaves out unregistered workshops and it does not say how many of them cut boards.

</details>

## What people really save

[Explore the pricing example](https://nestramarket.vercel.app/?lang=en#/shared-quote), in example USDC, to compare individual alternatives, cutting, fees, and pickup.

<details>
<summary>View supporting evidence and assumptions</summary>

For the three board cases a quarter of a full unit would cost 17.5% to 41% less than the same piece cut alone. With the cut at USDC 1.43 that one seller quoted the range is 15% to 37%. In each row, the piece bought alone and the full unit come from the same shop. The price includes cutting and our 4%. Delivery is not included. These are calculations with published prices. Savings with real users are measured in the first real orders.

| Material | Shared by | Bought alone | With NESTRA | You save |
|---|---|---:|---:|---:|
| Melamine 18 mm, 136 × 90 cm | 4 pieces from a 183 × 275 unit | USDC 20.73 | **USDC 16.88** | **18.6%** |
| The same piece, when that unit is one of 10 in a group | The same 4 people, with the shop's price for 10 or more units | USDC 20.73 | **USDC 15.44** | **25.5%** |
| MDF 5.5 mm, 128.5 × 90 cm | 4 pieces from a 183 × 260 unit | USDC 12.81 | **USDC 7.56** | **41.0%** |
| MDF 18 mm, 136 × 90 cm | 4 pieces from a 183 × 275 unit | USDC 19.02 | **USDC 15.69** | **17.5%** |
| Melamine 18 mm, whole units | 10 units among several workshops | USDC 55.34 | **USDC 51.79** | **6%** |
| Acrylic 3 mm, 59 × 59 cm | 4 of the 6 people on a 122 × 244 unit | USDC 28.29 | **USDC 18.30** | **35%** |
| Acrylic 3 mm, 119 × 59 cm | The other 2 people on that same unit | USDC 36.26 | **USDC 34.38** | **5%** |

The first two rows are what is new in NESTRA: a unit shared by four people counts as one unit of a larger order, and the seven extra percentage points come only from that.

`python scripts/prices.py` repeats the calculations, checks that the pieces fit on the unit and stops if one of them saves less than our minimum. GitHub runs it on every push to `main` and on every pull request.

**What these numbers assume**

- They are published prices from shops outside our city. The lumberyards we checked in Resistencia do not publish theirs.
- Each piece pays for two cuts, at the most expensive of the three published rates we found for ordinary board. One seller quoted more. [What changes at that rate](#what-we-will-measure).
- **For acrylic, the cutting price is still to be confirmed.** San Francisco charges USDC 2.33 per cut for glossy, hard or delicate boards. At that rate the four small pieces would save 27%, not 35%, and the two large ones would cost 1% more than bought alone. By our own rule we would not list that unit. Also, two people who buy one 120 × 60 cm piece from the acrylic shop and cut it in half pay about the same as with us.
- We start with units for 4 people, because fewer spots fill up sooner. The contract allows 2 to 6, and the acrylic example has 6.
- Units are 94% to 97% full. That is what changes the result the most, as the next table shows.
- The people, the cutting plans and the group of 10 units are made up. The prices are not.

**If the unit is not that full.** For each unit, the first piece listed in the table above would save:

| Material | As planned | 85% full | 75% full |
|---|---:|---:|---:|
| Acrylic 3 mm, 59 × 59 cm | 35% | 29% | 21% |
| MDF 5.5 mm, 128.5 × 90 cm | 41% | 35% | 29% |
| MDF 18 mm, 136 × 90 cm | 17.5% | 7.5% | costs 3% more |
| Melamine 18 mm, 136 × 90 cm | 18.6% | 8.6% | costs 2% more |

The more a material costs when bought by the piece, the more waste its unit can have and still save money. Thick board in large pieces leaves room for almost none. We do not list a unit whose plan is not full enough.

### If the shop sells only whole units

The tables above compare with shops that already sell cut pieces. The first shop we look for does not. There the other choice is to buy the full unit alone.

| Material and your part | The whole unit alone | Your part with NESTRA | You pay | You take | Each m² of the full unit | Each m² of your part |
|---|---:|---:|---:|---:|---:|---:|
| MDF 5.5 mm, 128.5 × 90 cm | USDC 19.49 | **USDC 7.56** | 61% less | 24% of the unit | USDC 4.10 | USDC 6.53 |
| MDF 18 mm, 136 × 90 cm | USDC 50.78 | **USDC 15.69** | 69% less | 24% of the unit | USDC 10.09 | USDC 12.82 |
| Melamine 18 mm, 136 × 90 cm | USDC 55.34 | **USDC 16.88** | 70% less | 24% of the unit | USDC 11.00 | USDC 13.79 |
| Acrylic 3 mm, 59 × 59 cm | USDC 122.14 | **USDC 18.30** | 85% less | 12% of the unit | USDC 41.03 | USDC 52.57 |
| Acrylic 3 mm, 119 × 59 cm | USDC 122.14 | **USDC 34.38** | 72% less | 24% of the unit | USDC 41.03 | USDC 48.97 |

**How to read this table.** You pay less because you take less. With MDF 5.5 mm you pay 61% less and you take one of the four pieces, about a quarter of the unit. Per square meter your part costs more than the full unit, in every row. Your part includes its two cuts and our 4%, and the full unit comes uncut. What you gain is that you do not pay for the 3.60 m² you did not need, and you do not have to store them.

These are the same published prices and the same made-up cutting plans. For acrylic the cutting price is still to be confirmed. `python scripts/prices.py` prints each number and stops if this table says something else.

### Buying only a part costs more per square meter

Some shops sell only whole units. Others sell a part and most of them charge more for each square meter of it. How much more depends on the material and on the shop.

These are the first five shops we found that publish both prices, read from December 23 to 25, 2026 in USDC equivalents.

| Material and shop | Each m² of the full unit | Each m² bought as a part | More per m² | The parts cost as much as the full unit from |
|---|---:|---:|---:|---:|
| MDF 5.5 mm, [Sodimac](#where-each-price-comes-from) | 4.10 | 11.08 | **171%** | 37% of the unit |
| Acrylic 2 mm in pieces of 40 × 40 cm, [4AXYZ](https://4axyz.com.ar/producto/placa-de-acrilico-transparente-1200-x-2400-x-2mm/) | 25.06 | 59.05 | **136%** | 42% |
| Acrylic 3 mm in pieces of 60 × 60 cm, [Mayorista de Acrílicos](https://www.mayoristadeacrilicos.com/productos/acrilico-cristal-3mm) | 41.03 | 78.57 | **91%** | 52% |
| MDF 18 mm, [Sodimac](#where-each-price-comes-from) | 10.09 | 15.54 | **54%** | 65% |
| Melamine 18 mm, [Sodimac](#where-each-price-comes-from) | 11.00 | 16.94 | **54%** | 65% |
| Aluminum 1 mm in pieces of 50 × 50 cm, Alumina Argentina, [unit](https://www.alumina-argentina.com.ar/productos/chapa-aluminio-1-mm-x-1000-mm-x-2000-mm/) and [piece](https://www.alumina-argentina.com.ar/productos/chapa-aluminio-1-mm-x-500-mm-x-500-mm/) | 22.86 | 33.28 | **46%** | 69% |
| Acrylic 2 mm, half a unit, [4AXYZ](https://4axyz.com.ar/producto/placa-de-acrilico-transparente-1200-x-2400-x-2mm/) | 25.06 | 32.34 | **29%** | 77% |
| Acrylic 3 mm in pieces of 120 × 60 cm, [Mayorista de Acrílicos](https://www.mayoristadeacrilicos.com/productos/acrilico-cristal-3mm) | 41.03 | 50.36 | **23%** | 81% |
| Foamed PVC 3 mm, a third of a unit, [Polgraf](https://insumospolgraf.com.ar/productos/placa-pvc-espumado/) | 6.81 | 6.93 | **2%** | 98% |

Take MDF 5.5 mm. Someone who needs a bit more than a third of a unit pays the same as for all of it. Half a unit of that acrylic costs 65% of the whole one. So people buy the full unit and keep the rest.

The part often comes cut and the full unit does not, and that explains some of the difference. The last row shows it is not always like this. Someone who needs one small piece still pays less in total by buying it loose.

**The same question in 24 shops.** On December 25, 2026 we read 19 more Argentine shops that publish both prices. We also read more sizes in two of the first five. The table shows the smallest and the biggest gap we found in each shop. Both prices of a pair come from the same shop and the same thickness.

| Shop | What we compared | Smallest gap per m² | Biggest gap per m² |
|---|---|---:|---:|
| Mayorista de Acrílicos, in the table above | [Acrylic 3 mm](https://www.mayoristadeacrilicos.com/productos/acrilico-cristal-3mm). Half a unit and 30 × 30 cm | 6% more | 165% more |
| Alumina Argentina, in the table above | [Aluminum 1 mm](https://www.alumina-argentina.com.ar/search/?q=chapa+aluminio+1+mm). 100 × 100 cm and 50 × 50 cm | 30% more | 46% more |
| San Francisco | Raw MDF 18 mm, [unit](https://sanfrancisco-tienda.ar/catalogue/category/placas/mdf-crudos/estandar_46/) and [half](https://sanfrancisco-tienda.ar/catalogue/category/placas/mdf-crudos/media-placa-12_66/) | 12% more | 12% more |
| Maderas Baumann | White melamine 18 mm, [unit](https://maderasbaumann.com.ar/product/mel-mdf-blanco-18mm-183x260/) and [half](https://maderasbaumann.com.ar/product/mel-mdf-blanco-18mm-183x130-1-2pl/). White Fibroplus 3 mm, [unit](https://maderasbaumann.com.ar/product/fibroplus-blanco-3mm-183x260/) and [an eighth](https://maderasbaumann.com.ar/product/fibroplus-blanco-3mm-64x91-1-8-placa/) | 3% more | 37% more |
| Sur Maderas | Raw MDF 9 mm, [unit](https://surmaderas.com.ar/producto/placa-entera-fibro-facil-de-9mm/), [half](https://surmaderas.com.ar/producto/media-placa-fibro-facil-de-9mm/) and [cut to size](https://surmaderas.com.ar/cotizador-de-cortes/) with the cuts included | 30% more | 136% more |
| SF Acrílicos | [Acrylic](https://www.sfacrilicos.com/products/acrilico-cristal) of 15 mm and of 4 mm, 50 × 50 cm | 15% less | 92% more |
| Casa Laser | Gold mirror acrylic 2 mm, [unit](https://www.casalaser.com.ar/productos/placa-acrilico-espejo-dorado-2mm-on5gf/) and [30 × 30 cm](https://www.casalaser.com.ar/productos/placa-acrilico-espejo-dorado-2mm/) | 127% more | 127% more |
| Dosé | Acrylic of 3 mm and of 4 mm, [unit](https://dose.com.ar/productos/plancha-acrilico-cristal-3mm-1220x2440mm-1kd1y/) and [120 × 60 cm](https://dose.com.ar/productos/plancha-acrilico-cristal-1200x600mm-espesores-1p8t2/) | 51% more | 62% more |
| Litoral Serigrafía | Acrylic 2 mm, [50 × 50 cm](https://www.litoralserigrafia.com.ar/productos/placa-de-acrilico-50x50-cm-2mm-de-espesor/) against [100 × 200 cm](https://www.litoralserigrafia.com.ar/productos/placa-de-acrilico-100x200-cm-2-mm-de-espesor/) and against [122 × 244 cm](https://www.litoralserigrafia.com.ar/search/?q=placa+acrilico) | 7% more | 29% more |
| Acrimev | Acrylic of 3 mm and of 4 mm, [unit](https://acrimev.com/acrilico-cristal-placa-entera-122-x-244cm) and [by the m²](https://acrimev.com/acrilico-cristal-m2) | 56% more | 62% more |
| PoliStore | [Solid polycarbonate 3 mm](https://polistore.com.ar/producto/placas-de-policarbonato-compacto-3mm-con-proteccion-uv/), 61 × 122 cm | 8% more | 8% more |
| Mercado Techos | A quarter of a [twin-wall polycarbonate](https://www.mercadotechos.com.ar/productos/placa-de-policarbonato-alveolar-4-mm/) unit and 100 × 305 cm of [solid polycarbonate](https://www.mercadotechos.com.ar/productos/policarbonato-compacto-4-mm-de-2-05-x-3-05-mts/) | 5% more | 8% more |
| Deco Plas | [Twin-wall polycarbonate 4 mm](https://www.decoplas.com.ar/productos/placa-de-policarbonato-alveolar-4-mm/). Half and a quarter | the same | 27% more |
| AFL Techos | [Twin-wall polycarbonate 6 mm](https://afltechos.com.ar/producto/placa-policarbonato-alveolar-6-mm/), a quarter | the same | the same |
| Glasseny | [Twin-wall polycarbonate](https://www.policarbonatoalveolar.com.ar/policarbonato-alveolar.html). Half a unit of 6 mm and three quarters of 4 mm | 2% more | 6% more |
| Curia | [Twin-wall polycarbonate 4 mm](https://curia.com.ar/producto/policarbonato-alveolar-4mm/), half | the same | the same |
| Bonpolyc | Solid polycarbonate 4 mm, [unit](https://www.bonpolyc.com.ar/productos/policarbonato-compacto-4mm-122-x-244m-ddfkn/), [100 × 100 cm](https://www.bonpolyc.com.ar/productos/policarbonato-compacto-4mm-1x1m-simil-vidrio-1qxlu/) and [by the m²](https://www.bonpolyc.com.ar/productos/policarbonato-compacto-simil-vidrio-placa/) | 35% more | 45% more |
| CAPTA | Polystyrene of 1.5 mm and of 0.5 mm, [unit](https://www.capta.com.ar/productos/placa-alto-impacto-2mt-x-1mt-blanco-todos-los-espesores-capta/) and [100 × 60 cm](https://www.capta.com.ar/productos/placa-alto-impacto-1mt-x-0-6mt-blanco-todos-los-espesores/) | 28% less | 15% more |
| SeriCentro | [Polystyrene](https://sericentro.com.ar/producto/alto-impacto/) of 1 mm and of 2 mm, 100 × 60 cm | 4% less | the same |
| Elea Serimarket | Polystyrene 1 mm, [unit](https://www.eleaserimarket.com.ar/productos/placa-alto-impacto-blanco-200x100/) and [100 × 60 cm](https://www.eleaserimarket.com.ar/productos/placa-alto-impacto-blanco-100x60/) | the same | the same |
| Mebac | Polystyrene 0.8 mm, [unit](https://mebac.com.ar/salta/producto/alto-impacto-blanco-brillante-08mm-100x200cm/) and [100 × 60 cm](https://mebac.com.ar/salta/producto/alto-impacto-100x60-blanco-08/) | 27% more | 27% more |

In 17 of the 24 shops every part we read costs more per square meter. In 4 shops no part does. In the other 3 it depends on the size or the thickness.

Both tables add up to 43 price pairs. The part costs more in 35 of them and the same in 5. It costs less in 3. We call it the same when the gap is under 1%.

**81.4% of the comparisons showed a higher price per m². The median difference was +27.3%.** Each pair has equal weight. Divide the smaller format’s price per m² by the full unit’s price per m² and subtract one. The median is the 22nd of 43 differences sorted from lowest to highest, calculated before rounding. A price gap can include cutting and does not predict net savings. [Reproduce the figures](../scripts/prices.py).

The material matters. In 7 of the 11 shops of polycarbonate and polystyrene the biggest gap is under 10%. There sharing a unit saves little or nothing. In the 11 shops of boards and acrylic the biggest gap goes from 12% to 171%.

**How we found them.** We found the shops with a web search and we looked for shops that sell parts, so this is a sample and not a survey. These are the prices of one day. Some parts were out of stock and some shops do not say if tax is included. Three of the 52 shops we read sell only whole units.

We also read 12 shops abroad with both prices. In 11 of the 12 shops abroad every part costs more, from 2% to 73%. In Sodimac Uruguay two sizes of a bamboo board cost up to 2% less and another costs 4% more.

**What the shops say in writing.** On December 25, 2026 we read the websites of 52 Argentine shops. We read what each shop publishes and contacted none of them for this table. We found them with a web search, so the counts describe these 52 shops and not the whole market.

| What the shop says | Shops | Who |
|---|---:|---|
| Only whole units | 3 | [Multiplacas](https://multiplacas.com.ar/servicios/cortes-a-medida/), [Ventre Maderas](https://ventremaderas.com/producto/servicio-de-corte-hasta-20-piezas) and [Tauil](https://www.tauil.com.ar/preguntas-frecuentes/) for boards. Tauil sometimes has offcuts on offer |
| Smaller fixed sizes, such as half or a quarter | 24 | [Juan B. Justo](https://mjbj.ar/placas/), [La Avenida](https://madereralaavenida.com.ar/placas-y-herrajes/), [Laminados PAI](https://laminadospai.com/placas/alto-impacto-3mm/), [Vagol](https://aserraderovagol.com.ar/producto/recortes-de-mdf-3-mm-40-x-40-cm-pack-x-10/) and 20 shops of the two tables above |
| By the square meter or by the piece | 8 | [CristalFusion](https://cristalfusion.com.ar/vidrio-templado-6mm/) and [Grupo Tapia](https://grupotapia.com.ar/by-grupo-tapia/vidrios-y-espejos-oferta-por-volumen/) for glass, [Marmolería Gaona](https://www.marmoleriagaona.com/precios) for finished stone tops, [Adriel](https://madereraadriel.com/productos/placa-alistonada-pino-elliotis-18mm-x-m2/) for pine boards and Sodimac, [Sur Maderas](https://surmaderas.com.ar/cortes-a-medida-mar-del-plata), Bonpolyc and Acrimev from the tables above |
| Nothing clear about it | 17 | The pages we read do not say if they sell a part |

We found no pair of prices for glass or stone, so we promise no saving on them. Two shops in Resistencia offer cutting to size. How each shop charges for it is part of the [supplier inquiry](supplier-inquiry.md).

### Fabric, faux leather, tarpaulin and leather

These materials do not come in units, so the question changes. These three shops that sell fabric by the meter charge less for each meter when you take more. We read these prices on December 25, 2026, in USDC equivalents. Each row is one product in one shop.

| Material and shop | One meter | Each meter when you take more | Less per meter |
|---|---:|---:|---:|
| Heavy cotton gabardine 10 oz, 1.60 m wide, [Telas.com.ar](https://www.telas.com.ar/productos/gabardina-bull-soft-10-oz-cruda-lavada/) | 6.80 | 5.44 from 40 m | **20%** |
| Raw cotton canvas, 1.60 m wide, [Telas.com.ar](https://www.telas.com.ar/productos/lienzo-crudo-20-20-160-m/) | 2.46 | 2.11 from 100 m and 1.97 from 500 m | **14%** and **20%** |
| White cotton gabardine 8 oz, 1.50 m wide, [Trapitos](https://www.trapitos.com.ar/tipos-de-telas-por-metro/tela-gabardina/) | 8.00 | 6.86 above 10 m | **14%** |
| Faux leather, 1.40 m wide, [Telas.com.ar](https://www.telas.com.ar/productos/cuerina-milano-ceniza/) | 5.43 | 4.34 from 50 m | **20%** |
| White faux leather, 1.40 m wide, [Trapitos](https://www.trapitos.com.ar/tipos-de-telas-por-metro/tela-cuerina/) | 2.37 | 2.04 above 10 m | **14%** |
| PVC tarpaulin 800 g, 1.40 m wide, [Telas.com.ar](https://www.telas.com.ar/telas/lona/lona-zonda/) | 5.54 | 5.32 from 10 m and 4.88 from 50 m | **4%** and **12%** |
| PVC tarpaulin, 1.50 m wide, [Teltap](https://www.teltapflorida.com.ar/productos/lona-cobertura-exterior-pvc-ancho-1-50mts/) | 7.10 on offer | 7% off from 40 m and 10% off from 90 m | **7%** and **10%** |

The colors of the tarpaulin with those three prices at Telas.com.ar were out of stock that day. The only one in stock was on offer at 3.88 for any amount, with no discount for more. The page of Teltap calls its product PVC tarpaulin and also polyethylene.

**Shops that do not sell a small part.** They say it on their own pages, read on the same day:

| Shop | What it says |
|---|---|
| [Textil CCB](https://textilccb.com.ar/), a fabric mill | It sells closed rolls of 50 to 90 m and does not divide them. Its [raw gabardine 8 oz](https://textilccb.com.ar/producto/gabardina-rigida-8oz-crudo/), 1.75 m wide, costs 1.97 per meter by bank transfer. The smallest roll in stock had 50 m, which is 98.57 |
| [Génova Textil](https://genovatextil.com/) | Gabardine, denim and faux leather by the closed roll and no retail sale. Prices on request |
| [Grevy](https://tienda.grevy.com.ar/productos/cuero-riviera-tapiceria), upholstery leather | The leather is not divided. The least you can buy is half a hide of about 2.50 m², at 108.16 |
| [LEDER](https://lederhd.com/productos/cuero-vacuno-con-pelo-para-tapiceria-y-marroquineria/), cowhide with hair | Whole hides only, at 45.71 per m² on offer. The size and the total are known after you choose the color |

**How to read these prices.** These are published prices, before our 4%, the cutting and the delivery. Savings by real buyers are measured in the first real orders. Telas.com.ar and Trapitos sell from one meter, so there a group gains only the lower price and needs 10, 40 or 50 meters among all. The case is stronger where the shop sells only the roll or half a hide. A hide has an irregular outline and uneven quality, so people can share only the straight rectangle marked inside it. We found nobody who had split a hide or a roll of tarpaulin.

### Where each price comes from

Published online and read on December 23, 2026, in USDC equivalents.

| What | Price | Source |
|---|---:|---|
| Acrylic 3 mm: unit of 122 × 244, and pieces of 60 × 60 and 120 × 60 | 122.14, 28.29 and 36.26 | [Mayorista de Acrílicos](https://www.mayoristadeacrilicos.com/productos/acrilico-cristal-3mm) |
| MDF 5.5 mm: unit of 183 × 260 | 19.49 | [Sodimac](https://www.sodimac.com.ar/sodimac-ar/product/1126210/mdf-55-mm-183-x-260-cm/1126210) |
| MDF 5.5 mm: cut to size, per m² | 11.08 | [Sodimac](https://www.sodimac.com.ar/sodimac-ar/product/1126237/mdf-crudo-55-mm-x-m2/1126237/) |
| MDF 18 mm: unit of 183 × 275 | 50.78 | [Sodimac](https://www.sodimac.com.ar/sodimac-ar/product/1750704/mdf-18-mm-183-x-275-cm/1750704) |
| MDF 18 mm: cut to size, per m² | 15.54 | [Sodimac](https://www.sodimac.com.ar/sodimac-ar/product/1126350/mdf-crudo-18-mm-x-m2/1126350/) |
| Melamine 18 mm: cut to size, per m² | 16.94 | [Sodimac](https://www.sodimac.com.ar/sodimac-ar/product/112658X/melamina-blanca-18-mm-x-m2/112658X/) |
| Melamine 18 mm: one unit of 183 × 275, and each unit when you buy 10 or more | 55.34 and 49.80 | [Sodimac](https://www.sodimac.com.ar/sodimac-ar/product/1126563/melamina-blanca-18-mm-183-x-275-cm/1126563) |
| One cut | 1.20 | [San Francisco](https://sanfrancisco-tienda.ar/catalogue/servicio-de-corte_6) |
| One cut, on glossy, hard or delicate boards | 2.33 | [San Francisco](https://sanfrancisco-tienda.ar/catalogue/servicio-de-cortes-especiales_7/) |

</details>

## What you gain is more than the discount

<details>
<summary>View supporting evidence and assumptions</summary>

The price difference is only one of six costs. Someone who buys a full unit to get one piece pays all six. One spot on a shared unit removes each of them. Three are sums anyone can repeat. Three are what the design avoids, and the first real orders measure them.

**The numbers of the demo.** They are test USDC and example prices that show the mechanism.

| | Amount | What it includes | Where to check |
|---|---:|---|---|
| Mary's spot on the shared unit | 14.68 | 16% of a unit at 39.00, which is 6.24, plus 7.88 of preparation and cutting, plus our 4%. To the last decimal 14.6848 | [`the_last_place_completes_the_sheet_and_lowers_everyones_price`](../contracts/nestra/src/test.rs#L768) |
| One whole unit | 43.68 | One uncut unit at 42.00 plus our 4%. It is the price per unit of the group order before the shared unit fills. The demo has no price for one unit bought outside a group | The same test |
| The same piece cut on its own | 22.00 | A made-up shop price for the cut piece. It is in the page and not in the contract | `EMILY_ALONE` in [`web/src/purchase/demo.ts`](../web/src/purchase/demo.ts) |

So Mary pays 29.00 less than for the full unit, which is 66% less. She pays 7.32 less than for the piece cut on its own, which is 33% less. Her piece is 460 × 304 mm on a 1200 × 800 mm unit. That is 0.14 m² of 0.96 m², about 15% of the unit. She pays 16% of its price because the three pieces cover 91% of the unit and the three buyers share the rest. Alone she would keep about 85% of the unit, 0.82 m², that she did not need.

Mary deposits 20.00 so that the demo shows change coming back. The contract would accept 15.184. In Cut the page asks only for the most that a spot can cost.

The step from 43.68 to 40.56 per unit explains part of it. Without that step her spot would cost 15.18 and not 14.68.

| What it costs | The economic term | Alone with the full unit | With one spot | Calculated or to measure |
|---|---|---|---|---|
| **Money** | Outlay | 43.68 for an uncut unit | 14.68 with cutting and our fee | **Calculated.** 29.00 less, 66% |
| **Money tied up** | Opportunity cost, tied-up capital | 29.00 more goes into material you may never use. That money cannot pay for another material, a tool or the next project | You keep the 29.00 | **Calculated** as an amount. What a buyer would do with it is **to measure** |
| **Space** | Storage cost | About 85% of the unit stays at home. In the demo that is 0.82 m². In the [MDF 5.5 mm case](#if-the-shop-sells-only-whole-units) it is 3.60 m² | You take only your piece | The area is **calculated.** What storing it costs is **to measure** |
| **Transport** | Transport cost | A whole unit can be 1.83 × 2.75 m. It is bigger than a door and does not fit in a car | A cut piece is carried by hand | **To measure.** In Lucía's purchase transport was about USDC 22.86 on top of about USDC 34.29 for wood |
| **Time** | Search and logistics cost | You look for a shop that cuts or for a workshop, and you make more than one trip | One pickup at one place | **To measure.** The pickup in the demo is simulated |
| **Waste** | Depreciation of the leftover, capital that is lost | The leftover can end up thrown away. Time, humidity, rain or heat can ruin it until it cannot be used. That is money invested that ends in the trash | You have no leftover | **To measure.** It takes following a leftover over time |

**How to read it.**

- This is not a discount per square meter. Per square meter your part costs more than the full unit, in every case we calculated. You pay less because you take less. [The table](#if-the-shop-sells-only-whole-units).
- A leftover is not always lost. It can be used later, sold or given away. Someone with room, transport and a use for the rest does better with the full unit. NESTRA is [not for them](#who-it-is-for-and-what-each-group-brings).
- Sharing has a cost of its own. The wait can be up to 11 days and a unit may not fill. [The weak points](#what-we-will-measure).
- Delivery to your home at a lower cost is a possibility. It depends on an agreement with a shop, and shop agreements are the next step.

**What inspired NESTRA.** While studying Industrial Design, Lucía and her classmates purchased a 0.90 × 2.40 m board of 15 mm eucalyptus for a university project. She recalls spending about USDC 34.29 on wood and USDC 22.86 on transportation. Nearly half the board remained unused. These are her estimates. The team may still use the remaining wood for another project.

**What her classmates said.** Lucía asked six Industrial Design classmates about buying materials, informally, by message and in person. We keep written answers from three of them. One had to buy the whole board and has the rest at home with no use, one threw away small pieces of cardboard and one ran short of material. We do not report what the other three said. [Field notes](field-notes.md#what-lucía-asked-other-students).

### How much of a board is wasted

Two outside studies measured how much of a board is wasted, alone and when parts are put together. They are independent of NESTRA, and our own count of unused material starts with the first real orders.

| Who measured | What | Wasted alone | Wasted when parts are put together | Year | Link |
|---|---|---:|---:|---|---|
| A thesis at the University of Cuenca, Ecuador | Chipboard cut in one furniture factory in one month. It is boards in minus parts out, so offcuts that can be used again count as waste | 19% | Not measured | December 2009 | [Page 98](https://dspace-test.ucuenca.edu.ec/bitstream/123456789/800/1/tn190.pdf) |
| The same thesis, in a computer simulation | The board type that improved the most, coded MDF/15. Offcuts that can be used again do not count | 14.75% | 8.28% | 2010 | [Page 90](https://dspace-test.ucuenca.edu.ec/bitstream/123456789/800/1/tn190.pdf) |
| The same simulation | The board type that got worse the most, coded AGR/20 | 12.80% | 16.71% | 2010 | [Page 90](https://dspace-test.ucuenca.edu.ec/bitstream/123456789/800/1/tn190.pdf) |
| A report of the University of Maryland, by calculation | 7 orders of aluminum parts from one manufacturer | 38% | 15% | 1998 | [Table 6](https://drum.lib.umd.edu/handle/1903/5941) |
| The same report | 8 other orders, all together | 29% | 33% | 1998 | [Table 9](https://drum.lib.umd.edu/handle/1903/5941) |
| The same report | The same 8 orders, with 7 together and one apart | 29% | 12% | 1998 | [Table 9](https://drum.lib.umd.edu/handle/1903/5941) |

In the simulation 16 of 21 board types wasted less when different pieces of furniture from the same set were cut together. The other 5 wasted more. The Maryland report gives the material used and we subtracted it from 100.

**Limits.** The simulation and the Maryland figures are calculations and not real cuts. Each study uses one company and none tests strangers who share a unit. The 19% cannot be compared with the simulation because they count offcuts in different ways. Both studies show that putting parts together can also waste more. That fits our rule of not listing a unit whose plan is not full enough.

</details>

## Where it does not work

<details>
<summary>View supporting evidence and assumptions</summary>

Cutting a small piece costs almost as much as cutting a large one, so for small pieces of cheap board the cutting cost cancels out the savings.

| Case | Result |
|---|---|
| MDF 5.5 mm, a small piece of 50 × 60 cm from the same kind of unit | Costs 14% more than bought alone |
| Friends who organize themselves, near a shop that cuts at no charge | They can pay less without us. One large store in Resistencia lists [a unit of MDF 5.5 mm at USDC 19.37](https://www.easy.com.ar/1-placa-fibrofacil-crudo-5-5mm--m-/p), about the same as the unit in our table. If the cutting cost nothing, that is USDC 4.84 for each of four people, against 7.56 with us. But somebody has to find the other three, pay first and bring home a unit of 2.60 × 1.83 m. Next: asking that store whether it cuts, and how much it charges |

That last row is our strongest competitor: a group chat and a cheap unit. NESTRA makes sense when the people do not know each other, when nobody wants to be the one who pays first, or when the material is expensive or hard to cut.

That gives us our listing rule: **a group order should be offered only if each buyer saves at least 4%, everything included.** GitHub checks it for everything the page lists, with the cutting rate for ordinary board. The contract cannot check it, because it does not know the price of a single piece.

It also gives us the order in which to grow: expensive materials first, then medium and large pieces of board.

</details>

## Why would a shop say yes?

<details>
<summary>View supporting evidence and assumptions</summary>

The first shop is the one that sells whole units and today turns away the person who needs one piece. That person would pay for [a quarter of the unit and not for all of it](#if-the-shop-sells-only-whole-units). For that shop:

- It is a sale it was not making, of a full unit, with the money already deposited.
- No leftover pieces to store and no single piece to price.
- It does not chase anyone: if the group does not fill up, it has cut nothing.

A shop that already sells the same pieces one at a time earns more that way: the 6 pieces of acrylic bring in USDC 185.66 one by one, and USDC 117.26 through NESTRA, or 131.04 if it also does the cutting. So that shop is not where we start.

Next: asking a shop to take a real order. [Supplier inquiry](supplier-inquiry.md).

### What sellers reported

Before NESTRA existed Lucía asked sellers of online listings as a buyer. We do not name them.

| Seller | What it answered |
|---|---|
| One seller | It does not cut. It sells whole boards only |
| Another seller | USDC 1.43 for each cut, on a 16 mm pine board it quoted at USDC 31.43 |

**The limits.** These are two supplier answers about pine boards. A third response, about MDF, gave only the size of the full unit and said nothing about cutting. They are not written quotes and they are not a survey of the city. Two of the responses do not show the year. The answers about pine do not give the size of the board. We do not know if the price per cut includes tax or drops with many cuts. These are reference prices for materials and cutting. At USDC 1.43 a cut costs 19% more than the published rate in our tables. [What that changes](#what-we-will-measure). More in [the field notes](field-notes.md#seller-responses).

### Where we start

**Our decision for now.** NESTRA starts only with shops that sell and cut in the same place, or with a workshop very near. That keeps transport, cost and time low.

The reason is Lucía's own purchase. As she recalls it, transport was about USDC 22.86 on top of about USDC 34.29 of wood. Our savings tables leave delivery out. A unit that travels far between a shop and a workshop could cost more than what sharing saves.

A shop that sells whole units and does not cut can still be a first shop if a workshop is very near. This is our own decision, ahead of any shop agreement.

</details>

## Who does this by hand today

<details>
<summary>View supporting evidence and assumptions</summary>

People already share units, or group their orders, without us. These public threads and news stories are about people who make things. All of them are independent of NESTRA:

| Where | What happened |
|---|---|
| Austin, [2025](https://yo.asmbly.org/t/14462) and [2023](https://yo.asmbly.org/t/local-acrylic-supplier/9038) | Twice, a member of a shared workshop needed only part of a unit of acrylic and asked who wanted the rest. Both times somebody said yes |
| Vancouver, [2021](https://talk.vanhack.ca/t/acrylic-sheet-group-buy/11538) | A project used 60% of a unit. Another member took the other 40%, with the delivery split in proportion |
| Vancouver, [2024](https://talk.vanhack.ca/t/baltic-birch-plywood-group-buy/15471) | One person organized a group order of plywood and divided the 140-dollar delivery cost among all the units |
| Vancouver, [2025](https://talk.vanhack.ca/t/baltic-birch-plywood-group-buy-2025/16354) | The same person tried again. Two people were interested, the delivery was too expensive for so few units, and somebody offered to pick them up. The thread does not say whether they bought |
| London, [2023](https://discourse.southlondonmakerspace.org/t/buying-wood-gang-up/24887/11) | Four members of a shared workshop put their materials in one order with a spreadsheet. One needed only half of a unit of birch plywood and another agreed to split it. One of them arranged the delivery, worked out what each person owed and asked for the money. The first message was in December and the amounts came four weeks later |
| London, [2024](https://discourse.southlondonmakerspace.org/t/anyone-want-to-go-in-on-a-timber-order-from-acrelane-timber/32443/6) | In the same workshop someone needed one unit of 25 pounds and the shop only delivered orders of 100. One person joined and it was not enough |
| Glowforge forum, [2021](https://community.glowforge.com/t/split-cost-of-gold-mirror-cast-acrylic-1-8/90736) | Someone looked for a person to split a unit of mirror acrylic. Nobody joined |
| Resistencia, [2025](https://medios.unne.edu.ar/2025/09/19/con-insumos-locales-estudiantes-de-diseno-industrial-confeccionaron-sus-delantales-de-trabajo-y-suenan-con-una-cooperativa) ([saved copy](https://web.archive.org/web/20260819145805/https://medios.unne.edu.ar/2025/09/19/con-insumos-locales-estudiantes-de-diseno-industrial-confeccionaron-sus-delantales-de-trabajo-y-suenan-con-una-cooperativa/)) | Industrial Design students at UNNE, our own school, pooled their money to buy leftover denim for their work aprons, and began to talk about a cooperative for materials. Their teachers helped to find the denim and arranged the pickup |
| Olavarría, [2026](https://enlineanoticias.com.ar/ciudad/realizaron-una-nueva-compra-conjunta-de-telas-para-productoras-textiles-de-olavarria/) | Seven textile workers bought fabric together in a purchase organized by the municipality. It was the second fabric purchase of the year. The joint purchases [began in April 2025](https://www.olavarria.gov.ar/el-municipio-continua-acompanando-las-compras-colectivas-del-sector-textil/). [A municipal note of April 2026](https://www.olavarria.gov.ar/el-municipio-continua-impulsando-las-compras-colectivas-con-el-sector-textil/) counts eight and says that the latest one saved 60% on average against buying alone. It does not say if that one was fabric or other supplies |
| A rug hooking group, [2025](https://ajournalofdays.blogspot.com/2025/05/primitive-linen.html). The post does not say where | One person ordered a bolt of 25 yards of linen for 625 dollars with the delivery included and cut it into individual orders. Each yard came to 25 dollars. Bought one at a time it costs up to 43.50. Usually ten or twelve people want some. The post does not say who paid first |
| San Rafael, [2023](https://www.sanrafael.gov.ar/el-polo-textil-organiza-una-compra-comunitaria-de-materiales/) | The municipality called people who work with textiles and leather goods to a joint purchase, because wholesalers ask for more than one small business can buy. It said that it would not handle the money or make the purchase and would only put people in contact. We found no report of the result |

Others needed one piece and the shop sold the full unit:

- Spain, [2017](https://www.foromadera.com/t/conseguir-mdf-negro/3764/5). Someone needed two cuts of about 60 × 60 cm in black MDF. The quote was almost 500 euros because it charged two whole boards of 375 × 250 cm. It is a special material, so ordinary MDF may be easier to find by the piece.
- London, [2020](https://discourse.southlondonmakerspace.org/t/18mm-mdf/17612/1). Someone needed 63 × 36 cm of MDF, did not want to buy a unit and waste most of it, and offered to pay for an offcut. Another member knew a shop that cuts to size and sends it, for about 20 pounds with the delivery.

And in Buenos Aires, [a lumberyard states it as a condition of sale](https://ventremaderas.com/producto/servicio-de-corte-hasta-20-piezas): it cuts what you ask for, but the unit is sold whole, and you take the leftovers.

In all of them somebody has to order, collect the money or cut. San Rafael says it openly: the municipality did not want to hold the money. That is the part NESTRA does. The contract holds each deposit until the pickup or gives it back and a workshop cuts the pieces. The site shows each open unit and gives a link to share it. Whether that is enough to fill a unit with real buyers is what the first real orders test.

They show that some people have the need, that somebody has to volunteer to organize it and that the hard part is finding enough people. Three questions stay open for the first real orders and the stages after them: whether people pay 4% for it, whether they do it with strangers and whether it works with boards in Resistencia. [Field notes](field-notes.md) document one purchase by our cofounder and the written answers of three of the six classmates she asked.

</details>

## Who brings the buyers

<details>
<summary>View supporting evidence and assumptions</summary>

Each open unit has a button to share it, with a link, a messaging app and a QR code. The person who joined first has a reason to use it: the unit is not bought until it is full, and the price drops for them too. In a school, one link in a class group may be enough. It is one of the first things to measure.

**How do strangers end up on the same unit?** By giving them only a few units to choose from. We would start with one school, one material, one pickup point and one day a week when orders close, so that everybody who needs MDF that week is looking at the same unit. If fewer than half of the units fill up, we switch to fixed sizes or a longer wait.

If we had to pay to find buyers, we could not spend much: one unit of MDF 5.5 mm leaves us USDC 1.81 from 4 buyers, about **USDC 0.45 for each buyer**. That pays for sharing, schools and large orders, not for advertising.

</details>

## What it costs to run

<details>
<summary>View supporting evidence and assumptions</summary>

| One run of each | What that run cost on the test network |
|---|---:|
| Mary's whole purchase, five transactions | 0.035 XLM |
| An agent's order with x402, four transactions | 0.127 XLM |

These are the fees of the [transactions we published](transactions.md), not counting the cost of opening accounts, and `node scripts/fees.mjs` asks Stellar for them again. With XLM at 0.115 dollars (CoinGecko, December 23, 2026), Mary's purchase cost less than half a US cent. This is what that run cost and not a fixed price. On December 25, 2026 the same five steps without a fingerprint account cost 0.015 XLM, 0.0077 of it for [the deposit](https://stellar.expert/explorer/testnet/tx/a632354a192a70003b19570ff0f840af06a5a31d31332733d739946646c5a5ac). The real network may charge a different amount. Today a test account pays it and not the buyer. [Who pays the network](why-stellar.md#who-pays-the-network). Next to estimate: hosting, support, the arbiter and an audit.

</details>

## What NESTRA keeps

<details>
<summary>View supporting evidence and assumptions</summary>

| Purchase | NESTRA charges | Left after estimated sales taxes |
|---|---:|---:|
| One unit of MDF 5.5 mm, for 4 people | USDC 2.32 | USDC 1.81 |
| One unit of melamine, for 4 people | USDC 5.19 | USDC 4.05 |
| One unit of acrylic, for 6 people | USDC 10.92 | USDC 8.52 |
| 10 units of melamine board | USDC 39.84 | USDC 31.08 |

The estimate takes 21% VAT and 5.61% turnover tax out of the fee. An accountant still has to confirm it. Income tax, currency exchange, advertising and complaints are not included.

**What we earn follows the money that moves, not the material.** A cheap unit leaves little and an expensive material or a large order leaves much more. One order of 10 melamine units leaves about as much as 17 shared units of MDF. So the shared unit attracts people, and expensive materials and bulk orders keep the business alive.

**One exception.** Passing on a leftover piece, which is a simulation today, has a fixed contribution of 2.00 USDC, paid by whoever picks it up. All of it goes to NESTRA for connecting the two people and arranging the handover. The person who passes it on gets their space back and is not paid. Someone who wants to be paid can sell it instead, with our usual 4% + 4%. Whether people accept it is still to be tested, and it may change.

The 4% + 4% pays for finding the people, planning the unit, protecting the payment and organizing the pickup.



</details>

## Break-even

This table asks one question: how many completed orders a month would leave one legal minimum wage, and how many buyers that means. It is a sensitivity table and not a forecast.

**The assumptions, each one labeled.**

- **Fixed cost.** One legal minimum wage, USDC 232.23 a month from December 1, 2026 ([Resolution 4/2026](https://www.boletinoficial.gob.ar/detalleAviso/primera/346775/20260902) of the national wage council, published on September 2, 2026 and read on December 31, 2026). It is a yardstick and not a budget. Hosting, support, an outside arbiter and an audit come on top, and two founders would need two wages.
- **What an order leaves.** The fee of 4% from each side, less 21% VAT and 5.61% turnover tax, as in [what NESTRA keeps](#what-nestra-keeps). That is USDC 3.57 of every USDC 57.14 of material and cutting.
- **Order sizes.** The three-project order from the top of this page and the units of [our price tables](#what-people-really-save). The prices are published ones and one quote. The orders are made up.
- **Buyers.** Each buyer takes one spot in one order that month, and every order fills.
- **The ramp.** The last three columns take out what [the one peso ramp we could read](#how-a-student-would-get-usdc) charges, as if NESTRA paid it for everyone. That ramp takes at most USDC 285.71 in one transaction, so the payout of the 10 units is counted as two withdrawals.

| One order of this kind | Buyers in it | Left after taxes, USDC | Orders a month for one wage | Buyers a month | Share of the school's 5,453 students | Orders for two wages | Buyers for two wages | Left if NESTRA paid the ramp, USDC | Orders for one wage | Buyers a month |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Three projects on one board of MDF 18 mm | 3 | 5.28 | 45 | 135 | 2.5% | 89 | 267 | 2.75 | 85 | 255 |
| One unit of MDF 5.5 mm | 4 | 1.81 | 129 | 516 | 9.5% | 257 | 1,028 | 0.92 | 253 | 1,012 |
| One unit of melamine | 4 | 4.05 | 58 | 232 | 4.3% | 115 | 460 | 2.10 | 111 | 444 |
| One unit of acrylic | 6 | 8.52 | 28 | 168 | 3.1% | 55 | 330 | 4.43 | 53 | 318 |
| 10 units of melamine | Workshops, 10 deposits assumed | 31.08 | 8 | | | 15 | | 16.27 | 15 | |

`python scripts/prices.py` prints every cell and stops if this table says something else. One wage needs about USDC 3,714.29 of purchases a month through NESTRA.

**What it implies.** Student units bring people to NESTRA, and workshop orders carry the revenue. Students alone are a small market. Eight orders of 10 units from workshops leave the same wage as 129 student units. With cheap MDF only, one wage takes 516 buyers every month. That is 9.5% of the school and more than the 364 students that Industrial Design had in 2025. A student does not buy board every month, and the first units will not all fill. So the model needs larger buyers: workshops and small and medium businesses. That part is a hypothesis, and workshops and small businesses are the next group we interview.

## How a student would get USDC

This section is our research for real money: what each ramp publishes, what it would cost on a typical order and the plan to test it. Today NESTRA runs on Stellar Testnet only, and [the demo contract](technical-overview.md) supplies the test USDC, which has no value, so nobody changes pesos to use it. The ramp is [stage 4](roadmap.md#stages) work. It is not built yet, and an agreement with a ramp comes first.

**What we could verify on December 31, 2026.** On Stellar, a business that changes local money for tokens and back is called an [anchor](https://developers.stellar.org/docs/learn/fundamentals/anchors).

| Ramp | What we could verify | What we could not |
|---|---|---|
| Anclap | The [Stellar Light partner directory](https://stellarlight.xyz/partners/anchor-anclap) lists it as an anchor from Argentina with on-ramp and off-ramp, SEP-6 and SEP-24, for the assets ARS and PEN. Its own [stellar.toml](https://api.anclap.com/.well-known/stellar.toml) lists a live peso token called ARS, and its own [info file](https://api.anclap.com/transfer24/info) publishes 1% and USDC 0.0057 for a deposit, 2% and USDC 0.0057 for a withdrawal, and from USDC 0.0063 to USDC 285.71 for each transaction | It delivers a peso token and not USDC, so a swap is still needed and we have not priced it. We did not open an account, so we have not seen the identity checks, the waiting time or a real transfer. The directory says it is registered with the regulator as number 95, and it marks that profile as stale. [The list the regulator lets anyone download](https://www.cnv.gov.ar/SitioWeb/Reportes/ListadoRegistrosPsav) from [its registry page](https://www.cnv.gov.ar/SitioWeb/ProveedoresServiciosActivosVirtuales/RegistrosPSAV), read on December 31, 2026, has 83 companies. It shows neither that number nor its name, Anclap or the Grupo Anchor S.A. of its stellar.toml. We do not know why, so we do not count it as a registered provider |
| MoneyGram Ramps | The [Stellar documentation](https://developers.stellar.org/docs/tools/ramps/moneygram) describes it as cash-in and cash-out of USDC on Stellar inside wallets and exchanges that integrate it | That page names no country and no fee. We could not confirm that it works with pesos in Argentina or what it costs |
| Other providers | That directory showed one more company from Argentina, with no SEP and no ramp recorded | Exchanges and wallets in Argentina that sell USDC may or may not send it on Stellar. We verified none of them, so we name none |

So we found one path with published fees, and it ends in a peso token. Next: a second ramp, and one that delivers USDC, before we build on it.

**What it would cost on a typical order.** Take buyer A of the order at the top of this page, with a deposit of USDC 29.31. At that anchor's published fee, bringing the pesos in costs USDC 0.30, about 1%. The supplier's payout of USDC 74.59 costs USDC 1.50 to take out, about 2%. For the whole order that is USDC 2.53, against USDC 5.28 that NESTRA keeps after taxes. The swap to USDC is extra. A ramp at these prices takes a large part of a saving or a large part of our fee. Our two smallest savings are 5.2% on the larger acrylic piece and 6.4% on ten units of melamine. If the buyer paid the ramp to bring the pesos in, they would be 4.2% and 5.5%. If the shop also raised its price by what the ramp takes to pay it out, they would be 2.5% and 3.7%, below the 4% we ask for, before the swap. That is why [stage 4](roadmap.md#stages) goes on only if the saving is still at least 4% after the exchange.

**The plan while NESTRA is on Testnet.**

1. Keep every real payment outside Stellar. In the first real orders people would pay the shop in pesos, as they do today. [Roadmap](roadmap.md#stages).
2. Try login, deposit and withdrawal with the [Stellar test anchor](https://testanchor.stellar.org/.well-known/stellar.toml), which has no pesos. It needs nobody's permission.
3. Ask at least two ramps for their real cost on an order of USDC 28.57, identity checks and waiting time included, before any stage that touches real money.

<a id="the-weak-points"></a>

## What we will measure

<details>
<summary>View supporting evidence and assumptions</summary>

| Risk | How we would notice | What we would do |
|---|---|---|
| Provider economics | Net proceeds per completed order | Agree on prices, payout terms and pickup windows before listing |
| Shops dislike waiting to be paid | They ask for part of it in advance | Shorter deadlines, or a deposit for the material |
| Units do not fill up | Less than half are completed | One material and one day a week when orders close. Start with 4 spots and try 3 if they do not fill. With 4 spots, more than half of the units fill up only if each spot has about an 85% chance of being taken. That gives 52%. At 80% a unit with 4 fills up 41% of the time and one with 6, 26%. With 3 spots 80% is enough and gives 51% |
| The wait is too long: up to 11 days, 4 until the order closes and 7 for the shop | More than 2 in 10 people need the piece sooner | Show the pickup day before the deposit, and agree on cutting within 48 hours |
| Workshops and the shop go on without us | A workshop buys once and does not come back, but the shop keeps selling to it | Charge less from the second order on, or a monthly fee to the shop |
| The shop copies the idea with a form and a group chat | It announces its own shared units | More than one shop, and buyers who come through their school and not through the shop |
| A cut comes out wrong and nobody agrees who pays | More than 1 complaint for every 20 pieces | A one-page agreement: the shop replaces it, and takes a photo before saying the goods are ready |
| Single pieces are already cheap | Their price is similar to ours | More expensive materials, or whole units in groups |
| Product selection | Compare the individual offer with the total shared cost | Prioritize full units and meaningful volume discounts |
| The shop raises its price to cover its 4% | The same unit costs more on NESTRA. The savings on melamine would fall from 6.4% to 2.5% | Charge the shop less, and compare with its published price before listing |
| In an order of 10 units the shop receives USDC 47.81 for a unit that it lists at 55.34. That is 13.6% less. Of that, 10 points are the discount it already publishes for 10 or more units and 3.6 are our 4% | The shop says its price for 10 is for one buyer and not for a group | Ask before listing a group order. At the price for one unit each buyer would pay our 4% on top and save nothing, so we would not list it |
| A cut costs more than the published rate we use | One seller quoted USDC 1.43 per cut, against the USDC 1.20 in our tables. At 1.43 MDF 5.5 mm would save 37.3% and not 41.0%. Melamine 18 mm would save 16.3% and not 18.6%. MDF 18 mm would save 15.0% and not 17.5%. All three stay over our 4% minimum | Ask each shop for its rate and apply the 4% rule with that rate before listing. The headline figures stay on published prices. `python scripts/prices.py` prints this as a labeled extra |
| Leftover is not everyone's problem | Of the three students whose answers we keep, one ran short of material and one buys extra in case of mistakes | Ask about the last purchase before explaining the idea. Do not assume every leftover can be avoided. [Field notes](field-notes.md) |
| Turning pesos into USDC is expensive | [Anclap](https://api.anclap.com/transfer24/info) charges 1% and USDC 0.0057 to deposit and 2% and USDC 0.0057 to withdraw, and it delivers digital pesos, which still have to be exchanged. On our worked order that is USDC 2.53 of the USDC 5.28 we would keep. [How a student would get USDC](#how-a-student-would-get-usdc) | The demo uses test USDC, so nobody pays for an exchange today. Ask at least two ramps for their real cost before [taking pesos](roadmap.md#stages) |

The thresholds are starting points for deciding, not measurements.

</details>

## The law

<details>
<summary>View supporting evidence and assumptions</summary>

In Argentina, someone who buys online or by phone has 10 days to change their mind ([Civil and Commercial Code](https://servicios.infoleg.gob.ar/infolegInternet/anexos/235000-239999/235975/texact.htm), article 1110). Custom-made goods are an exception (article 1116), which would cover a cut piece but not a full unit.

Two more rules matter before real money is involved. NESTRA may have to answer together with the shop for a defective product, because the law makes the whole sales chain responsible to the consumer ([Law 24,240](https://www.argentina.gob.ar/normativa/nacional/638/actualizacion), article 40). And a workshop may not be able to deduct a payment in USDC, because payments over USDC 0.57 have to go through a bank or another authorized method ([Law 25,345](https://www.argentina.gob.ar/normativa/nacional/norma-65015/actualizacion)).

This is our own reading: a lawyer and an accountant have to review it first.

</details>

### Virtual assets, the registry and the invoice

We read these rules at their official sources on December 31, 2026. This is our own reading, ahead of the legal review of [stage 3](roadmap.md#stages).

| Question | What the source says | What it means for NESTRA |
|---|---|---|
| Who is a virtual asset service provider | [Law 27,739](https://www.boletinoficial.gob.ar/detalleAviso/primera/304764/20240315), published on March 15, 2024, added the definition to the anti-money-laundering law. It is whoever, as a business, does one or more of five things "for or on behalf of another" person: exchanging virtual assets and legal tender, exchanging virtual assets with each other, transferring them, keeping or administering them or the instruments that give control over them, and financial services tied to an issuer's offer or sale. Its article 37 puts the registry of these providers at the securities regulator, the National Securities Commission (Comisión Nacional de Valores, CNV) | The CNV's resolution lists USDC among its defined terms, as the dollar stablecoin issued by Circle |
| Who has to register | [CNV General Resolution 1172/2026](https://www.boletinoficial.gob.ar/detalleAviso/primera/348986/20261015), published on October 15, 2026, is the latest text of that chapter that we found. People who live in Argentina and companies set up in Argentina that do any of those activities have to register before they do them. Individuals register only when these operations add up to more than 35,000 UVA in a calendar month, at the value of the last day of that month. The UVA is a unit that the central bank updates every day. At [its value for December 31, 2026](https://api.bcra.gob.ar/estadisticas/v4.0/monetarias/31?desde=2026-12-31&hasta=2026-12-31), USDC 1.29, that is USDC 45,268.20 a month. Category 3 is transfer. Category 4 is custody or administration, "excluding services in which the user keeps exclusive control over those assets". The minimum net worth is USD 150,000 for categories 1, 2 and 4, USD 75,000 for category 3 and USD 35,000 for category 5, and half of that for a provider in categories 1 to 4 with less than USD 2.5 million transacted or in custody over the last twelve months | See the next row |
| Does a marketplace that holds deposits in a contract have to register | The resolution does not name marketplaces or deposits held by a contract. Its article 2 leaves out decentralized protocols only when no person "exercising sufficient control or influence over its operation" provides those services, and software for wallets where the user keeps control | **Open, and we plan as if it may.** In NESTRA the contract holds each deposit until the pickup, our team runs the page, and on Testnet our team is also the arbiter. So the buyer does not keep exclusive control, and we do not count on those two exceptions. With real money NESTRA might have to register for transfer or custody, or work through a provider that is registered. The answer also depends on whether NESTRA operates as individuals or as a company. The monthly threshold is written for individuals only, and it is about twelve times the USDC 3,714.29 of purchases a month in our [break-even](#break-even) table. Whether two people who run one page can rely on it is another question for the lawyer. For a company, a net worth of that size would be a high barrier for a team of two. These are the first questions for a lawyer |
| Is a shop that is paid in USDC inside the registry | Article 2 ii) of the same resolution says that the definition does not cover people or companies that "receive or deliver virtual assets as consideration for the sale or provision of their products or services, whatever the amount" | By that text, a shop that only receives USDC for what it sells is outside the registry. Whether it can deduct that payment or has to invoice it in a special way is a different question, and it is still open |
| What the financial intelligence unit asks of a registered provider | Law 27,739 also made these providers reporting entities (item 13 of article 20 of Law 25,246). [UIF Resolution 49/2024](https://www.boletinoficial.gob.ar/detalleAviso/primera/305109/20240325), published on March 25, 2024, applies to providers registered at the CNV. Among other things they appoint a compliance officer and a substitute, apply customer due diligence, keep the documents of each operation for at least 10 years and report every month the operations with virtual assets of 6 minimum wages or more. A provider that was already operating registers with the unit within 30 days of its CNV registration (article 42) | If NESTRA had to register, it would have to identify its buyers and shops and keep those records. The fingerprint account of the demo asks for no name, so that flow would change. Six minimum wages are USDC 1,393.37 in December 2026, far above any single order in our tables |
| How the fee is invoiced | The fee is a service. The general VAT rate is 21% ([Law 23,349](https://servicios.infoleg.gob.ar/infolegInternet/anexos/40000-44999/42701/texact.htm), article 28). Electronic invoices follow [General Resolution 4291/2018](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-4291-2018-313088/texto) of the tax agency, for whoever has to issue them under its General Resolution 4290 | Our working assumption is one invoice for each fee: one to the buyer and one to each provider. Which kind of invoice, and whether VAT is shown apart, depends on how NESTRA registers for tax. That is not decided, and an accountant has to define it. Our tables take 21% VAT and 5.61% turnover tax out of the fee, and the second rate is our unconfirmed assumption for Chaco |

**Questions for the lawyer and the accountant.** Whether a later resolution changed any of this, whether NESTRA's contract counts as custody, whether the monthly threshold for individuals would apply to us, why the one ramp we read is missing from the regulator's list, the turnover tax rate for this activity in Chaco, and how a fee charged in USDC is invoiced and valued in USDC equivalents.
