"""The savings shown in the README, the home page and docs/business-model.md.

    python scripts/prices.py

Prices published by Mayorista de Acrílicos and Sodimac (Argentina), read on
23 December 2026, and by Daria Pinturerías, read on 24 December. Source prices stay in their original currency. All monetary output is in USDC equivalents. It stops if the pieces do not fit on the sheet, if
any buyer saves less than our minimum or if the home page shows another number. It also stops if docs/business-model.md
does not carry the numbers of the whole sheet bought alone, of what the shop receives and of how often a sheet fills up,
or if the README does not carry the whole sheet of MDF 5.5 mm bought alone.

The last print is extra. It repeats the three board cases with a cut at 1.43 USDC, which one seller quoted by chat.
That is not a published price, so no headline figure uses it.
"""
from pathlib import Path
from statistics import median

LOCAL_PER_USDC = 1750  # Fixed presentation rate, not a live quote.

def usdc(value):
    """Convert before rounding so fractional cutting fees are preserved."""
    amount = value / LOCAL_PER_USDC
    return f'{amount:,.4f}' if amount < .1 else f'{amount:,.2f}'

print("USDC equivalents at the fixed rate in docs/business-model.md")

CUT = 2094.03  # one saw pass, tax included: the most expensive of the three published rates we found
CHAT_CUT = 2500  # one saw pass as one seller quoted it by chat. Not published. Used only in the last print
PASSES = 2     # per piece
FEE = 0.04     # on each side
GAP = 10       # mm between pieces, and to the edge
MINIMUM = 0.04 # our rule: a purchase is offered only if every buyer saves this much


def used_area(width, height, pieces):
    """Square metres of the pieces (x, y, width, height, in mm). Fails if they do not fit."""
    for i, (x, y, w, h) in enumerate(pieces):
        assert x >= GAP and y >= GAP and x + w + GAP <= width and y + h + GAP <= height, f'{pieces[i]} is off the sheet'
        for X, Y, W, H in pieces[:i]:
            assert x + w + GAP <= X or X + W + GAP <= x or y + h + GAP <= Y or Y + H + GAP <= y, 'two pieces overlap'
    return sum(w * h for *_, w, h in pieces) / 1e6


PAGE = (Path(__file__).parent.parent / 'web/src/data/savings.ts').read_text(encoding='utf-8')
DOC = (Path(__file__).parent.parent / 'docs/business-model.md').read_text(encoding='utf-8').splitlines()
README = (Path(__file__).parent.parent / 'README.md').read_text(encoding='utf-8').splitlines()


BOARDS = []  # the three board cases of the README, kept for the last print


def written(*numbers, lines=DOC, name='docs/business-model.md'):
    """Fails unless one line of docs/business-model.md, or of the file given, carries all these numbers."""
    assert any(all(n in line for n in numbers) for line in lines), f'no line of {name} says {", ".join(numbers)}'


written(f'1 USDC per {LOCAL_PER_USDC:,} Argentine pesos')
assert usdc(1750) == '1.00' and usdc(10) == '0.0057'
assert not any('ARS ' + str(n) in line for line in README + DOC for n in range(10))


def price(sheet_price, share, cut=CUT):
    """What one person pays: their part of the sheet, their cuts and the fee."""
    return (sheet_price * share + PASSES * cut) * (1 + FEE)


