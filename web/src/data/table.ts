import type { Size } from '../layout/pack'
import type { Making } from '../store'
import type { Purpose } from './ideas'
import { isMaterial, MATERIALS } from './offers'

/** One piece of material on the table of Inspire, in whole millimetres. `offer` is the post it was taken from. */
export interface OnTable extends Size { material: string; mm: number; offer?: string }

/** The three pieces the table starts with, as an example. */
export const EXAMPLE: OnTable[] = [
  { material: 'eucalyptus', w: 400, h: 250, mm: 15 },
  { material: 'acrylic', w: 320, h: 210, mm: 3 },
  { material: 'leather', w: 500, h: 380, mm: 2 },
]
/** More than these and nobody would read the list. */
export const MOST = 8
export const mmOf = (material: string) => MATERIALS.find(({ id }) => id === material)?.mm ?? 3
/** While a size is half typed the piece stays on the table, and no idea is made with it. */
export const ready = ({ w, h, mm }: OnTable) => w > 0 && h > 0 && mm > 0
/** What a new piece measures until they write its size. */
export const fresh = (material: string): OnTable => ({ material, w: 300, h: 200, mm: mmOf(material) })
/** Their piece goes first, and the materials of the example wait next to it. */
export const withExample = (piece: OnTable): OnTable[] => [piece, ...EXAMPLE.filter(({ material }) => material !== piece.material)]

/**
 * The table inside a link: eucalyptus-400x250x15,acrylic-320x210x3/organizer-set, with the idea to show at the end.
 * Nothing of the person goes in it.
 */
export const writeTable = (table: OnTable[], idea?: string) =>
  [table.map(({ material, w, h, mm }) => `${material}-${w}x${h}x${mm}`).join(','), ...(idea ? [idea] : [])].join('/')

/** Anybody can write a link, so only what the page itself could have written is taken. */
export function readTable(text: string): { table: OnTable[]; idea?: string } | undefined {
  const [list = '', idea, ...rest] = text.split('/')
  const table = list.split(',').map((one): OnTable => {
    const [, material = '', w, h, mm] = /^([a-z]+)-(\d{1,4})x(\d{1,4})x(\d{1,3})$/.exec(one) ?? []
    return { material, w: Number(w), h: Number(h), mm: Number(mm) }
  })
  const right = (piece: OnTable) => isMaterial(piece.material) && ready(piece) && piece.w <= 5000 && piece.h <= 5000 && piece.mm <= 100
  if (rest.length || table.length > MOST || !table.every(right) || (idea !== undefined && !/^[a-z0-9-]{1,90}$/.test(idea))) return
  return { table, ...(idea && { idea }) }
}

/** What the ideas are for. `question` is what they wrote, once they asked. */
export interface Asked { purpose?: Purpose; question: string; noCuts: boolean }
export type Tool = 'hand' | 'shop' | 'sew'
export interface Limits { /** The most minutes. */ minutes?: number; easy?: boolean; tool?: Tool }
/** Everything somebody set on the table. `from` is the address they came with. */
export interface Kept { from?: string; table: OnTable[]; chosen: number[]; asked: Asked; limits: Limits; words: string }

/** It lasts while the tab is open, so going to another section and back loses nothing. */
const KEPT = 'nestra-table'
export function keepTable(kept: Kept) {
  try { sessionStorage.setItem(KEPT, JSON.stringify(kept)) } catch { /* then Inspire opens with the example */ }
}
export function keptTable(): Kept | undefined {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEPT) ?? 'null') as Kept | null
    const numbers = (piece: OnTable) => isMaterial(piece?.material) && [piece.w, piece.h, piece.mm].every(Number.isInteger)
    if (!kept?.table?.length || !kept.table.every(numbers) || !Array.isArray(kept.chosen) || !kept.asked || !kept.limits || typeof kept.words !== 'string') return
    const chosen = kept.chosen.filter((n) => !!kept.table[n])
    return { ...kept, chosen: chosen.length ? chosen : [0] }
  } catch { return undefined }
}
export function dropTable() {
  try { sessionStorage.removeItem(KEPT) } catch { /* nothing was kept */ }
}

/** The ideas somebody saved, which are the makings that Inspire can open again. */
export const savedIdeas = (makings: Making[]) => makings.filter(({ idea }) => !!idea)
