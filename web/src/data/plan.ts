import { SHEET, type Piece, type Placed, type Size } from '../layout/pack'
import { FINISHES, type Finish } from './looks'
import { MATERIALS } from './offers'
import { sameSheet, sheetRight, thicknessesOf, thicknessOf } from './sheets'

/**
 * A cut plan inside a link: mdf/690x760,150x100x4/turn/1830x2600/spare150x100. Nothing of the person goes in it.
 * The sheet is written only when it is not the one of the demo, and the spare piece only when there is one,
 * so the links from before stay the same. A finish goes in the place of its material (acrylic-red/690x760), and the
 * thickness is written only when the material and the sheet do not already say it (mdf/690x760/2000x1000/mm5.5).
 */
export interface Plan {
  material: string; pieces: Piece[]; turn: boolean; sheet?: Size
  /** One more piece, in case a cut goes wrong. */
  spare?: Size
  finish?: Finish
  /** In millimetres, only when it is not the usual one for that sheet. */
  mm?: number
}

export const LETTERS = 'ABCDEFGH'
/** The label of the spare piece on a plan. */
export const SPARE = 'R'

/** Everything to cut: the pieces and, after them, the spare one. */
export const allPieces = ({ pieces, spare }: Pick<Plan, 'pieces' | 'spare'>): Piece[] => (spare ? [...pieces, { ...spare, count: 1 }] : pieces)

/** Each piece on the sheet by its letter. Copies of one piece are numbered. */
export const labelsOf = (placed: Placed[], { pieces, spare }: Pick<Plan, 'pieces' | 'spare'>) => placed.map(({ piece }, index) => {
  const letter = spare && piece === pieces.length ? SPARE : LETTERS[piece]!
  const same = (list: Placed[]) => list.filter((one) => one.piece === piece).length
  return same(placed) > 1 ? `${letter}${same(placed.slice(0, index)) + 1}` : letter
})

export const writePlan = ({ material, pieces, turn, sheet = SHEET, spare, finish, mm }: Plan) =>
  [
    finish ?? material, pieces.map(({ w, h, count }) => `${w}x${h}${count > 1 ? `x${count}` : ''}`).join(','),
    ...(turn ? ['turn'] : []), ...(sameSheet(sheet, SHEET) ? [] : [`${sheet.w}x${sheet.h}`]),
    ...(mm === undefined || mm === thicknessOf(material, sheet) ? [] : [`mm${mm}`]), ...(spare ? [`spare${spare.w}x${spare.h}`] : []),
  ].join('/')

const side = (n: number) => n >= 1 && n <= 5000

/** Anybody can write a link, so only what the page itself could have written is taken. */
export function readPlan(text: string): Plan | undefined {
  const [look, list = '', ...rest] = text.split('/')
  const finished = FINISHES.find(({ id }) => id === look)
  const material = finished?.material ?? look
  const pieces = list.split(',').map((one) => {
    const [, w, h, count = '1'] = /^(\d{1,4})x(\d{1,4})(?:x(\d{1,2}))?$/.exec(one) ?? []
    return { w: Number(w), h: Number(h), count: Number(count) }
  })
  const right = ({ w, h, count }: Piece) => side(w) && side(h) && count >= 1 && count <= 10
  if (!material || !MATERIALS.some(({ id }) => id === material) || pieces.length > LETTERS.length || !pieces.every(right)) return
  // The spare piece is the last thing in the link, and nowhere else.
  const [, spareW, spareH] = /^spare(\d{1,4})x(\d{1,4})$/.exec(rest.at(-1) ?? '') ?? []
  const spare = spareW ? { w: Number(spareW), h: Number(spareH) } : undefined
  if (spare) rest.pop()
  if (rest.some((part) => part.startsWith('spare')) || (spare && !(side(spare.w) && side(spare.h)))) return
  const turn = rest[0] === 'turn'
  if (turn) rest.shift()
  // The sheet comes after the turn, when there is one, and the thickness after the sheet.
  const [, w, h] = /^(\d{1,4})x(\d{1,4})$/.exec(rest[0] ?? '') ?? []
  const sheet = w ? { w: Number(w), h: Number(h) } : undefined
  if (sheet && !sheetRight(sheet)) return
  const [, thick] = /^mm(\d{1,2}(?:\.\d)?)$/.exec(rest[sheet ? 1 : 0] ?? '') ?? []
  const mm = Number(thick)
  if (thick && (!thicknessesOf(material).includes(mm) || mm === thicknessOf(material, sheet))) return
  return { material, pieces, turn, ...(sheet && { sheet }), ...(spare && { spare }), ...(finished && { finish: finished.id }), ...(thick && { mm }) }
}

/** The plan somebody takes from Cut to look for a sheet where it fits. It lasts while the tab is open. */
export const CARRIED = 'nestra-plan'

export function carry(plan: Plan) {
  try { sessionStorage.setItem(CARRIED, writePlan(plan)) } catch { /* then Explore opens without the pieces */ }
}

export function carried(): Plan | undefined {
  try { return readPlan(sessionStorage.getItem(CARRIED) ?? '') } catch { return undefined }
}

export function dropCarried() {
  try { sessionStorage.removeItem(CARRIED) } catch { /* nothing was kept */ }
}

/** What somebody was doing in Cut: their plan, which pieces are theirs and what their workshop charges. */
export interface Draft {
  plan: string; price: string; fixed: string
  /** The pieces they marked as theirs. Nothing until they mark or unmark one. */
  picked?: string[]
  /** What a whole sheet costs, once they typed it. */
  whole?: string
  /** Who of the example people is on the sheet in Costs, as '10' for the first one only. */
  people?: string
  unit?: 'cm'
}
/** It lasts while the tab is open, so going to another section and back loses nothing. */
export const DRAFT = 'nestra-cut'

/** While a size is half typed there is no plan to read, and the last one that could be read stays. */
export function keepDraft(draft: Draft) {
  if (!readPlan(draft.plan)) return
  try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)) } catch { /* then Cut opens with the example */ }
}

/** Read like a link: only what the page itself could have written is taken. */
export function keptDraft(): (Plan & Omit<Draft, 'plan'>) | undefined {
  try {
    const { plan, picked, price, fixed, whole, people, unit } = JSON.parse(sessionStorage.getItem(DRAFT) ?? 'null') as Record<string, unknown>
    const read = typeof plan === 'string' ? readPlan(plan) : undefined
    const short = (text: unknown): text is string => typeof text === 'string' && text.length <= 12
    if (!read || !short(price) || !short(fixed)) return
    if (picked !== undefined && (!Array.isArray(picked) || picked.length > 90 || !picked.every(short))) return
    return { ...read, price, fixed, ...(picked && { picked }), ...(short(whole) && { whole }), ...(typeof people === 'string' && /^[01]{2}$/.test(people) && { people }), ...(unit === 'cm' && { unit }) }
  } catch { return undefined }
}

export function dropDraft() {
  try { sessionStorage.removeItem(DRAFT) } catch { /* nothing was kept */ }
}