def shared(name, sheet_price, width, height, pieces, loose):
    """One piece for each person. `loose` is what the shop charges for a piece of that size. Returns the area used."""
    used = used_area(width, height, pieces)
    sheet = width * height / 1e6
    print(f'\n{name}: sheet {usdc(sheet_price)}, {len(pieces)} pieces, {used / sheet:.0%} full')
    for *_, w, h in pieces:
        ours, alone = price(sheet_price, w * h / 1e6 / used), loose(w, h)
        assert ours <= alone * (1 - MINIMUM), 'this piece saves less than our rule asks'
        print(f'  {w / 10:g} x {h / 10:g} cm: loose {usdc(alone)}, with NESTRA {usdc(ours)}, saves {1 - ours / alone:.1%}')
    # The home page shows the first piece of each sheet, the one that saves the most, and says so.
    *_, w, h = pieces[0]
    ours, alone = price(sheet_price, w * h / 1e6 / used), loose(w, h)
    assert f'alone: {usdc(alone)}, nestra: {usdc(ours)}' in PAGE, f'web/src/data/savings.ts does not say {usdc(alone)} and {usdc(ours)}'
    if 'Acrylic' not in name:
        BOARDS.append((name, sheet_price, w * h / 1e6 / used, alone))
    for full in (0.85, 0.75):
        print(f'  the first piece, on a sheet only {full:.0%} full: saves {1 - price(sheet_price, w * h / 1e6 / (sheet * full)) / alone:.1%}')
    print(f'  NESTRA charges {usdc((sheet_price + PASSES * CUT * len(pieces)) * 2 * FEE)}')
    # The other choice in a shop that sells only whole sheets: to buy the sheet alone. You pay less because you take less.
    for w, h in dict.fromkeys((w, h) for *_, w, h in pieces):
        piece = w * h / 1e6
        ours = price(sheet_price, piece / used)
        assert ours < sheet_price, 'this part costs as much as the whole sheet'
        assert ours / piece > sheet_price / sheet, 'per square metre this part no longer costs more than the whole sheet'
        print(f'  alone, the whole sheet {usdc(sheet_price)}. Your part, {w / 10:g} x {h / 10:g} cm, {usdc(ours)}: {1 - ours / sheet_price:.1%} less for {piece / sheet:.1%} of the sheet. '
              f'Each m2: {usdc(sheet_price / sheet)} in the whole sheet, {usdc(ours / piece)} in your part. Bought alone, {sheet - piece:.2f} m2 are more than you need')
        written(f'{usdc(sheet_price)}', f'{usdc(ours)}', f'{1 - ours / sheet_price:.0%}', f'{piece / sheet:.0%}', f'{usdc(sheet_price / sheet)}', f'{usdc(ours / piece)}')
        if name == 'MDF 5.5 mm':  # the README and the note under the table repeat this row
            written(f'{1 - ours / sheet_price:.0%}', f'{sheet - piece:.2f}')
            written(f'{usdc(sheet_price)}', f'{usdc(ours)}', f'{1 - ours / sheet_price:.0%}', f'{usdc(sheet_price / sheet)}', f'{usdc(ours / piece)}', f'{sheet - piece:.2f}', lines=README, name='README.md')
    return used


# The shop sells acrylic in fixed sizes: a 59 x 59 comes out of its 60 x 60, and a 119 x 59 out of its 120 x 60.
ACRYLIC = {590: 49_500, 1190: 63_450}
acrylic = shared('Acrylic 3 mm', 213_750, 1220, 2440, [(x, 10 + 600 * i, 590, 590) for i in (0, 1) for x in (10, 610)] + [(10, 10 + 600 * i, 1190, 590) for i in (2, 3)], lambda w, h: ACRYLIC[w])
DELICATE = 4083.39 # what the shop with our cutting price charges for hard or delicate boards
for w in ACRYLIC:
    print(f'  at the price for delicate boards, {w / 10:g} x 59 cm: saves {1 - price(213_750, w * 590 / 1e6 / acrylic, DELICATE) / ACRYLIC[w]:.1%}')


def quarters(width, height):
    """Four equal pieces."""
    w, h = (width - 3 * GAP) // 2, (height - 3 * GAP) // 2
    return [(GAP + x * (w + GAP), GAP + y * (h + GAP), w, h) for y in (0, 1) for x in (0, 1)]


mdf = shared('MDF 5.5 mm', 34_099, 1830, 2600, quarters(1830, 2600), lambda w, h: 19_389 * w * h / 1e6)
shared('MDF 18 mm', 88_869, 1830, 2750, quarters(1830, 2750), lambda w, h: 27_199 * w * h / 1e6)


# What NESTRA adds: that shared sheet, bought as one more unit of an order of 10. The shop publishes both prices.
BOARD, BOARD_FROM_10 = 96_839, 87_155.10
melamine = shared('Melamine board 18 mm', BOARD, 1830, 2750, quarters(1830, 2750), lambda w, h: 29_639 * w * h / 1e6)
part = 1 / 4
alone, grouped = 29_639 * melamine / 4, price(BOARD_FROM_10, part)
print(f'  the same piece, if the sheet is one of 10 in a group: {usdc(grouped)}, saves {1 - grouped / alone:.1%}')
assert f'grouped: {usdc(grouped)}' in PAGE, f'web/src/data/savings.ts does not say {usdc(grouped)}'

# Why the rule exists: a small piece on that sheet of MDF 5.5 mm costs more than bought alone.
small = 0.50 * 0.60
ours, alone = price(34_099, small / mdf), 19_389 * small
print(f'\nNot offered, MDF 5.5 mm, 50 x 60 cm: loose {usdc(alone)}, with NESTRA {usdc(ours)}, saves {1 - ours / alone:.1%}')

