import { expect, test } from 'vitest'
import { FILE_MAX, hasRoom, PHOTO_ROOM, PHOTOS_MAX, within, wrongFile } from './photos'

/** A store with room for so many characters, as a browser has. */
const store = (room: number) => {
  const kept = new Map<string, string>()
  return {
    kept,
    setItem(key: string, value: string) {
      const used = [...kept].reduce((sum, [one, text]) => sum + (one === key ? 0 : text.length), 0)
      if (used + value.length > room) throw new DOMException('full', 'QuotaExceededError')
      kept.set(key, value)
    },
    removeItem: (key: string) => { kept.delete(key) },
  }
}

test('only JPG, PNG and WebP are taken, up to a size', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) expect(wrongFile({ type, size: 1000 }), type).toBeUndefined()
  for (const type of ['image/svg+xml', 'image/gif', 'text/html', '']) expect(wrongFile({ type, size: 1000 }), type).toBe('postBadType')
  expect(wrongFile({ type: 'image/png', size: FILE_MAX * 1e6 + 1 })).toBe('postTooBig')
  expect(wrongFile({ type: 'image/png', size: FILE_MAX * 1e6 })).toBeUndefined()
})

test('a photo keeps its shape and never grows', () => {
  expect(within(4000, 3000, 960)).toEqual({ w: 960, h: 720 })
  expect(within(3000, 4000, 960)).toEqual({ w: 720, h: 960 })
  expect(within(300, 200, 960)).toEqual({ w: 300, h: 200 })
  expect(within(5000, 2, 480)).toEqual({ w: 480, h: 1 })
})

test('without room it says so before anything is written, and what was kept stays', () => {
  const full = store(100_000)
  full.setItem('nestra-simulation', 'x'.repeat(50_000))
  expect(hasRoom(['y'.repeat(40_000)], full)).toBe(true)
  expect(hasRoom(['y'.repeat(60_000)], full)).toBe(false)
  expect([...full.kept]).toEqual([['nestra-simulation', 'x'.repeat(50_000)]])
  // The most somebody can add fits in what browsers give, with room to spare.
  expect(hasRoom(Array(PHOTOS_MAX).fill('y'.repeat(PHOTO_ROOM)), store(2_500_000))).toBe(true)
  // A private window keeps nothing at all, and there the post lasts as long as the page.
  expect(hasRoom(['y'], store(0))).toBe(true)
  expect(hasRoom(['y'], undefined)).toBe(true)
})
