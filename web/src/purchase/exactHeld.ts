/**
 * A deposit that a person's own wallet made into a fixed-price order, kept until the order ends.
 * The accounts that run an order live only in the tab, so a reload loses them. What is kept here
 * is public and enough to ask the contract for that deposit later: never a key.
 */
export interface Held {
  /** The order on Stellar. */
  id: number
  /** The wallet's account, where the contract sends the deposit back. */
  buyer: string
  /** When the group closes, in seconds of Stellar's clock. */
  deadline: number
}

/** Seconds the shop has, after the group closes, to mark the order ready. Past them a deposit is the buyer's to claim. */
export const TO_DELIVER = 600

/** From when the contract gives the deposit back if the shop never marked the order ready, in seconds. */
export const claimableFrom = ({ deadline }: Held) => deadline + TO_DELIVER

const KEY = 'nestra.exact.held'
/** Nobody has more than a few of these, and an old one must not push a new one out. */
const MOST = 8

type Kept = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const valid = (one: unknown): one is Held => {
  const { id, buyer, deadline } = (one ?? {}) as Record<string, unknown>
  return Number.isInteger(id) && (id as number) > 0 && Number.isInteger(deadline) && (deadline as number) > 0 &&
    typeof buyer === 'string' && /^G[A-Z2-7]{55}$/.test(buyer)
}

/** Keeps the list and tells whoever listens. Without a place to keep it, it lasts as long as the tab. */
export function heldStore(kept?: Kept) {
  let list: Held[] = []
  try {
    const saved: unknown = JSON.parse(kept?.getItem(KEY) ?? '[]')
    if (Array.isArray(saved)) list = saved.filter(valid).map(({ id, buyer, deadline }) => ({ id, buyer, deadline })).slice(-MOST)
  } catch { /* what was kept cannot be read, so there is nothing to show */ }
  const listeners = new Set<() => void>()
  function set(next: Held[]) {
    list = next
    try {
      if (list.length) kept?.setItem(KEY, JSON.stringify(list))
      else kept?.removeItem(KEY)
    } catch { /* then only until the tab closes */ }
    listeners.forEach(fn => fn())
  }
  return {
    get: () => list,
    subscribe(handler: () => void) {
      listeners.add(handler)
      return () => { listeners.delete(handler) }
    },
    /** Before the wallet is asked for the deposit. */
    keep(held: Held) {
      if (valid(held)) set([...list.filter(one => one.id !== held.id), { id: held.id, buyer: held.buyer, deadline: held.deadline }].slice(-MOST))
    },
    /** The deposit never went in, or the order ended, or the deposit went back. */
    forget(id: number) {
      if (list.some(one => one.id === id)) set(list.filter(one => one.id !== id))
    },
  }
}

function browser(): Kept | undefined {
  try { return localStorage } catch { return undefined }
}

export const held = heldStore(browser())