whole = BOARD_FROM_10 * (1 + FEE)
print(f'\nMelamine board 18 mm, 10 whole sheets in a group: one sheet {usdc(BOARD)}, with NESTRA {usdc(whole)}, saves {1 - whole / BOARD:.1%}')
print(f'  NESTRA charges {usdc(BOARD_FROM_10 * 10 * 2 * FEE)}')
shop = BOARD_FROM_10 * (1 - FEE)
whole_unit = whole
print(f'  the shop receives {usdc(shop)} for each sheet, {1 - shop / BOARD:.1%} less than its price for one: {1 - BOARD_FROM_10 / BOARD:.1%} is the discount it publishes and {(BOARD_FROM_10 - shop) / BOARD:.1%} is our fee')
written(f'{usdc(shop)}', f'{usdc(BOARD)}', f'{1 - shop / BOARD:.1%}')

# What a part costs per square metre in shops that publish both prices. Read from 23 to 25 December 2026.
# (whole sheet, its m2, a part, its m2)
print('\nA part against the whole sheet, for each m2:')
more = []
for name, whole, sheet, part, piece in (
        ('MDF 5.5 mm', 34_099, 1.83 * 2.60, 19_389, 1), ('Acrylic 2 mm in pieces of 40', 126_324, 1.2 * 2.4, 16_534, .16),
        ('Acrylic 3 mm in pieces of 60', 213_750, 1.22 * 2.44, 49_500, .36), ('MDF 18 mm', 88_869, 1.83 * 2.75, 27_199, 1),
        ('Melamine 18 mm', BOARD, 1.83 * 2.75, 29_639, 1), ('Aluminum 1 mm', 80_021, 2, 14_560, .25),
        ('Acrylic 2 mm, half', 126_324, 1.2 * 2.4, 81_503, 1.44), ('Foamed PVC 3 mm', 35_500.28, 1.22 * 2.44, 11_833.43, 1.22 * .8),
        ('Acrylic 3 mm in pieces of 120', 213_750, 1.22 * 2.44, 63_450, .72)):
    each, loose = whole / sheet, part / piece
    more.append(loose / each - 1)
    print(f'  {name}: {usdc(each)} in the whole sheet, {usdc(loose)} as a part, {more[-1]:.0%} more. The same money from {each / loose:.0%} of the sheet')
    if piece != .72:  # the smaller of the two acrylic sizes is in the table and this one only in the README
        written(name.split(' in ')[0].split(',')[0], f'{usdc(each)}', f'{usdc(loose)}', f'{more[-1]:.0%}', f'{each / loose:.0%}')
