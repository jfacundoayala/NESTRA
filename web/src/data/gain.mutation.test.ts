import { expect, test } from 'vitest'
import { LESS_THAN_FIFTH, STEP, UNUSED, USED, WHOLE, WHOLE_FIFTH } from './gain'

test('as the fifth sheet of the group the whole sheet already costs less', () => {
  expect(WHOLE_FIFTH).toBe(STEP[1])
  expect(WHOLE_FIFTH < WHOLE).toBe(true)
  // 1 - 14.6848 / 40.56 = 0.638, so 64 % and not 63 %: the share is rounded to the nearest.
  expect(LESS_THAN_FIFTH).toEqual({ amount: 258_752_000n, percent: 64 })
})

test('her piece takes 15 % of the sheet of the example', () => {
  expect([USED, UNUSED]).toEqual([15, 85])
})
