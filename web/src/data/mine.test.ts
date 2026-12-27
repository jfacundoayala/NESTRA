import { expect, test } from 'vitest'
import type { Making } from '../store'
import { cutOf, inOrder, materialOf, materialsIn, planOf, usedIn } from './mine'

const making = (id: string, state: Making['state'], at: number, materials: Making['materials'] = []): Making => ({ id, name: id, state, at, materials })

test('H6: what is being made goes first, then the ideas and then what is finished, the newest first in each', () => {
  const all = [making('done', 'done', 9), making('old idea', 'idea', 1), making('new idea', 'idea', 2), making('doing', 'doing', 0)]
  expect(inOrder(all).map(({ id }) => id)).toEqual(['doing', 'new idea', 'old idea', 'done'])
  expect(all[0]!.id).toBe('done') // the saved list keeps its order
})

test('H6: a material is counted once, and one that is not ours is left out', () => {
  expect(materialsIn(making('a', 'idea', 1, [{ material: 'mdf' }, { material: 'acrylic', w: 1, h: 1 }, { material: 'mdf', w: 9, h: 9 }, { material: 'gold' }]))).toEqual(['mdf', 'acrylic'])
})

test('H7: two projects that use the same piece share a line, and a material without a size gives way to one that has it', () => {
  const a = making('a', 'idea', 1, [{ material: 'mdf', w: 300, h: 200 }, { material: 'acrylic' }, { material: 'mdf', w: 300, h: 200, mm: 3 }])
  const b = making('b', 'done', 2, [{ material: 'mdf', w: 300, h: 200, mm: 3 }, { material: 'mdf' }, { material: 'gold', w: 1, h: 1 }])
  const lines = usedIn([a, b])
  expect(lines.map(({ material, w, h, mm, makings }) => [material, w, h, mm, makings.map(({ id }) => id).join()])).toEqual([['mdf', 300, 200, 3, 'a,b'], ['acrylic', undefined, undefined, 3, 'a']])
  expect(usedIn([a, b], [{ material: 'acrylic' }]).map(({ material }) => material)).toEqual(['mdf'])
})

test('H6: Cut opens with the plan of the project, or with the pieces of its first measured material', () => {
  expect(cutOf({ plan: 'mdf/690x760', materials: [] })).toBe('cut/mdf/690x760')
  const materials = [{ material: 'leather' }, { material: 'eucalyptus', w: 300, h: 160 }, { material: 'acrylic', w: 240, h: 80, count: 2 }, { material: 'eucalyptus', w: 50, h: 50, count: 3 }]
  expect(cutOf({ materials })).toBe('cut/eucalyptus/300x160,50x50x3')
  expect(cutOf({ plan: 'not a plan', materials })).toBe('cut/eucalyptus/300x160,50x50x3')
  // What Cut would refuse does not go in the link.
  for (const w of [0, 9000]) expect(cutOf({ materials: [{ material: 'mdf', w, h: 100 }] })).toBe('cut')
  expect(cutOf({ materials: [{ material: 'mdf' }] })).toBe('cut')
})

test('H7: a list saved in Cut says its material in either language, and gives its plan only when it is the whole plan', () => {
  expect(materialOf('Cut · Acrílico · 3 mm · 10 × 10 mm × 1')).toBe('acrylic')
  expect(materialOf('Simulated deposit · Acrylic · 3 mm × 2')).toBe('acrylic')
  expect(materialOf('something else')).toBeUndefined()
  expect(planOf('Cut · MDF · 3 mm · 690 × 760 mm × 1, 460 × 456 mm × 2')).toBe('mdf/690x760,460x456x2')
  for (const more of [' · Repuesto 100 × 100 mm', ' · en una placa de 1830 × 2600 mm']) expect(planOf(`Cut · MDF · 3 mm · 690 × 760 mm × 1${more}`)).toBeUndefined()
  expect(planOf('Simulated deposit · Acrylic · 3 mm × 2 · 84.00 USDC')).toBeUndefined()
})