# The same question in more shops, read on 25 December 2026. For each shop, the smallest and the biggest gap we found.
# The two prices come from the same shop, the same thickness and the same kind of price. Under 1% counts as the same.
# (shop, what, whole sheet, its m2, a part, its m2)
HERE = (
    ('Mayorista de Acrílicos', 'acrylic 3 mm, 122 x 122', 213_750, 1.22 * 2.44, 113_400, 1.22 * 1.22),
    ('Mayorista de Acrílicos', 'acrylic 3 mm, 30 x 30', 213_750, 1.22 * 2.44, 17_100, .09),
    ('Alumina Argentina', 'aluminium 1 mm, 100 x 100', 80_021, 2, 51_984, 1),
    ('San Francisco', 'raw MDF 18 mm, half', 94_453.27, 1.83 * 2.75, 52_421.57, .91 * 2.75),
    ('Maderas Baumann', 'white melamine 18 mm, half', 137_353.15, 1.83 * 2.60, 70_596.53, 1.83 * 1.30),
    ('Maderas Baumann', 'white Fibroplus 3 mm, an eighth', 56_278.16, 1.83 * 2.60, 9_446.26, .64 * .91),
    ('Sur Maderas', 'raw MDF 9 mm, half', 55_660, 1.83 * 2.75, 36_179, 1.83 * 2.75 / 2),
    ('Sur Maderas', 'raw MDF 9 mm, cut to size, cuts included', 55_660, 1.83 * 2.75, 26_110, 1),
    ('SF Acrílicos', 'acrylic 15 mm, 50 x 50', 3_426_551.61, 1.22 * 2.44, 243_980.10, .25),
    ('SF Acrílicos', 'acrylic 4 mm, 50 x 50', 310_063.49, 1.22 * 2.44, 50_047.20, .25),
    ('Casa Laser', 'gold mirror acrylic 2 mm, 30 x 30', 182_000, 1.22 * 2.44, 12_500, .09),
    ('Dosé', 'acrylic 3 mm, 120 x 60', 221_590, 1.22 * 2.44, 80_990, .72),
    ('Dosé', 'acrylic 4 mm, 120 x 60', 298_590, 1.22 * 2.44, 117_090, .72),
    ('Litoral Serigrafía', 'acrylic 2 mm, 50 x 50 against 100 x 200', 170_438.92, 2, 22_723.05, .25),
    ('Litoral Serigrafía', 'acrylic 2 mm, 50 x 50 against 122 x 244', 210_521.60, 1.22 * 2.44, 22_723.05, .25),
    ('Acrimev', 'acrylic 3 mm, by m2', 252_719.53, 1.22 * 2.44, 132_762.79, 1),
    ('Acrimev', 'acrylic 4 mm, by m2', 334_687.57, 1.22 * 2.44, 182_556.20, 1),
    ('PoliStore', 'solid polycarbonate 3 mm, 61 x 122', 346_184.99, 3.05 * 2.05, 44_299.99, .61 * 1.22),
    ('Mercado Techos', 'twin-wall polycarbonate 4 mm, a quarter', 150_290, 5.80 * 2.10, 39_451, 1.45 * 2.10),
    ('Mercado Techos', 'solid polycarbonate 4 mm, 100 x 305', 501_610, 3.05 * 2.05, 263_345, 3.05),
    ('Deco Plas', 'twin-wall polycarbonate 4 mm, half', 220_000, 5.80 * 2.10, 110_000, 2.90 * 2.10),
    ('Deco Plas', 'twin-wall polycarbonate 4 mm, a quarter', 220_000, 5.80 * 2.10, 70_000, 1.45 * 2.10),
    ('AFL Techos', 'twin-wall polycarbonate 6 mm, a quarter', 233_120, 5.80 * 2.10, 58_280, 1.45 * 2.10),
    ('Glasseny', 'twin-wall polycarbonate 6 mm, half', 240_000, 5.80 * 2.10, 122_000, 2.90 * 2.10),
    ('Glasseny', 'twin-wall polycarbonate 4 mm, three quarters', 155_000, 5.80 * 2.10, 123_000, 4.35 * 2.10),
    ('Curia', 'twin-wall polycarbonate 4 mm, half', 139_420, 5.80 * 2.10, 69_710, 2.90 * 2.10),
    ('Bonpolyc', 'solid polycarbonate 4 mm, 100 x 100', 263_000, 1.22 * 2.44, 119_000, 1),
    ('Bonpolyc', 'solid polycarbonate 4 mm, by m2', 263_000, 1.22 * 2.44, 128_300, 1),
    ('CAPTA', 'polystyrene 1.5 mm, 100 x 60', 46_118, 2, 9_947, .6),
    ('CAPTA', 'polystyrene 0.5 mm, 100 x 60', 16_359, 2, 5_648, .6),
    ('SeriCentro', 'polystyrene 1 mm, 100 x 60', 37_196.96, 2, 10_696.12, .6),
    ('SeriCentro', 'polystyrene 2 mm, 100 x 60', 71_201.04, 2, 21_392.24, .6),
    ('Elea Serimarket', 'polystyrene 1 mm, 100 x 60', 31_400.73, 2, 9_408.98, .6),
    ('Mebac', 'polystyrene 0.8 mm, 100 x 60', 16_312, 2, 6_218, .6))
