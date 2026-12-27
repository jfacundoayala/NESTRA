import type { Making } from '../store'
import { MATERIALS } from './offers'
import { readPlan, writePlan } from './plan'

export const MAKING_STATES: Making['state'][] = ['doing', 'idea', 'done']
/** What is being made goes first, then the ideas and then what is finished. In each one the newest goes first. */
export const inOrder = (makings: Making[]) =>
  [...makings].sort((a, b) => MAKING_STATES.indexOf(a.state) - MAKING_STATES.indexOf(b.state) || b.at - a.at)

/** Each material once, in the order it was added. */
export const materialsIn = ({ materials }: Pick<Making, 'materials'>) => [...new Set(materials.map(({ material }) => material))].filter((id) => MATERIALS.some((one) => one.id === id))

export interface Used { key: string; material: string; w?: number; h?: number; mm: number; makings: Making[] }
export const thickOf = (material: string) => MATERIALS.find(({ id }) => id === material)?.mm ?? 0
/**
 * What the projects use, one line for each material and size with every project that has it.
 * A project that only names a material adds a line when nothing else, not even in `kept`, says a size of it.
 */
export function usedIn(makings: Making[], kept: { material: string }[] = []): Used[] {
  const found = new Map<string, Used>()
  for (const making of makings) for (const { material, w, h, mm = thickOf(material) } of making.materials) {
    if (!MATERIALS.some(({ id }) => id === material)) continue
    const key = [material, w, h, mm].join('x')
    const so = found.get(key) ?? { key, material, w, h, mm, makings: [] }
    found.set(key, { ...so, makings: so.makings.includes(making) ? so.makings : [...so.makings, making] })
  }
  const lines = [...found.values()]
  const sized = new Set([...kept, ...lines.filter(({ w }) => w)].map(({ material }) => material))
  return lines.filter(({ w, material }) => w || !sized.has(material))
}

/** Where Cut opens for a project: its plan, or the pieces of its first material that has measures. */
export function cutOf({ plan, materials }: Pick<Making, 'plan' | 'materials'>): 'cut' | `cut/${string}` {
  if (plan && readPlan(plan)) return `cut/${plan}`
  const first = materials.find(({ w, h }) => w && h)
  if (!first) return 'cut'
  const pieces = materials.filter(({ material, w, h }) => material === first.material && w && h).map(({ w, h, count = 1 }) => ({ w: w!, h: h!, count }))
  const written = writePlan({ material: first.material, pieces, turn: false })
  return readPlan(written) ? `cut/${written}` : 'cut'
}

/** The material that a list saved by another section speaks of. The list is only text, in the language it was saved in. */
export const materialOf = (entry: string) => MATERIALS.find(({ name }) => name.some((one) => entry.includes(one)))?.id

/** The plan of a list saved in Cut. When it names something else, such as another sheet, it is not all of the plan, so there is none. */
export function planOf(entry: string): string | undefined {
  const material = materialOf(entry)
  const piece = /(\d+) × (\d+) mm × (\d+)/g
  const pieces = [...entry.matchAll(piece)].map(([, w, h, count]) => ({ w: +w!, h: +h!, count: +count! }))
  if (!material || !pieces.length || / × \d+ mm/.test(entry.replace(piece, ''))) return
  const written = writePlan({ material, pieces, turn: false })
  return readPlan(written) && written
}
