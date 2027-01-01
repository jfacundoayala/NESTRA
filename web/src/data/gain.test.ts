import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { TEXTS } from '../i18n/texts'
import { EMILY, PIECES, snapshot } from '../purchase/demo'
import { money, show } from '../purchase/money'
import { ANNA_COST, ANNA_WORK, LESS_THAN_BARE, LESS_THAN_LOOSE, LESS_THAN_WHOLE, LESS_TOGETHER, LOOSE, SHARED, SHEET_CM, STEP, UNUSED, USED, WHOLE, WHOLE_BARE, WHOLE_WORKED } from './gain'

const said = (amount: bigint) => show(amount, '.')

test('the three prices of the example are the ones the demo charges', () => {
  // A whole sheet is the first price of 42 plus the 4% service and it is not cut.
  expect(WHOLE).toBe((money('42') * 104n) / 100n)
  expect([said(WHOLE), said(LOOSE), said(SHARED)]).toEqual(['43.68', '22.00', '14.68'])
  // Her spot: 16% of a sheet at 39, plus 7.88 of preparation and cutting, plus the 4% service.
  expect(SHARED).toBe(((money('39') * 16n) / 100n + money('7.88')) * 104n / 100n)
})

test('what she pays less is recomputed from those prices', () => {
  expect(said(LESS_THAN_WHOLE.amount)).toBe('29.00')
  expect(LESS_THAN_WHOLE.percent).toBe(66)
  expect(said(LESS_THAN_LOOSE.amount)).toBe('7.32')
  expect(LESS_THAN_LOOSE.percent).toBe(33)
  // The exact shares, so a rounding never hides a change of price.
  expect(1 - 14.6848 / 43.68).toBeCloseTo(0.6638, 4)
  expect(1 - 14.6848 / 22).toBeCloseTo(0.3325, 4)
  // Without our own service on the whole sheet, which a person alone at a shop does not pay.
  expect([said(WHOLE_BARE), said(LESS_THAN_BARE.amount), LESS_THAN_BARE.percent]).toEqual(['42.00', '27.32', 65])
  // The note says where each of the three prices comes from, in both languages.
  for (const text of TEXTS.problemNoteMore) for (const part of ['{loose}', '{whole}', '{bare}', '{lessBare}', '{percentBare}']) expect(text).toContain(part)
  expect(TEXTS.problemNoteMore[1]).toContain('is an example price we set and it does not come from a shop')
})

test('the largest piece costs more than the bare sheet only because of its preparation and cutting', () => {
  expect([said(ANNA_COST), said(ANNA_WORK), said(WHOLE_WORKED)]).toEqual(['44.93', '20.59', '64.27'])
  expect(ANNA_COST).toBeGreaterThan(WHOLE)
  expect(ANNA_COST - ANNA_WORK).toBeLessThan(WHOLE)
  expect(ANNA_COST).toBeLessThan(WHOLE_WORKED)
})

test('the group pays 19.80 less together, her saving plus the drop of the two whole-sheet orders', () => {
  const [open, full] = [snapshot(false), snapshot(true)]
  const drops = open.orders.map((order, i) => order.deal.cost - full.orders[i]!.deal.cost)
  expect([said(LESS_THAN_LOOSE.amount), ...drops.map(said)]).toEqual(['7.32', '6.24', '6.24'])
  expect(LESS_TOGETHER).toBe(LOOSE - SHARED + drops[0]! + drops[1]!)
  expect(said(LESS_TOGETHER)).toBe('19.80')
  expect(show(LESS_TOGETHER, ',')).toBe('19,80')
  // The sentence takes the amount from the prices and never types it.
  for (const text of TEXTS.lessTogether) {
    expect(text).toContain('{saved}')
    expect(text).not.toMatch(/\d/)
  }
})

test('her piece is about 15% of the sheet, so alone about 85% stays unused', () => {
  const { w, h } = PIECES[EMILY]!
  expect([w, h]).toEqual([460, 304])
  expect((w * h) / (1200 * 800)).toBeCloseTo(0.1457, 4)
  expect([USED, UNUSED]).toEqual([15, 85])
  expect(SHEET_CM).toBe('120 × 80 cm')
})

test('the step per sheet is the reason and not the saving of the person', () => {
  expect(STEP.map(said)).toEqual(['43.68', '40.56'])
})

test('the real case says what the field notes say', () => {
  for (const text of TEXTS.caseWoodText) expect(text).toMatch(/0[.,]90 × 2[.,]40 m/)
  for (const text of TEXTS.caseTripsText) expect(text).toMatch(/12 (cortes|cuts)/)
  // Six classmates asked, informally. Only three written answers were kept, and nothing is said for the other three. What it does not show is in the field notes, one link away.
  expect(TEXTS.caseMates[0]).toContain('seis compañeros de Diseño Industrial')
  expect(TEXTS.caseMates[1]).toContain('six Industrial Design classmates')
  expect(TEXTS.caseMates[0]).toContain('informal, por mensaje y en persona')
  expect(TEXTS.caseMates[1]).toContain('informally, by message and in person')
  expect(TEXTS.caseMates[0]).toContain('tres respuestas por escrito, sobre MDF, cartón gris y plástico corrugado')
  expect(TEXTS.caseMates[1]).toContain('three written answers, about MDF, gray cardboard and corrugated plastic')
  // The purchase that started it is told as a university project, with no other name.
  expect(TEXTS.caseText[0]).toContain('un proyecto universitario, una estación portátil de trabajo')
  expect(TEXTS.caseText[1]).toContain('a university project, a portable workstation')
  // No amount in pesos and no saving that nobody measured.
  for (const text of [TEXTS.caseText, TEXTS.caseWoodText, TEXTS.caseTripsText, TEXTS.caseLeftText, TEXTS.caseWith, TEXTS.caseMates].flat()) expect(text).not.toMatch(/\$|%|ARS|pesos/)
})

test('delivery is a possibility and the gains nobody measured are told as that', () => {
  expect(TEXTS.gainCarryText[0]).toMatch(/podría/)
  expect(TEXTS.gainCarryText[1]).toMatch(/could/)
  expect(TEXTS.gainsChecked[0]).toContain('lo que buscamos evitar')
  expect(TEXTS.gainsChecked[1]).toContain('what we want to avoid')
})

test('what is read without running the page says the same figures, and says them in English', () => {
  const page = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
  const [head, body] = page.split('</head>') as [string, string]
  // The card of a link and what a program reads each tell both comparisons. The price per board only fits in the page.
  for (const part of [head, body]) for (const amount of [...[SHARED, WHOLE, LOOSE].map(said), `${LESS_THAN_WHOLE.percent}% less`, `${LESS_THAN_LOOSE.percent}% less`]) expect(part).toContain(amount)
  for (const amount of STEP.map(said)) expect(body).toContain(amount)
  expect(page).toContain('<html lang="en">')
  // One line is in Spanish, for a person whose page did not load, and it says so.
  const spanish = page.split('\n').filter((line) => /[áéíóúñ¿¡]|\bplaca\b/i.test(line))
  expect(spanish.map((line) => line.trim())).toEqual(['<p lang="es">NESTRA no terminó de cargar. Volvé a cargar la página.</p>'])
})