# The same abroad, each in its own currency.
ABROAD = (
    ('Sodimac Uruguay', 'bamboo 20 mm, 122 x 20', 9_800, 1.22 * 2.44, 789, 1.22 * .20),
    ('Sodimac Uruguay', 'bamboo 20 mm, 20 x 244', 9_800, 1.22 * 2.44, 1_599, .20 * 2.44),
    ('Sodimac Uruguay', 'bamboo 20 mm, 122 x 60', 9_800, 1.22 * 2.44, 2_500, 1.22 * .60),
    ('DVP', 'acrylic 2 mm, 80 x 120', 56_990, 1.22 * 2.44, 20_390, .96),
    ('DVP', 'acrylic 3 mm, 60 x 80', 77_090, 1.22 * 2.44, 15_790, .48),
    ('Sodimac Chile', 'acrylic 2 mm, 40 x 60', 56_990, 1.22 * 2.44, 6_690, .24),
    ('Sodimac Chile', 'acrylic 2 mm, 30 x 40', 56_990, 1.22 * 2.44, 3_490, .12),
    ('The Home Depot', 'raw MDF 3 mm, a quarter', 189, 1.22 * 2.44, 59, .61 * 1.22),
    ('Tudo em Acrílico', 'acrylic 4 mm, 100 x 100', 506.10, 2, 273.21, 1),
    ('Tudo em Acrílico', 'acrylic 4 mm, 50 x 50', 506.10, 2, 69.52, .25),
    ('Alumiangel', 'aluminium 1.2 mm, 100 x 100', 730, 2, 371.53, 1),
    ('Alumiangel', 'aluminium 1.2 mm, 100 x 50', 730, 2, 295.49, .5),
    ('Metacrilato Store', 'acrylic 4 mm, 100 x 100', 267.24, 6, 51.09, 1),
    ('Muchoplastico', 'acrylic 2 mm, 100 x 100', 125.11, 3, 46.14, 1),
    ('Muchoplastico', 'acrylic 2 mm, 50 x 50', 125.11, 3, 11.98, .25),
    ('Carlisle Glass', 'acrylic 6 mm, by m2', 187, 1.22 * 2.44, 92, 1),
    ('Carlisle Glass', 'acrylic 3 mm, by m2', 86, 1.22 * 2.44, 50, 1),
    ('Fyne Boat Kits', 'okoume plywood 18 mm, half', 212, 2.50 * 1.22, 109, 1.24 * 1.22),
    ('Fyne Boat Kits', 'okoume plywood 4 mm, long half', 73, 2.50 * 1.22, 40, 2.50 * .60),
    ('Hamilton Marine', 'okoume plywood 6 mm, half', 168.99, 1, 117.99, 1 / 2),
    ('Hamilton Marine', 'okoume plywood 6 mm, a quarter', 168.99, 1, 71.99, 1 / 4),
    ('Boulter Plywood', 'okoume plywood 12 mm, half', 150, 1, 90, 1 / 2),
    ('Boulter Plywood', 'okoume plywood 4 mm, a quarter', 70, 1, 26, 1 / 4))


def gaps(rows, *, local=True):
    """For each shop, how much more each m2 costs as a part. Below zero the part is cheaper."""
    found = {}
    for shop, what, whole, sheet, part, piece in rows:
        found.setdefault(shop, []).append(part / piece / (whole / sheet) - 1)
        prices = f'{usdc(whole / sheet)} whole vs {usdc(part / piece)} cut per m², ' if local else ''
        print(f'  {shop}, {what}: {prices}{found[shop][-1]:+.1%}')
    return found


def words(gap):
    return 'the same' if abs(gap) < .01 else f'{abs(gap):.0%} {"more" if gap > 0 else "less"}'


print('\nMore shops, a part against the whole sheet for each m2:')
here = gaps(HERE)
new = list(here)
for shop, gap in zip(('Sodimac', '4AXYZ', 'Mayorista de Acrílicos', 'Sodimac', 'Sodimac', 'Alumina Argentina', '4AXYZ', 'Polgraf', 'Mayorista de Acrílicos'), more, strict=True):
    here.setdefault(shop, []).append(gap)  # the nine pairs above, in the same order
for shop in new:
    written(f'| {shop}', f'| {words(min(here[shop]))} | {words(max(here[shop]))} |')
always = sum(min(found) >= .01 for found in here.values())
never = sum(max(found) < .01 for found in here.values())
written(f'In {always} of the {len(here)} shops', f'In {never} shops', f'other {len(here) - always - never} it depends')
pairs = sum(here.values(), [])
dearer, cheaper = sum(gap >= .01 for gap in pairs), sum(gap <= -.01 for gap in pairs)
written(f'{len(pairs)} price pairs', f'more in {dearer} of', f'same in {len(pairs) - dearer - cheaper}.', f'less in {cheaper}.')
# Price pairs have equal weight. Compute from source prices, before rounding.
share = dearer / len(pairs)
middle = median(pairs)
print(f'Argentina: {dearer}/{len(pairs)} higher ({share:.1%}), median gap {middle:+.1%}')
written(f'{dearer} of {len(pairs)} comparisons ({share:.1%})', f'{middle:+.1%}', lines=README, name='README.md')
written(f'{share:.1%}', f'{middle:+.1%}', 'median')
per_buyer = price(34_099, 0.25)
four_saved = 4 * (19_389 * mdf / 4 - per_buyer)
gross_fees = (34_099 + 4 * PASSES * CUT) * 2 * FEE
written(f'{mdf / (1.83 * 2.60):.1%}', usdc(19_389 * mdf / 4), usdc(per_buyer),
        usdc(four_saved), usdc(gross_fees), lines=README, name='README.md')
