import { expect, test } from 'vitest'
import { money, showExact } from './money'

test('an exact amount keeps every decimal that counts and drops the zeros after them', () => {
  expect(showExact(money('14.6848'), '.')).toBe('14.6848')
  expect(showExact(money('14.6848'), ',')).toBe('14,6848')
  expect(showExact(money('243.36'), '.')).toBe('243.36')
  expect(showExact(money('20'), ',')).toBe('20')
  expect(showExact(1n, '.')).toBe('0.0000001')
  expect(showExact(0n, '.')).toBe('0')
})
