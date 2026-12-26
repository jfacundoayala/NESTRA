import { expect, test } from 'vitest'
import { money, show, withFee } from '../purchase/money'
import { GROUPS } from './groups'
import { arrange, gathered, groupPrice, lessInGroup, quote } from './market'
import { allOffers } from './offers'

const groups = allOffers([]).filter(({ kind }) => kind === 'group')
const sheets = allOffers([]).filter(({ kind }) => kind === 'row' || kind === 'spot')
const group = (id: string) => GROUPS.find((one) => one.id === id)!
const ids = (words: string, sort: Parameters<typeof arrange>[1]['sort'] = 'featured', mine?: Record<string, number>) => arrange(groups, { words, sort, mine }).map(({ id }) => id)

test('B1: the parts of an order add up, and the saving counts the service fee', () => {
  const { without, goods, service, total, saved } = quote(group('design-fair'), 1)
  expect([without, goods, service, total, saved]).toEqual(['54', '48.6', '1.944', '50.544', '3.456'].map(money))
  for (const one of GROUPS) for (const units of [1, 2, 3, 4, 5]) {
    const told = quote(one, units)
    expect(told.goods + told.service).toBe(told.total)
    expect(told.total + told.saved).toBe(told.without)
    expect(told.total).toBe(withFee(one.tiers[0]!.price) * BigInt(units))
    // The same with the two decimals that are seen on the screen.
    const cents = (amount: bigint) => Math.round(Number(show(amount, '.')) * 100)
    expect(cents(told.goods) + cents(told.service)).toBe(cents(told.total))
    expect(cents(told.total) + cents(told.saved)).toBe(cents(told.without))
  }
})

test('B1: the drop said for all the groups is the one of each group', () => {
  for (const one of GROUPS) expect(lessInGroup(one).toFixed(1), one.id).toBe('6.4')
})

test('what I asked for counts for the goal, and a goal that was passed misses nobody', () => {
  expect(gathered(group('theater-set'))).toEqual({ total: 8, missing: 2 })
  expect(gathered(group('theater-set'), 2)).toEqual({ total: 10, missing: 0 })
  expect(gathered(group('theater-set'), 5)).toEqual({ total: 13, missing: 0 })
})

test('a search finds the material, what it is for or the shop, in both languages and without accents', () => {
  expect(ids('')).toHaveLength(16)
  expect(ids('acrilico')).toEqual(['design-fair'])
  expect(ids('ACRÍLICO ')).toEqual(['design-fair'])
  expect(ids('trophies')).toEqual(['trophies'])
  expect(ids('teatro mdf')).toEqual(['theater-set'])
  expect(ids('granito')).toEqual([])
  expect(arrange(sheets, { words: 'la veta', sort: 'featured' }).map(({ id }) => id)).toEqual(['marble-four', 'marble-two', 'granite-three'])
})

test('each order puts first what it says', () => {
  expect(ids('').slice(0, 3)).toEqual(['design-fair', 'trophies', 'theater-set'])
  const missing = arrange(groups, { words: '', sort: 'closest' }).map((one) => gathered(one.group!).missing)
  expect(missing).toEqual([...missing].sort((a, b) => a - b))
  expect(ids('', 'closest', { trophies: 4 })[0]).toBe('trophies')
  const prices = arrange(groups, { words: '', sort: 'price' }).map((one) => Number(groupPrice(one.group!)))
  expect(prices).toEqual([...prices].sort((a, b) => a - b))
  expect(ids('', 'price')[0]).toBe('city-block')
  // Looking for something does not touch the list it came from.
  expect(groups.map(({ id }) => id)).toEqual(GROUPS.map(({ id }) => id))
})
