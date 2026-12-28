import { expect, test } from 'vitest'
import { TEXTS } from '../i18n/texts'
import { FAILS_AT, RUN, simulateJudge, type JudgeTold } from './judge'
import { show } from './money'

const told: JudgeTold[] = []
await simulateJudge((one) => told.push(one))

test('the simulation tells every line, with the sums of the demo and no transaction', () => {
  expect(told).toHaveLength(RUN.length)
  expect(told.map(({ money }) => Object.values(money ?? {}).map((value) => show(value, '.')))).toEqual([['20.00'], ['20.00'], ['43.68', '40.56'], ['40.56'], ['5.32', '14.68'], [], ['13.56'], ['20.00'], [], ['20.00']])
  expect(told.filter(({ hash }) => hash)).toEqual([])
})

test('each line has exactly the amounts its text names, in both languages', () => {
  RUN.forEach(({ text }, i) => {
    for (const one of TEXTS[text]) expect([...one.matchAll(/\{(\w+)\}/g)].map(([, name]) => name).sort(), one).toEqual(Object.keys(told[i]!.money ?? {}).sort())
  })
})

test('while a line has not arrived the page has a step to name, and the purchase that fails starts where its title goes', () => {
  for (const { doing } of RUN) for (const text of TEXTS[doing]) expect(text.endsWith('…'), text).toBe(true)
  expect(RUN[FAILS_AT]!.text).toBe('judgeFailIn')
  // In bold, only money that went back to Emily.
  expect(RUN.filter(({ back }) => back).map(({ text }) => text)).toEqual(['judgeBack', 'judgeFailBack'])
})

test('before the tap the page says that it runs by itself and that the others are simulated', () => {
  expect([TEXTS.judgeTitle[0], TEXTS.judgeHow[0]].join(' ')).toMatch(/automática.+simula al comercio, al taller y a los demás compradores/)
  expect([TEXTS.judgeTitle[1], TEXTS.judgeHow[1]].join(' ')).toMatch(/automatic.+simulates the shop, the workshop and the other buyers/)
})