top = {shop: max(found) for shop, found in here.items() if shop not in ('Polgraf', 'Alumina Argentina')}
light = [top.pop(shop) for shop in ('PoliStore', 'Mercado Techos', 'Deco Plas', 'AFL Techos', 'Glasseny', 'Curia', 'Bonpolyc', 'CAPTA', 'SeriCentro', 'Elea Serimarket', 'Mebac')]
written(f'In {sum(gap < .10 for gap in light)} of the {len(light)} shops', f'In the {len(top)} shops of boards and acrylic', f'{min(top.values()):.0%} to {max(top.values()):.0%}')
written(f'In {always} of the {len(here)} shops', f'In {never} it', f'in {len(here) - always - never} it depends', lines=README, name='README.md')

print('\nThe same abroad:')
abroad = gaps(ABROAD, local=False)
dear = [found for found in abroad.values() if min(found) >= .01]
written(f'{len(dear)} of the {len(abroad)} shops abroad', f'{min(map(min, dear)):.0%} to {max(map(max, dear)):.0%}')

# How often a sheet fills up, if each spot has the same chance of being taken whatever happens with the others.
assert 0.80 ** 4 < 0.5 < 0.85 ** 4 and 0.5 < 0.80 ** 3
print('\nHow often a sheet fills up, by the chance that each spot is taken:')
for spots in (3, 4, 6):
    print(f'  {spots} spots: {0.80 ** spots:.0%} at 80%, {0.85 ** spots:.0%} at 85%. Half of the sheets fill up from {0.5 ** (1 / spots):.0%}')
written('85%', f'{0.85 ** 4:.0%}', f'{0.80 ** 4:.0%}', f'{0.80 ** 6:.0%}', f'{0.80 ** 3:.0%}')

# What is left of the fee after 21% VAT and 5.61% turnover tax, whatever the material.
LEFT = 2 * FEE / 1.21 * (1 - 0.0561)
WAGE = 406_400
print(f'\nOf every {usdc(100_000)} spent, NESTRA keeps {usdc(100_000 * LEFT)}. For {usdc(WAGE)} a month: {usdc(WAGE / LEFT)} in purchases')
work = PASSES * CUT
kinds = {'10 melamine sheets': BOARD_FROM_10 * 10, 'shared melamine': BOARD + 4 * work, 'shared MDF 5.5 mm': 34_099 + 4 * work, 'shared acrylic': 213_750 + 6 * work}
print(f"  with MDF 5.5 mm alone: {-(-WAGE // (kinds['shared MDF 5.5 mm'] * LEFT)):.0f} shared sheets")
for name, spent in kinds.items():
    print(f'  {name}: charges {usdc(spent * 2 * FEE)}, keeps {usdc(spent * LEFT)}')
month = {'10 melamine sheets': 4, 'shared melamine': 12, 'shared MDF 5.5 mm': 15, 'shared acrylic': 4}
kept = sum(kinds[name] * many for name, many in month.items()) * LEFT
print(f'  for example {month}: keeps {usdc(kept)}')
assert kept >= WAGE
written('4 orders of 10 melamine units, 12 shared units of melamine, 15 of MDF and 4 of acrylic')


# One worked order: what is left of the fees of the three-project example of docs/supplier-inquiry.md, line by line.
# Every amount is rounded to cents where it appears, as an invoice would. Amounts in the example are in cents there too.
def cents(amount):
    return int(amount * 100 + 0.5 + 1e-9) / 100  # half up, and safe against 548.865 stored as 548.86499

