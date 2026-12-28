import { expect, test } from 'vitest'
import { coverage, fits, pack, SHEET } from '../layout/pack'
import { passes } from '../layout/cuts'
import { EMILY_DEAL, PIECES } from '../purchase/demo'
import { money, withFee } from '../purchase/money'
import { spotsOf } from '../purchase/own'
import { seatDeal } from '../purchase/prices'
import { companyOf, examplePrice, freeStrip, LEAST, placesIn, roomsFor, tell, wholePrice } from './company'
import { costOf, ROWS } from './shops'

const perPass = (n: number | null) => (n === null ? 0n : money('0.50') * BigInt(n))

/** What a strip of that width takes from the side of a piece, with the space between the two. */
const GAP_AND = (mm: number) => mm + 10

test('the space that is left is a straight strip, and the places in it follow the rule of the contract', () => {
  for (const [pieces, sheet] of [
    [[{ w: 690, h: 760, count: 1 }, { w: 460, h: 456, count: 1 }, { w: 460, h: 304, count: 1 }], { w: 2400, h: 900 }],
    [[{ w: 300, h: 200, count: 2 }], SHEET],
    [[{ w: 1100, h: 200, count: 1 }], SHEET],
    [[{ w: 900, h: 1285, count: 2 }], { w: 1830, h: 2750 }],
  ] as const) {
    const placed = pack([...pieces], false, sheet)!
    const places = placesIn(freeStrip(placed, sheet)!)
    expect(places).toHaveLength(2)
    expect(fits([...placed, ...places.map((place) => ({ ...place, piece: 9 }))], sheet)).toBe(true)
    // Leaving it for somebody as one more piece of the plan puts it in that very place.
    const strip = freeStrip(placed, sheet)!
    expect(pack([...pieces, { w: strip.w, h: strip.h, count: 1 }], false, sheet)?.at(-1)).toMatchObject(strip)
  }
  expect(freeStrip([], SHEET)).toBeUndefined()
  // The sheet of the demo is full, and a strip too thin is not a place.
  expect(freeStrip(PIECES, SHEET)).toBeUndefined()
  expect(freeStrip(pack([{ w: 1180 - GAP_AND(LEAST - 1), h: 780, count: 1 }], false)!, SHEET)).toBeUndefined()
  expect(freeStrip(pack([{ w: 1180 - GAP_AND(LEAST), h: 780, count: 1 }], false)!, SHEET)).toMatchObject({ w: LEAST })
  expect(placesIn({ x: 10, y: 10, w: LEAST, h: LEAST })).toHaveLength(1)
})

test('with space left the others take it, and without it they take the pieces that are not marked', () => {
  const alone = pack([{ w: 300, h: 200, count: 1 }], false)!
  expect(companyOf(alone, [0], SHEET)).toMatchObject({ room: true, others: [[{}], [{}]] })
  expect(companyOf(PIECES, [0], SHEET)).toEqual({ room: false, others: [[PIECES[1]], [PIECES[2]]] })
  expect(companyOf(PIECES, [0, 1], SHEET)).toEqual({ room: false, others: [[PIECES[2]]] })
  // On a larger sheet there is room left, but the pieces that are not theirs go to the others first.
  expect(companyOf(PIECES, [0], { w: 2400, h: 1200 })).toEqual({ room: false, others: [[PIECES[1]], [PIECES[2]]] })
  expect(companyOf(PIECES, [0, 1, 2], { w: 2400, h: 1200 }).room).toBe(true)
  // Nobody else, or nobody who is them.
  expect(companyOf(PIECES, [0, 1, 2], SHEET)).toEqual({ room: false, others: [] })
  expect(companyOf(PIECES, [], SHEET)).toEqual({ room: false, others: [] })
})

