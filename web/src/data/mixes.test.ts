import { expect, test } from 'vitest'
import { EFFORT, countOf, frameOf, makingOf, MIXES, mixed, projectsFor, savedAi, seenAt, single, usedOf } from './mixes'
import { fitIn, WRITTEN } from './ideas'
import { GAP } from '../layout/pack'
import { MATERIALS } from './offers'
import { EXAMPLE, fresh, readTable, type Asked, type OnTable } from './table'

const ALL: Asked = { question: '', noCuts: false }
const [WOOD, CLEAR, HIDE] = EXAMPLE as [OnTable, OnTable, OnTable]
const ids = (table: OnTable[], asked: Partial<Asked> = {}, limits = {}) => projectsFor(table, { ...ALL, ...asked }, limits).first.map(({ id }) => id)
const mix = (slug: string) => MIXES.find((one) => one.slug === slug)!

test('with several materials, what mixes them comes before what is made of one', () => {
  const found = ids(EXAMPLE)
  expect(found.slice(0, 4)).toEqual(['organizer-set', 'photo-stand-set', 'tray-set', 'luggage-tag-set'])
  expect(found.length).toBeGreaterThan(4)
  expect(new Set(found).size).toBe(found.length)
})

test('a mix is offered only with all of its materials', () => {
  expect(ids([WOOD, CLEAR]).filter((id) => id.endsWith('-set'))).toEqual(['photo-stand-set'])
  expect(ids([WOOD, HIDE]).filter((id) => id.endsWith('-set'))).toEqual(['tray-set'])
  for (const one of EXAMPLE) expect(ids([one]).some((id) => id.endsWith('-set')), one.material).toBe(false)
  expect(ids(EXAMPLE, { noCuts: true }).some((id) => id.endsWith('-set'))).toBe(false)
})

test('a mix is offered only when each part fits its piece and is as thick as it needs', () => {
  const made = (change: Partial<OnTable>) => mixed(mix('organizer-set'), [{ ...WOOD, ...change }, CLEAR, HIDE])
  expect(made({})).toBeDefined()
  for (const change of [{ w: 300, h: 160 }, { mm: 3 }, { mm: 60 }, { h: 0 }]) expect(made(change), JSON.stringify(change)).toBeUndefined()
  // A second piece of the same material serves when the first does not.
  expect(mixed(mix('organizer-set'), [{ ...WOOD, w: 100 }, WOOD, CLEAR, HIDE])!.parts[0]!.from).toEqual(WOOD)
})

test('the parts of a mix are inside their piece, apart from each other and from its edges', () => {
  for (const one of MIXES) for (const { from, placed } of mixed(one, EXAMPLE)!.parts) {
    placed.forEach((a, i) => {
      expect(a.x >= GAP && a.y >= GAP && a.x + a.w <= from.w - GAP && a.y + a.h <= from.h - GAP, one.slug).toBe(true)
      for (const b of placed.slice(i + 1)) expect(a.x + a.w + GAP <= b.x || b.x + b.w + GAP <= a.x || a.y + a.h + GAP <= b.y || b.y + b.h + GAP <= a.y, one.slug).toBe(true)
    })
  }
})

test("Lucía's organizer has the sizes of her drawing, and is drawn with them", () => {
  const organizer = mixed(mix('organizer-set'), EXAMPLE)!
  expect(organizer.parts.map(({ from, pieces: [piece] }) => [from.material, piece!.w, piece!.h, from.mm, piece!.count])).toEqual([['eucalyptus', 300, 160, 15, 1], ['acrylic', 240, 80, 3, 2], ['leather', 260, 65, 2, 1]])
  expect(countOf(organizer)).toBe(4)
  expect(organizer.blocks!.map(({ w, d, h }) => [w, d, h])).toEqual([[300, 160, 15], [240, 3, 80], [240, 3, 80], [260, 65, 2]])
  // A thicker board is drawn thicker.
  expect(mixed(mix('organizer-set'), [{ ...WOOD, mm: 18 }, CLEAR, HIDE])!.blocks![0]!.h).toBe(18)
})

test('every drawing has the pieces of its cutting plan, over its base and inside its frame', () => {
  for (const one of MIXES.filter(({ blocks }) => blocks)) {
    const { blocks, parts } = mixed(one, EXAMPLE)!
    const [base] = blocks!
    parts.forEach(({ from, pieces }, part) => {
      const mine = blocks!.filter((block) => block.part === part)
      expect(mine, one.slug).toHaveLength(pieces[0]!.count)
      for (const { w, d, h } of mine) expect([w, d, h].sort((a, b) => a - b), one.slug).toEqual([pieces[0]!.w, pieces[0]!.h, from.mm].sort((a, b) => a - b))
    })
    for (const { x, y, w, d } of blocks!) expect(x >= 0 && y >= 0 && x + w <= base!.w && y + d <= base!.d, one.slug).toBe(true)
    const frame = frameOf(blocks!)
    for (const { x, y, z, w, d, h, lift } of blocks!) for (const [i, j, k, up] of [[0, 0, h, lift], [w, d, 0, 0], [0, d, 0, 0], [w, 0, h, lift]] as const) {
      const [left, top] = seenAt(x + i, y + j, z + k)
      expect(left > frame.x && left < frame.x + frame.w && top - up > frame.y && top - up < frame.y + frame.h, one.slug).toBe(true)
    }
  }
})

