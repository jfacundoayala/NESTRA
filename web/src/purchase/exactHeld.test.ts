import { expect, test } from 'vitest'
import { claimableFrom, heldStore, type Held } from './exactHeld'

const BUYER = 'G' + 'A'.repeat(55)
const one: Held = { id: 7, buyer: BUYER, deadline: 1_800_000_000 }

/** A place to keep things, as the browser's. */
function shelf(start: Record<string, string> = {}) {
  const data = new Map(Object.entries(start))
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value) },
    removeItem: (key: string) => { data.delete(key) },
  }
}

test('a deposit that is kept is still there after a reload, with the order, the account and the deadline and nothing else', () => {
  const kept = shelf()
  const store = heldStore(kept)
  let told = 0
  store.subscribe(() => { told++ })
  store.keep({ ...one, secret: 'S'.repeat(56) } as Held)
  expect(told).toBe(1)
  expect([...kept.data.values()].join()).not.toContain('SSSS')
  const again = heldStore(kept)
  expect(again.get()).toEqual([one])
  expect(Object.keys(again.get()[0]!)).toEqual(['id', 'buyer', 'deadline'])
})

test('the contract gives it back from ten minutes after the group closes', () => {
  expect(claimableFrom(one) - one.deadline).toBe(600)
})

test('keeping the same order twice leaves one, and another order does not push it out', () => {
  const store = heldStore(shelf())
  store.keep(one)
  store.keep({ ...one, deadline: one.deadline + 5 })
  store.keep({ ...one, id: 8 })
  expect(store.get()).toEqual([{ ...one, deadline: one.deadline + 5 }, { ...one, id: 8 }])
})

test('forgetting takes only that order away, and the last one leaves nothing kept', () => {
  const kept = shelf()
  const store = heldStore(kept)
  store.keep(one)
  store.keep({ ...one, id: 8 })
  let told = 0
  store.subscribe(() => { told++ })
  store.forget(99)
  expect(told).toBe(0)
  store.forget(7)
  expect(store.get()).toEqual([{ ...one, id: 8 }])
  store.forget(8)
  expect(store.get()).toEqual([])
  expect(kept.data.size).toBe(0)
  expect(told).toBe(2)
})

test('what is not a deposit of an order is neither kept nor read', () => {
  const bad = [{ id: 0, buyer: BUYER, deadline: 5 }, { id: 1.5, buyer: BUYER, deadline: 5 }, { id: 3, buyer: 'S' + 'A'.repeat(55), deadline: 5 },
    { id: 3, buyer: BUYER }, { id: 3, buyer: BUYER, deadline: '5' }, null, 'x']
  const store = heldStore(shelf())
  for (const item of bad) store.keep(item as Held)
  expect(store.get()).toEqual([])
  expect(heldStore(shelf({ 'nestra.exact.held': JSON.stringify([...bad, one]) })).get()).toEqual([one])
  expect(heldStore(shelf({ 'nestra.exact.held': '{broken' })).get()).toEqual([])
  expect(heldStore(shelf({ 'nestra.exact.held': '{"id":7}' })).get()).toEqual([])
})

test('without a place to keep it, or with one that refuses, it lasts as long as the tab', () => {
  const store = heldStore()
  store.keep(one)
  expect(store.get()).toEqual([one])
  const full = heldStore({ getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('full') }, removeItem: () => { throw new Error('denied') } })
  full.keep(one)
  expect(full.get()).toEqual([one])
  full.forget(7)
  expect(full.get()).toEqual([])
})

test('only the last few are kept', () => {
  const store = heldStore(shelf())
  for (let id = 1; id <= 12; id++) store.keep({ ...one, id })
  expect(store.get().map((item) => item.id)).toEqual([5, 6, 7, 8, 9, 10, 11, 12])
})
