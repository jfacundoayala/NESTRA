import { expect, test } from 'vitest'
import { coverage, pack, SHEET } from '../layout/pack'
import { MATERIALS } from './offers'
import { formatOf, formatsOf, FORMATS, LONGEST, OTHER, sheetRight, sheetWrong, thicknessesOf, thicknessOf, usualOf } from './sheets'

test('the first sheet is the one of the demo and every sheet can be planned on', () => {
  expect(FORMATS[0]!.size).toEqual(SHEET)
  expect(FORMATS[0]!.shop).toBeUndefined()
  for (const { size, shop, id, sold } of FORMATS) {
    expect(sheetRight(size)).toBe(true)
    for (const [material, mm] of Object.entries(sold ?? { mdf: 3 })) expect(formatOf(size, material, mm)).toBe(id)
    if (id !== 'demo') expect(shop).toBeTruthy()
  }
  expect(formatOf({ w: 2000, h: 1000 }, 'aluminium')).toBe(OTHER)
})

test('a sheet has sides of 100 to 5000 mm, in whole numbers', () => {
  for (const bad of [{ w: 99, h: 800 }, { w: 800, h: 5001 }, { w: 0, h: 0 }, { w: 800.5, h: 800 }, { w: NaN, h: 800 }])
    expect(sheetRight(bad)).toBe(false)
  for (const bad of [{ w: 99, h: 800 }, { w: 800, h: 5001 }]) expect(sheetWrong(bad)).toBe('sheetBad')
  expect(sheetRight({ w: 100, h: 600 })).toBe(true)
  expect(sheetRight({ w: 5000, h: 5000 })).toBe(true)
})

test('a sheet too long for its width is refused, because its plan could not be read', () => {
  expect(LONGEST).toBe(6)
  for (const long of [{ w: 100, h: 5000 }, { w: 5000, h: 100 }, { w: 500, h: 3001 }]) expect(sheetWrong(long)).toBe('sheetLong')
  for (const fine of [{ w: 500, h: 3000 }, { w: 3000, h: 500 }]) expect(sheetWrong(fine)).toBeUndefined()
})

test('a format names only materials of the list, each with the thickness it is published in', () => {
  for (const { sold } of FORMATS) for (const material of Object.keys(sold ?? {})) expect(MATERIALS.map((m) => m.id)).toContain(material)
  // docs/business-model.md. The MDF of our list is 3 mm, so the two published ones are other thicknesses of it.
  expect(FORMATS.filter((f) => f.sold).map((f) => [f.id, f.sold])).toEqual([
    ['mdf-5', { mdf: 5.5 }], ['board-18', { mdf: 18, melamine: 18 }], ['acrylic', { acrylic: 3 }], ['aluminium', { aluminium: 1 }], ['pvc', { pvc: 3 }],
  ])
})

test('no thickness and no size is offered that nobody published: the list and the formats are all there is', () => {
  expect(thicknessesOf('mdf')).toEqual([3, 5.5, 18])
  for (const { id, mm } of MATERIALS.filter(({ id }) => id !== 'mdf')) expect(thicknessesOf(id), id).toEqual([mm])
  expect(thicknessesOf('gold')).toEqual([])
  expect(usualOf('gold')).toBeUndefined()
  const ids = (material: string, mm?: number) => formatsOf(material, mm).map(({ id }) => id)
  // The example sheet is of the usual thickness. The other two each have the sheet that is published in them.
  expect([ids('mdf', 3), ids('mdf', 5.5), ids('mdf', 18)]).toEqual([['demo'], ['mdf-5'], ['board-18']])
  expect([ids('eucalyptus', 15), ids('melamine', 18), ids('acrylic', 3), ids('pvc', 3)]).toEqual([['demo'], ['demo', 'board-18'], ['demo', 'acrylic'], ['demo', 'pvc']])
  // Every thickness has at least one sheet to start on.
  for (const { id } of MATERIALS) for (const mm of thicknessesOf(id)) expect(formatsOf(id, mm).length, `${id} ${mm}`).toBeGreaterThan(0)
})

test('the size of a sheet says its thickness when somebody publishes it for that material', () => {
  expect([thicknessOf('mdf'), thicknessOf('mdf', { w: 1830, h: 2600 }), thicknessOf('mdf', { w: 1830, h: 2750 }), thicknessOf('mdf', { w: 1000, h: 2000 })]).toEqual([3, 5.5, 18, 3])
  expect(thicknessOf('eucalyptus', { w: 1830, h: 2600 })).toBe(15)
})

test('acrylic and PVC measure the same, and the material says which shop publishes it', () => {
  const both = { w: 1220, h: 2440 }
  expect(FORMATS.filter(({ size }) => size.w === both.w && size.h === both.h).map(({ id }) => id)).toEqual(['acrylic', 'pvc'])
  // For MDF nobody publishes that size, so it is another one and not the one of a shop.
  expect([formatOf(both, 'pvc'), formatOf(both, 'acrylic'), formatOf(both, 'mdf')]).toEqual(['pvc', 'acrylic', OTHER])
  expect(formatsOf('pvc', 3).at(-1)?.shop).toBe('Polgraf')
  expect([formatOf({ w: 1000, h: 2000 }, 'aluminium'), formatsOf('aluminium', 1).at(-1)?.shop]).toEqual(['aluminium', 'Alumina Argentina'])
})

// The four pieces of scripts/prices.py for MDF 5.5 mm: (1830 - 30) / 2 by (2600 - 30) / 2.
test('four quarters fill a published sheet and not the one of the demo', () => {
  const [quarters, sheet] = [[{ w: 900, h: 1285, count: 4 }], { w: 1830, h: 2600 }]
  const placed = pack(quarters, false, sheet)!
  expect(placed).toHaveLength(4)
  expect(coverage(placed, sheet).toFixed(2)).toBe('97.23')
  expect(pack(quarters, true)).toBeNull()
})