test('what each one pays is what the contract would charge, and alone there is no service', () => {
  const [mine, others] = [[PIECES[0]!], [[PIECES[1]!], [PIECES[2]!]]]
  const told = tell(mine, others, SHEET, money('42'), perPass)
  const cutting = perPass(passes(PIECES))
  expect(told.part).toBe(seatDeal(spotsOf([mine, ...others], cutting), 0, money('42')).cost)
  // The deposit that Cut asks for the same piece: 28.39.
  expect((Number(told.part) / 1e7).toFixed(2)).toBe('28.39')
  expect(told).toMatchObject({ people: 3, cuts: 7, cutting, alone: money('42') + perPass(passes(mine)) })
  expect(told.less).toBe(Math.floor(100 - (Number(told.part) / Number(told.alone)) * 100))
  expect(told.shares.reduce((sum, one) => sum + one, 0)).toBeCloseTo(100)
  expect(told.used).toBeCloseTo(coverage(PIECES))
  // Each part added up is the whole sheet and its cutting with the service, but for the rounding.
  const every = [0, 1, 2].map((seat) => seatDeal(spotsOf([mine, ...others], cutting), seat, money('42')).cost).reduce((sum, one) => sum + one, 0n)
  expect(Number(every - withFee(money('42') + cutting))).toBeLessThanOrEqual(3)
  const alone = tell(PIECES, [], SHEET, money('42'), perPass)
  expect(alone).toMatchObject({ people: 1, part: money('45.50'), alone: money('45.50'), less: 0 })
  // Somebody who uses almost all of it pays the service on almost all of it. That is not a saving, so none is said.
  const most = pack([{ w: 1050, h: 780, count: 1 }], false)!
  expect(tell(most, placesIn(freeStrip(most, SHEET)!).slice(0, 1).map((place) => [{ ...place, w: 1, h: 1, piece: 9 }]), SHEET, money('42'), () => 0n).less).toBe(0)
})

test('the example price is the one of a made-up shop for that very sheet, or the one of the demo', () => {
  expect(examplePrice('eucalyptus', SHEET)).toBe(money('68'))
  expect(examplePrice('mdf', SHEET)).toBe(money('42'))
  expect(examplePrice('aluminium', { w: 1000, h: 2000 })).toBe(money('100'))
  expect(examplePrice('ceramic', { w: 1250, h: 940 })).toBe(money('42'))
  expect(examplePrice('mdf', { w: 1830, h: 2600 })).toBe(money('42'))
  expect([wholePrice('68'), wholePrice('.5'), wholePrice('68.25')]).toEqual([money('68'), money('0.5'), money('68.25')])
  for (const bad of ['', '0', '-1', '5000.01', '9999', '1e3', '1.234', 'x']) expect(wholePrice(bad), bad).toBeUndefined()
})

test('the open orders where the pieces go in are of the same material, thickness and finish, the cheapest first', () => {
  const plan = { material: 'eucalyptus', pieces: [{ w: 300, h: 200, count: 1 }], turn: false }
  const rooms = roomsFor(plan, [], {}, 'none', EMILY_DEAL.cost)
  expect(rooms.map(({ offer }) => offer.id).sort()).toEqual(['wood-four', 'wood-three'])
  for (const { offer, placed, free, cost } of rooms) {
    expect(fits([...free.others, ...placed], free.sheet)).toBe(true)
    expect(cost).toBe(costOf(ROWS.find(({ id }) => id === offer.id)!, ROWS.find(({ id }) => id === offer.id)!.spots.findIndex(({ who }) => !who)))
  }
  expect(rooms.map(({ cost }) => cost)).toEqual(rooms.map(({ cost }) => cost).sort((a, b) => Number(a - b)))
  // One they already have a spot in is not offered again.
  expect(roomsFor(plan, [], { 'wood-four': [3] }, 'none', EMILY_DEAL.cost).map(({ offer }) => offer.id)).toEqual(['wood-three'])
  // The last spot is one of them until somebody takes it.
  const last = { ...plan, material: 'mdf', pieces: [{ w: 460, h: 304, count: 1 }] }
  expect(roomsFor(last, [], {}, 'none', EMILY_DEAL.cost)[0]).toMatchObject({ offer: { id: 'last-spot' }, cost: EMILY_DEAL.cost })
  expect(roomsFor(last, [], {}, 'deposited', EMILY_DEAL.cost).map(({ offer }) => offer.id)).not.toContain('last-spot')
  // Nothing open is of another thickness or has a finish, and a piece that does not go in is not told that it does.
  expect(roomsFor({ ...last, mm: 18 }, [], {}, 'none', EMILY_DEAL.cost)).toEqual([])
  expect(roomsFor({ ...plan, material: 'acrylic', finish: 'acrylic-red' }, [], {}, 'none', EMILY_DEAL.cost)).toEqual([])
  expect(roomsFor({ ...plan, pieces: [{ w: 700, h: 700, count: 1 }] }, [], {}, 'none', EMILY_DEAL.cost)).toEqual([])
})
