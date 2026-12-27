import type { Post } from '../store'
import type { Show, Sort } from './browse'

/** What somebody was looking at in Explore and the post they were writing. It lasts while the page is open, so going away and back loses nothing. */
export interface Look {
  query: string; show: Show; category?: string; min: { w: number; h: number }; turn: boolean; sizes: boolean; sort: Sort
  /** How many cards are listed. */
  many: number
  /** The open orders in one list, by material or by shop. */
  way: 'list' | 'material' | 'shop'
  /** The material chosen by tapping its open orders. */
  material?: string
}
export const PAGE = 24
export const ALL: Look = { query: '', show: 'all', min: { w: 0, h: 0 }, turn: true, sizes: false, sort: 'featured', many: PAGE, way: 'list' }

export type Writing = Omit<Post, 'id' | 'place' | 'price'> & { step: 0 | 1 | 2; price: number; photos: string[]; mm: number; finish: string; state: string; flaws: string; city: string; handover: NonNullable<Post['handover']> }

let look: Look = ALL
let writing: Writing | undefined
let place: { behind: number; y: number } | undefined

export const keptLook = () => look
export const keepLook = (now: Look) => { look = now }
export const keptWriting = () => writing
export const keepWriting = (now: Writing | undefined) => { writing = now }

const behind = () => (history.state as { behind?: number } | null)?.behind ?? 0
/** Where the page was when somebody opened something. Only the same step of the history gets it back: arriving anew starts at the top. */
export const keepPlace = () => { place = { behind: behind(), y: scrollY } }
export const keptPlace = () => (place?.behind === behind() ? place.y : 0)

export function dropKept() {
  look = ALL
  writing = place = undefined
}