test('every idea says how long it takes, and the limits are kept', () => {
  for (const { slug } of WRITTEN) expect(EFFORT[slug!], slug).toBeDefined()
  expect(Object.keys(EFFORT)).toHaveLength(WRITTEN.length)
  const under = projectsFor(EXAMPLE, ALL, { minutes: 45, easy: true })
  expect(under.first.length).toBeGreaterThan(0)
  for (const one of [...under.first, ...under.rest]) expect(one.minutes! <= 45 && one.easy, one.id).toBe(true)
  for (const tool of ['hand', 'shop', 'sew'] as const) for (const one of projectsFor(EXAMPLE, ALL, { tool }).first) expect(one.tool, one.id).toBe(tool)
})

test('what they ask for goes first, also among the mixes', () => {
  expect(ids(EXAMPLE, { question: 'algo para mi valija' })[0]).toBe('luggage-tag-set')
  expect(ids(EXAMPLE, { purpose: 'home' }).filter((id) => id.endsWith('-set'))).toEqual(['photo-stand-set', 'tray-set'])
})

test('I9: what is not safe with one of the materials is refused for all of them', () => {
  for (const question of ['un organizador cortado con láser', 'una silla', 'un chupete para el bebé']) {
    const { first, rest, note } = projectsFor(EXAMPLE, { ...ALL, question })
    expect(first, question).toEqual([])
    expect(note, question).toBeDefined()
    expect(rest.length, question).toBeGreaterThan(0)
  }
  const { note, about } = projectsFor([fresh('mdf'), fresh('pvc')], { ...ALL, question: 'carteles con láser' })
  expect([note!.why, about!.material]).toEqual(['laser', 'pvc'])
})

test('I9: no step of a mix sends to the laser or heats anything', () => {
  for (const { slug, steps } of MIXES) for (const step of steps.flat()) expect(step, slug).not.toMatch(/l[áa]ser|calor|calent|heat/i)
})

test('the ideas of the AI go before all the others, whatever the limits', () => {
  const ai = single(fitIn({ ai: true, title: ['Señal', 'Sign'], how: ['a', 'b'], versions: [[{ w: 100, h: 50, count: 1 }]] }, WOOD, false)!, WOOD)
  expect(ai.id).toBe('ai-sign')
  expect(ai.minutes).toBeUndefined() // nobody measured it
  expect(projectsFor(EXAMPLE, ALL, { minutes: 30 }, [ai]).first[0]).toBe(ai)
})

test('a saved idea keeps its pieces and opens again on the same table', () => {
  const organizer = mixed(mix('organizer-set'), EXAMPLE)!
  const making = makingOf(organizer, EXAMPLE, 0, 7)
  expect(making).toMatchObject({ name: 'Organizador de escritorio', state: 'idea', at: 7, picture: '/photos/idea-organizer.webp' })
  expect(making.materials).toEqual([
    { material: 'eucalyptus', w: 300, h: 160, mm: 15, count: 1 }, { material: 'acrylic', w: 240, h: 80, mm: 3, count: 2 }, { material: 'leather', w: 260, h: 65, mm: 2, count: 1 },
  ])
  const { table, idea } = readTable(making.idea!)!
  expect(projectsFor(table, ALL).first.find(({ id }) => id === idea)).toEqual(organizer)
  // One more material next to it does not make it another idea.
  expect(makingOf(organizer, [...EXAMPLE, fresh('mdf')], 0).id).toBe(making.id)
})

test('a saved idea of the AI opens again with its cuts, and only while they fit', () => {
  const ai = single(fitIn({ ai: true, title: ['Señal', 'Sign'], how: ['Lija.', 'Sand.'], versions: [[{ w: 100, h: 50, count: 2 }]] }, WOOD, false)!, WOOD)
  const making = makingOf(ai, [WOOD], 0)
  expect(making.picture).not.toContain('/ideas/') // it shows the material, because nobody has seen it finished
  const again = savedAi(making, readTable(making.idea!)!.table)!
  expect([again.id, again.idea.title[0], again.parts[0]!.pieces]).toEqual([ai.id, 'Señal', [{ w: 100, h: 50, count: 2 }]])
  expect(savedAi(making, [{ ...WOOD, w: 90, h: 60 }])).toBeUndefined()
  expect(savedAi(undefined, [WOOD])).toBeUndefined()
})

test('every material on its own has something to make, and says how much of the piece it takes', () => {
  for (const { id } of MATERIALS) {
    const { first } = projectsFor([fresh(id)], ALL)
    expect(first.length, id).toBeGreaterThan(0)
    for (const one of first) for (const part of one.parts) if (part.pieces.length) expect(usedOf(part) > 0 && usedOf(part) <= 100, one.id).toBe(true)
  }
})
