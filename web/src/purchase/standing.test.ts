import { expect, test } from 'vitest'
import { GROUPS } from '../data/groups'
import type { GroupOrder, Step, Visit } from '../store'
import { EMILY_DEAL, EMILY_DEPOSIT } from './demo'
import type { Bought } from './history'
import { dealsOf, underWay } from './standing'

const line = (n: number, more: Partial<Bought> = {}): Bought => ({ n, material: 'mdf', amount: '1', state: 'open', ...more })
const seen = (step: Step, history: Bought[], groupOrders: GroupOrder[] = [], visit?: Visit) => dealsOf({ step, visit, history, groupOrders })
const on = (id: number): Visit => ({ nestra: 'N', demo: 'D', secret: 's', id, links: { deposited: 'ab'.repeat(32) } })

test('H2: each purchase is in the state it really is, and the step of the one under way says the rest', () => {
  const past = [line(4), line(3, { state: 'done' }), line(2, { state: 'back' }), line(1, { state: 'back', sheet: 'mdf-three' })]
  const states = (step: Step) => seen(step, past).map(({ standing }) => standing)
  expect(states('deposited')).toEqual(['pending', 'done', 'back', 'cancelled'])
  expect(states('reported')).toEqual(['claim', 'done', 'back', 'cancelled'])
  // It came undone and her money still waits, so it is cancelled and not refunded.
  expect(states('undone')).toEqual(['cancelled', 'done', 'back', 'cancelled'])
  expect(seen('deposited', past).map(({ now }) => !!now)).toEqual([true, false, false, false])
  expect(seen('none', past).some(({ now }) => now)).toBe(false)
})

test('H2: a problem in the demo is not told of a sheet, nor of a purchase with another number', () => {
  const history = [line(3, { sheet: 'mdf-three' }), line(2, { purchase: 8, demo: 'D' }), line(1, { purchase: 7, demo: 'D' })]
  expect(seen('reported', history, [], on(7)).map(({ standing }) => standing)).toEqual(['pending', 'pending', 'claim'])
  // The same number in another publish of the demo is another purchase, and then the one under way has its own line.
  const other = seen('deposited', [line(1, { purchase: 7, demo: 'OLD', state: 'done' })], [], on(7))
  expect(other.map(({ standing, now }) => [standing, !!now])).toEqual([['pending', true], ['done', false]])
  expect(other[0]!.bought).toMatchObject({ purchase: 7, hash: 'ab'.repeat(32) })
})

test('H5: with the history cleared, the purchase under way stays and a finished one does not', () => {
  expect(seen('deposited', [])).toMatchObject([{ standing: 'pending', amount: EMILY_DEPOSIT, now: true }])
  expect(seen('ready', [])).toMatchObject([{ amount: EMILY_DEAL.cost }])
  for (const step of ['none', 'picked', 'returned'] as const) {
    expect(underWay(step)).toBeUndefined()
    expect(seen(step, [])).toEqual([])
  }
})

test('H2: units reserved with a group are pending, the newest first, and an order of a group that is gone is left out', () => {
  const [a, b] = GROUPS
  const orders = [{ group: a!.id, units: 1, deposit: '5', at: 1 }, { group: b!.id, units: 2, deposit: '6', at: 2 }, { group: 'gone', units: 1, deposit: '7', at: 3 }]
  expect(seen('none', [], orders).map(({ material, standing, amount }) => [material, standing, amount])).toEqual([[b!.material, 'pending', 6n], [a!.material, 'pending', 5n]])
})
