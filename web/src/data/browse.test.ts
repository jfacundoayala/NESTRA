import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { EMILY_DEAL } from '../purchase/demo'
import { money } from '../purchase/money'
import type { Post } from '../store'
import { bigEnough, CATEGORIES, closePhotoOf, inCategory, inOrder, photoOf, priceOf, shows, TRAITS } from './browse'
import { choices } from './budget'
import { ALL, dropKept, keepLook, keptLook } from './kept'
import { allOffers, MATERIALS, type Offer } from './offers'

const post = (id: string, more: Partial<Post> = {}): Post => ({ id, material: 'denim', w: 400, h: 200, sale: true, price: '1.00', place: 'Resistencia', ...more })
const all = allOffers([])
const offer = (id: string, from = all): Offer => from.find((one) => one.id === id)!
const ids = (offers: Offer[]) => offers.map(({ id }) => id)

test('every material is in one category and only in one, and may be found by how it looks', () => {
  for (const { id } of MATERIALS) {
    expect(CATEGORIES.filter(({ of }) => of.includes(id)), id).toHaveLength(1)
    expect(TRAITS.filter(({ of }) => of.includes(id)), id).toHaveLength(1)
  }
  expect(CATEGORIES.flatMap(({ of }) => of)).toHaveLength(MATERIALS.length)
  for (const { photo } of CATEGORIES) expect(existsSync(`public${photo}`), photo).toBe(true)
  expect(inCategory(undefined, 'glass')).toBe(true)
  expect(inCategory('glass', 'glass')).toBe(true)
  expect(inCategory('wood', 'glass')).toBe(false)
  // What is given away is not a category: it is a leftover piece like the others.
  expect(CATEGORIES.map(({ name }) => name[0])).toEqual(['Maderas', 'Cuero', 'Acrílico', 'Tableros', 'Textiles', 'Metales', 'Vidrio', 'Piedra'])
})

test('a leftover piece and an open order are never in the same tab', () => {
  const [offcuts, open] = [all.filter((one) => shows('offcut', one, [])), all.filter((one) => shows('open', one, []))]
  expect(new Set(offcuts.map(({ kind }) => kind))).toEqual(new Set(['offcut']))
  expect(new Set(open.map(({ kind }) => kind))).toEqual(new Set(['spot', 'row', 'group']))
  expect(offcuts.length + open.length).toBe(all.length)
  expect(ids(all.filter((one) => shows('favourites', one, ['glass', 'marble-four'])))).toEqual(['glass', 'marble-four'])
})

test('a piece that is big enough lying the other way counts only when it may be turned', () => {
  const piece = offer('eucalyptus') // 300 × 200
  expect(bigEnough(piece, { w: 300, h: 200 }, false)).toBe(true)
  expect(bigEnough(piece, { w: 200, h: 300 }, false)).toBe(false)
  expect(bigEnough(piece, { w: 200, h: 300 }, true)).toBe(true)
  expect(bigEnough(piece, { w: 301, h: 0 }, true)).toBe(false)
  expect(bigEnough(piece, { w: 0, h: 0 }, false)).toBe(true)
})

test('Explore starts with the last post, then follows the order Compare uses, and loses nothing', () => {
  const posts = [post('own-1'), post('own-2')]
  const featured = inOrder(allOffers(posts), 'featured')
  expect(ids(featured).slice(0, 3)).toEqual(['own-2', 'own-1', 'eucalyptus-sale'])
  expect([...ids(featured)].sort()).toEqual([...ids(allOffers(posts))].sort())
  const compared = ids(choices([], {}, 'none').map((one) => one.offer))
  expect(ids(inOrder(all, 'featured')).filter((id) => compared.includes(id))).toEqual(compared)
})

test('by price and by area, with the price each card shows', () => {
  const prices = inOrder(all, 'price').map((one) => priceOf(one))
  expect(prices).toEqual([...prices].sort((a, b) => Number(a - b)))
  const areas = inOrder(all, 'area').map(({ size }) => size.w * size.h)
  expect(areas).toEqual([...areas].sort((a, b) => b - a))
  expect(priceOf(offer('eucalyptus-sale'))).toBe(money('10.4'))
  expect(priceOf(offer('eucalyptus'))).toBe(money('2'))
  expect(priceOf(offer('last-spot'))).toBe(EMILY_DEAL.cost)
})

test('a post shows its own photos, or the sample of its material, and never the photo of another piece', () => {
  const photo = 'data:image/webp;base64,AAAA'
  const mine = allOffers([post('own-1'), post('own-2', { photos: [photo, '/photos/offcut-floral.webp'] }), post('own-3', { photos: ['https://example.com/x.png', 7] as string[] })])
  expect(photoOf(offer('own-1', mine))).toBe('/materials/denim.webp')
  expect(photoOf(offer('own-2', mine))).toBe(photo)
  // Nothing from outside is ever loaded, whatever was saved.
  expect(photoOf(offer('own-3', mine))).toBe('/materials/denim.webp')
  for (const one of all) for (const src of [photoOf(one), closePhotoOf(one)]) expect(existsSync(`public${src}`), `${one.id} ${src}`).toBe(true)
})

test('what somebody was looking at is kept until the demo starts over', () => {
  keepLook({ ...ALL, query: 'denim', show: 'offcut' })
  expect(keptLook()).toMatchObject({ query: 'denim', show: 'offcut' })
  dropKept()
  expect(keptLook()).toEqual(ALL)
})