MATERIAL, CUTTING, DEPOSITS, PAYOUTS, GROSS = 135_978.57, 12_000.00, 153_897.73, 142_059.44, 11_838.29
assert cents(DEPOSITS - PAYOUTS) == GROSS
VAT, TURNOVER = 0.21, 0.0561  # the same two taxes as LEFT above. An accountant still has to confirm them
# The one peso ramp on Stellar whose fees we could read: 1% per deposit and 2% per withdrawal, plus the fixed local fee.
# https://api.anclap.com/transfer24/info, read on December 31, 2026
RAMP_IN, RAMP_OUT, RAMP_FIXED = 0.01, 0.02, 10
RAMP_MAX = 500_000  # the most that file allows in one deposit or one withdrawal
ORDER_BUYERS, ORDER_PROVIDERS = 3, 2
net_of_vat = cents(GROSS / (1 + VAT))
vat = cents(GROSS - net_of_vat)
turnover = cents(net_of_vat * TURNOVER)
after_taxes = cents(GROSS - vat - turnover)
ramp_in = cents(DEPOSITS * RAMP_IN + ORDER_BUYERS * RAMP_FIXED)
ramp_out = cents(PAYOUTS * RAMP_OUT + ORDER_PROVIDERS * RAMP_FIXED)
after_ramp = cents(after_taxes - ramp_in - ramp_out)
print(f'\nOne worked order, three projects on one board. Gross fees {usdc(GROSS)}')
print(f'  VAT inside the fee: {usdc(vat)}. Turnover tax on the rest: {usdc(turnover)}. Left after taxes: {usdc(after_taxes)}')
print(f'  if NESTRA also paid the ramp: {usdc(ramp_in)} to bring in the deposits and {usdc(ramp_out)} to pay out. Left: {usdc(after_ramp)}')
assert abs(after_taxes - (MATERIAL + CUTTING) * LEFT) < 0.01, 'the worked order and the rate above disagree'
written(f'{usdc(vat)}')
written(f'{usdc(turnover)}')
written(f'**{usdc(after_taxes)}**')
written(f'{usdc(ramp_in)}')
written(f'{usdc(ramp_out)}')
written(f'**{usdc(after_ramp)}**')
# The same ramp on one deposit and one payout of that example: buyer A and the material supplier.
BUYER_A, SUPPLIER = 51_299.24, 130_539.44
written(f'{usdc(BUYER_A)}', f'{usdc(cents(BUYER_A * RAMP_IN + RAMP_FIXED))}', f'{usdc(SUPPLIER)}', f'{usdc(cents(SUPPLIER * RAMP_OUT + RAMP_FIXED))}', f'{usdc(cents(ramp_in + ramp_out))}', f'{usdc(after_taxes)}')

# Break-even, as a sensitivity table and not a forecast: how many completed orders a month leave one legal minimum wage,
# and two, one for each founder. `ramp` is what the ramp above would take if NESTRA paid it and not the buyers and shops.
STUDENTS, INDUSTRIAL = 5_453, 364  # the school and Industrial Design in 2025, from the PDF linked in the document
def ramp(spent, buyers, providers=ORDER_PROVIDERS):
    return spent * ((1 + FEE) * RAMP_IN + (1 - FEE) * RAMP_OUT) + (buyers + providers) * RAMP_FIXED

