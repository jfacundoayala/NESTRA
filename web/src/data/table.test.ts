import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { dropTable, EXAMPLE, fresh, keepTable, keptTable, MOST, readTable, ready, savedIdeas, withExample, writeTable, type Kept } from './table'

const KEPT: Kept = { from: 'mdf-three', table: EXAMPLE, chosen: [0, 2], asked: { question: 'una caja', noCuts: false }, limits: { minutes: 60 }, words: 'una' }

/** The part of the browser that this file needs. */
let stored: Record<string, string>
beforeEach(() => {
  stored = {}
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => stored[key] ?? null,
    setItem: (key: string, value: string) => { stored[key] = value },
    removeItem: (key: string) => { delete stored[key] },
  })
})
afterEach(() => vi.unstubAllGlobals())

test('a table goes into a link and comes back the same, with its idea or without', () => {
  const link = writeTable(EXAMPLE, 'organizer-set')
  expect(link).toBe('eucalyptus-400x250x15,acrylic-320x210x3,leather-500x380x2/organizer-set')
  expect(readTable(link)).toEqual({ table: EXAMPLE, idea: 'organizer-set' })
  expect(readTable(writeTable(EXAMPLE))).toEqual({ table: EXAMPLE })
})

test('a link carries the sizes and never the post they came from', () => {
  expect(writeTable([{ ...fresh('mdf'), offer: 'own-1' }])).toBe('mdf-300x200x3')
})

test('a link that the page did not write is not a table', () => {
  const many = Array(MOST + 1).fill('mdf-300x200x3').join(',')
  for (const link of ['', 'mdf-three', 'own-1', 'gold-300x200x3', 'mdf-0x200x3', 'mdf-300x200', 'mdf-300x200x3.5', 'mdf--300x200x3', 'mdf-9999x200x3', 'mdf-300x200x101', 'mdf-300x200x3/<b>', 'mdf-300x200x3/idea/more', 'mdf-300x200x3,', many]) expect(readTable(link), link).toBeUndefined()
})

test('a piece without one of its sizes makes nothing', () => {
  expect(ready(fresh('mdf'))).toBe(true)
  for (const missing of [{ w: 0 }, { h: 0 }, { mm: 0 }]) expect(ready({ ...fresh('mdf'), ...missing })).toBe(false)
})

test('their own piece goes first and the example is not repeated', () => {
  expect(withExample(fresh('acrylic')).map(({ material }) => material)).toEqual(['acrylic', 'eucalyptus', 'leather'])
  expect(withExample(fresh('mdf'))).toHaveLength(4)
})

test('what was on the table is there when they come back, and goes away when the demo starts over', () => {
  expect(keptTable()).toBeUndefined()
  keepTable(KEPT)
  expect(keptTable()).toEqual(KEPT)
  dropTable()
  expect(keptTable()).toBeUndefined()
})

test('a table that cannot be read opens as if there were none', () => {
  for (const text of ['{', 'null', '{}', JSON.stringify({ ...KEPT, table: [] }), JSON.stringify({ ...KEPT, table: [{ material: 'gold', w: 1, h: 1, mm: 1 }] }), JSON.stringify({ ...KEPT, table: [{ ...EXAMPLE[0], w: 'wide' }] })]) {
    stored['nestra-table'] = text
    expect(keptTable(), text).toBeUndefined()
  }
  stored['nestra-table'] = JSON.stringify({ ...KEPT, chosen: [7] })
  expect(keptTable()?.chosen).toEqual([0])
  // A browser that keeps nothing.
  vi.stubGlobal('sessionStorage', undefined)
  expect(() => { keepTable(KEPT); dropTable() }).not.toThrow()
  expect(keptTable()).toBeUndefined()
})

test('only the makings that Inspire can open are saved ideas', () => {
  const making = { id: 'a', name: 'A', state: 'idea' as const, materials: [], at: 1 }
  expect(savedIdeas([making, { ...making, id: 'b', idea: 'mdf-300x200x3/box-mdf' }]).map(({ id }) => id)).toEqual(['b'])
})
