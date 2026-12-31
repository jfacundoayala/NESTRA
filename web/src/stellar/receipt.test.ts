import { expect, test, vi } from 'vitest'
import type { Campaign } from './contract'

// The comparison needs no network: nothing here asks Stellar anything.
vi.mock('./client', () => ({ net: { network: 'testnet', nestra: 'nestra' }, records: async () => [], symbol: String, u32: Number }))
const { paid, paidInFull, verifyReceipt } = await import('./receipt')

type Order = Pick<Campaign, 'tiers' | 'orders' | 'shared'>
/** Order 1673 as Stellar Testnet holds it: two businesses with two units each and three people on the fifth one. */
const complete = (): Order => ({
  tiers: [{ min_qty: 5, unit_price: 390_000_000n }],
  orders: ['GSIGN', 'GMAKER'].map((buyer) => ({ buyer, qty: 2, max_price: 405_600_000n, returned: 0n, state: 2 })),
  shared: [{
    seats: [[60, 198_000_000n, 449_280_000n], [24, 113_200_000n, 215_072_000n], [16, 78_800_000n, 146_848_000n]]
      .map(([weight, work, limit], i) => ({ plan: { weight: Number(weight), work: BigInt(work!) }, buyer: `GSEAT${i}`, limit: BigInt(limit!), returned: 0n, state: 2 })),
  }],
})
/** The same order with one thing changed. */
const changed = (change: (order: Order) => void) => { const order = complete(); change(order); return order }

test('an order with its five positions paid and nothing returned is a receipt', () => {
  expect(paidInFull(complete())).toBe(true)
})

test('a position that is not paid, got money back or has nobody in it is not a receipt', () => {
  expect(paidInFull(changed(({ shared }) => { shared[0]!.seats[2]!.state = 0 }))).toBe(false)
  expect(paidInFull(changed(({ orders }) => { orders[1]!.state = 1 }))).toBe(false)
  expect(paidInFull(changed(({ shared }) => { shared[0]!.seats[2]!.returned = 146_848_000n }))).toBe(false)
  expect(paidInFull(changed(({ orders }) => { orders[0]!.returned = 1n }))).toBe(false)
  expect(paidInFull(changed(({ shared }) => { shared[0]!.seats[0]!.buyer = null }))).toBe(false)
  expect(paidInFull(changed(({ shared }) => { delete shared[0]!.seats[1]!.buyer }))).toBe(false)
})

test('another price step is not the example group', () => {
  expect(paidInFull(changed(({ tiers }) => { tiers[0]!.unit_price = 420_000_000n }))).toBe(false)
  expect(paidInFull(changed(({ tiers }) => { tiers[0]!.min_qty = 3 }))).toBe(false)
  expect(paidInFull(changed(({ tiers }) => { tiers.unshift({ min_qty: 3, unit_price: 420_000_000n }) }))).toBe(false)
  expect(paidInFull(changed((order) => { order.tiers = [] }))).toBe(false)
})

test('other quantities, deposits or cutting costs are not the example group', () => {
  expect(paidInFull(changed(({ orders }) => { orders[0]!.qty = 1 }))).toBe(false)
  expect(paidInFull(changed(({ orders }) => { orders[0]!.max_price = 436_800_000n }))).toBe(false)
  expect(paidInFull(changed(({ orders }) => { orders.pop() }))).toBe(false)
  expect(paidInFull(changed(({ shared }) => { shared[0]!.seats[2]!.limit = 200_000_000n }))).toBe(false)
  expect(paidInFull(changed(({ shared }) => { shared[0]!.seats[2]!.plan.weight = 17 }))).toBe(false)
  expect(paidInFull(changed(({ shared }) => { shared[0]!.seats[2]!.plan.work = 78_800_001n }))).toBe(false)
  expect(paidInFull(changed(({ shared }) => { shared[0]!.seats.pop() }))).toBe(false)
  expect(paidInFull(changed((order) => { order.shared = [] }))).toBe(false)
  expect(paidInFull(changed((order) => { order.shared.push({ seats: [] }) }))).toBe(false)
})

test('paid means a holder, the paid state and nothing returned', () => {
  expect(paid({ buyer: 'G', state: 2, returned: 0n })).toBe(true)
  expect(paid({ buyer: 'G', state: 3, returned: 0n })).toBe(false)
  expect(paid({ buyer: '', state: 2, returned: 0n })).toBe(false)
})

test('a number that is not an order, or an order Stellar does not hold, is not a receipt', async () => {
  for (const id of [0, 1.5, -1, 0x1_0000_0000, 1673]) expect(await verifyReceipt(id)).toBe(false)
})