assert abs(ramp(MATERIAL + CUTTING, ORDER_BUYERS) - ramp_in - ramp_out) < 0.02
assert PAYOUTS <= RAMP_MAX, 'a payout of the worked order needs more than one withdrawal'
orders = {
    'Three projects on one board of MDF 18 mm': (MATERIAL + CUTTING, 3),
    'One unit of MDF 5.5 mm': (kinds['shared MDF 5.5 mm'], 4),
    'One unit of melamine': (kinds['shared melamine'], 4),
    'One unit of acrylic': (kinds['shared acrylic'], 6),
}
print(f'\nOrders a month that leave {usdc(WAGE)} after taxes, with the buyers they need, and the same if NESTRA paid the ramp:')
up = lambda amount: int(-(-amount // 1))
for name, (spent, buyers) in orders.items():
    assert spent * (1 - FEE) <= RAMP_MAX, f'{name}: the payout needs more than one withdrawal'
    kept, less = spent * LEFT, spent * LEFT - ramp(spent, buyers)
    one, two, with_ramp = up(WAGE / kept), up(2 * WAGE / kept), up(WAGE / less)
    print(f'  {name}: keeps {usdc(kept)}, {one} orders and {one * buyers} buyers, {one * buyers / STUDENTS:.1%} of the school. '
          f'Two wages: {two} and {two * buyers}. Paying the ramp: keeps {usdc(less)}, {with_ramp} orders and {with_ramp * buyers} buyers')
    written(f'| {name} |', f'| {usdc(kept)} | {one} | {one * buyers:,} |', f'| {two} | {two * buyers:,} |', f'| {usdc(less)} | {with_ramp} | {with_ramp * buyers:,} |')
spent = kinds['10 melamine sheets']
# Ten buyers, one deposit each, and one shop. Its payout is over the ramp's limit for one transaction, so it takes two withdrawals.
withdrawals = up(spent * (1 - FEE) / RAMP_MAX)
assert withdrawals == 2 and spent * (1 + FEE) / 10 <= RAMP_MAX
kept, less = spent * LEFT, spent * LEFT - ramp(spent, 10, withdrawals)
print(f'  10 units of melamine: keeps {usdc(kept)}, {up(WAGE / kept)} orders. Two wages: {up(2 * WAGE / kept)}. Paying the ramp with {withdrawals} withdrawals: keeps {usdc(less)}, {up(WAGE / less)} orders')
written('| 10 units of melamine | Workshops, 10 deposits assumed |', f'| {usdc(kept)} | {up(WAGE / kept)} |', f'| {up(2 * WAGE / kept)} |', f'| {usdc(less)} | {up(WAGE / less)} |')
written(f'USDC {usdc(RAMP_MAX)} in one transaction', 'two withdrawals')

# What that ramp would do to our two smallest savings: the larger acrylic piece and one of ten units of melamine.
# First the buyer pays to bring the pesos in. Then the shop also raises its price by what the ramp takes to pay it out.
print('\nOur two smallest savings, if the buyer paid the ramp in, and if the shop also passed on the ramp out:')
squeezed = []
for name, ours, alone in (('acrylic 119 x 59 cm', price(213_750, 1190 * 590 / 1e6 / acrylic), ACRYLIC[1190]), ('one of 10 units of melamine', whole_unit, BOARD)):
    bring = ours * RAMP_IN + RAMP_FIXED
    take = ours / (1 + FEE) * (1 - FEE) * RAMP_OUT
    squeezed.append((1 - ours / alone, 1 - (ours + bring) / alone, 1 - (ours + bring + take) / alone))
    print(f'  {name}: saves {squeezed[-1][0]:.1%}, then {squeezed[-1][1]:.1%}, then {squeezed[-1][2]:.1%}')
assert all(first >= 0.04 and second >= 0.04 and third < 0.04 for first, second, third in squeezed)
(first, second, third), (first_10, second_10, third_10) = squeezed
written(f'{first:.1%} on the larger acrylic piece and {first_10:.1%} on ten units of melamine', f'{second:.1%} and {second_10:.1%}', f'{third:.1%} and {third_10:.1%}, below the 4% we ask for')

# The registry's monthly threshold for individuals: 35,000 UVA at the central bank's value for December 31, 2026.
# https://api.bcra.gob.ar/estadisticas/v4.0/monetarias/31?desde=2026-12-31&hasta=2026-12-31, read on December 31, 2026
UVA, THRESHOLD = 2_263.41, 35_000
print(f'\nRegistry threshold for individuals: {THRESHOLD:,} UVA at {usdc(UVA)} is {usdc(UVA * THRESHOLD)} a month, {UVA * THRESHOLD / (WAGE / LEFT):.1f} times the purchases for one wage')
written(f'{THRESHOLD:,} UVA', f'USDC {usdc(UVA)}', f'USDC {usdc(UVA * THRESHOLD)} a month')
assert 11.5 < UVA * THRESHOLD / (WAGE / LEFT) < 12.5
written('about twelve times the USDC 3,714.29')
cheap = up(WAGE / (kinds['shared MDF 5.5 mm'] * LEFT)) * 4
assert cheap > INDUSTRIAL
written(f'{cheap} buyers', f'{cheap / STUDENTS:.1%}', f'{INDUSTRIAL} students')

# What our 4% is on one piece, converted to USDC: the fee inside the first price of the MDF 5.5 mm table.
piece = BOARDS[0][1] * BOARDS[0][2] + PASSES * CUT
assert BOARDS[0][0] == 'MDF 5.5 mm'
print(f'\nOur 4% on the MDF 5.5 mm piece: {usdc(piece * FEE)} of {usdc(piece * (1 + FEE))}')
written(f'USDC {usdc(piece * FEE)} of the USDC {usdc(piece * (1 + FEE))}')

# EXTRA, NOT A HEADLINE FIGURE. What the three board cases would save if a cut cost what one seller quoted by chat.
# The quote was for pine boards and we do not know if it includes tax. The README and the tables stay on published prices.
print(f'\nSENSITIVITY ONLY, not a published price. The three board cases with a cut at {usdc(CHAT_CUT)} (one quote from a seller by chat) and not {usdc(CUT)}. That cut costs {CHAT_CUT / CUT - 1:.0%} more:')
written(f'{usdc(CHAT_CUT)}', f'{CHAT_CUT / CUT - 1:.0%} more')
at_chat = []
for name, sheet_price, share, alone in BOARDS:
    ours, published = price(sheet_price, share, CHAT_CUT), price(sheet_price, share)
    at_chat += [f'{1 - ours / alone:.1%}', f'{1 - published / alone:.1%}']
    rule = 'still over' if ours <= alone * (1 - MINIMUM) else 'UNDER'
    print(f'  {name}: with NESTRA {usdc(ours)} and not {usdc(published)}, saves {1 - ours / alone:.1%} and not {1 - published / alone:.1%}, {rule} our minimum of {MINIMUM:.0%}')
written(f'{usdc(CHAT_CUT)}', *at_chat)
