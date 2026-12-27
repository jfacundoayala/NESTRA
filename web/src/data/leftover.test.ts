import { expect, test } from 'vitest'
import { largestFree, leftoverOf } from './leftover'

const sheet = { w: 1200, h: 800 }
test('the largest free rectangle leaves the width of the saw next to each piece', () => {
  expect(largestFree([], sheet)).toEqual(sheet)
  expect(largestFree([{ x: 0, y: 0, w: 590, h: 800, piece: 0 }], sheet)).toEqual({ w: 600, h: 800 })
  // An L shape: the tall side is larger than the one under the piece.
  expect(largestFree([{ x: 0, y: 0, w: 490, h: 390, piece: 0 }], sheet)).toEqual({ w: 700, h: 800 })
  expect(largestFree([{ x: 0, y: 0, w: 1200, h: 390, piece: 0 }], sheet)).toEqual({ w: 1200, h: 400 })
  // Between two pieces.
  expect(largestFree([{ x: 0, y: 0, w: 300, h: 800, piece: 0 }, { x: 900, y: 0, w: 300, h: 800, piece: 1 }], sheet)).toEqual({ w: 580, h: 800 })
})

test('a full sheet, a strip too thin to use and pieces that do not go in leave nothing to post', () => {
  expect(largestFree([{ x: 0, y: 0, w: 1200, h: 800, piece: 0 }], sheet)).toBeUndefined()
  expect(largestFree([{ x: 0, y: 0, w: 1200, h: 740, piece: 0 }], sheet)).toBeUndefined()
  expect(leftoverOf({ material: 'mdf', pieces: [{ w: 5000, h: 5000, count: 1 }], turn: true })).toBeUndefined()
  expect(leftoverOf({ material: 'mdf', pieces: [{ w: 590, h: 780, count: 1 }], turn: false })).toEqual({ w: 590, h: 800 })
})
