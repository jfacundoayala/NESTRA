import { around, coverage, GAP, type Placed, type Size } from '../layout/pack'
import { passes } from '../layout/cuts'
import { money, type Money } from '../purchase/money'
import { OWN_TIERS, spotsOf } from '../purchase/own'
import { seatDeal } from '../purchase/prices'
import type { Post, Step } from '../store'
import { fitOf, spotOf, type Free } from './fit'
import { allOffers, type Offer } from './offers'
import { allPieces, type Plan } from './plan'
import { aloneOf, costOf, mineOf, ROWS } from './shops'
import { usualOf } from './sheets'

/**
 * What Cut works out about sharing a plan before anything is opened: who else could be on the sheet, what each one
 * pays and which open orders have room for the pieces. All the sums are the ones of the contract (purchase/prices.ts).
 */

/** The two example people take the open part of the sheet. Under this side, in millimeters, a place is too small to offer. */
export const LEAST = 100

/** The largest straight strip that the pieces leave free, on the right of them or under them. */
export function freeStrip(placed: Placed[], sheet: Size): Omit<Placed, 'piece'> | undefined {
  if (!placed.length) return
  const { x, y, w, h } = around(placed)
  const strips = [
    { x: x + w + GAP, y: GAP, w: sheet.w - 2 * GAP - (x + w), h: sheet.h - 2 * GAP },
    { x: GAP, y: y + h + GAP, w: sheet.w - 2 * GAP, h: sheet.h - 2 * GAP - (y + h) },
  ].filter((strip) => Math.min(strip.w, strip.h) >= LEAST)
  return strips.sort((a, b) => b.w * b.h - a.w * a.h)[0]
}

/** One place for each example person, or for one when there is no room for two. */
export function placesIn(strip: Omit<Placed, 'piece'>): Omit<Placed, 'piece'>[] {
  const lying = strip.w >= strip.h
  const long = Math.floor((Math.max(strip.w, strip.h) - GAP) / 2)
  if (long < LEAST) return [strip]
  return [0, 1].map((n) => (lying ? { ...strip, x: strip.x + n * (long + GAP), w: long } : { ...strip, y: strip.y + n * (long + GAP), h: long }))
}

/**
 * The people who could share this plan. They take the pieces that Cut has not marked as theirs. When every piece is
 * theirs, the others take the room that is left. `room` says which of the two it is.
 */
export function companyOf(placed: Placed[], mine: number[], sheet: Size): { room: boolean; others: Placed[][] } {
  if (!mine.length) return { room: false, others: [] }
  const rest = placed.filter((_, index) => !mine.includes(index))
  const strip = rest.length ? undefined : freeStrip(placed, sheet)
  if (strip) return { room: true, others: placesIn(strip).map((place) => [{ ...place, piece: -1 }]) }
  if (!rest.length) return { room: false, others: [] }
  const first = rest.filter(({ piece }) => piece === rest[0]!.piece)
  return { room: false, others: [first, rest.filter((one) => !first.includes(one))].filter(({ length }) => length) }
}

export interface Told {
  people: number
  /** What they pay, and what the whole sheet for them alone would cost them at the shop, with its cutting. */
  part: Money; alone: Money
  /** How much less it is, in whole percent. 0 when it is not less. */
  less: number
  /** The straight cuts of the whole sheet, or nothing when it cannot be made with them. */
  cuts: number | null
  /** What all of that cutting costs, before the service. */
  cutting: Money
  /** How much of what is cut is for each one, theirs first, in percent. */
  shares: number[]
  used: number
}

/** `cost` says what so many passes cost at their workshop, before the service. */
export function tell(mine: Placed[], others: Placed[][], sheet: Size, price: Money, cost: (n: number | null) => Money): Told {
  const all = [...mine, ...others.flat()]
  const [cuts, own] = [passes(all, sheet), passes(mine, sheet)]
  const cutting = cost(cuts)
  // Whoever buys the whole sheet deals with the shop alone, so there is no service in it.
  const alone = price + cost(own)
  const seats = spotsOf([mine, ...others], cutting)
  const part = others.length ? seatDeal(seats, 0, price).cost : alone
  const total = coverage(all, sheet)
  return {
    people: 1 + others.length, part, alone, cuts, cutting, used: total,
    less: Math.max(0, Math.floor(100 - (Number(part) / Number(alone)) * 100)),
    shares: [mine, ...others].map((pieces) => (coverage(pieces, sheet) / total) * 100),
  }
}

/** An example price for a whole sheet: the one of a made-up shop that sells that material in that size, or the one of the demo. */
export const examplePrice = (material: string, sheet: Size): Money =>
  ROWS.find((row) => row.material === material && !row.box && Math.max(row.sheet.w, row.sheet.h) === Math.max(sheet.w, sheet.h) && Math.min(row.sheet.w, row.sheet.h) === Math.min(sheet.w, sheet.h))?.price ?? OWN_TIERS[0]!.price

/** The most a whole sheet may cost here. */
export const WHOLE_MAX = 5000
/** The price somebody typed for a whole sheet, or nothing when it is not one. */
export const wholePrice = (text: string): Money | undefined =>
  /^(\d{1,4}(\.\d{1,2})?|\.\d{1,2})$/.test(text) && Number(text) > 0 && Number(text) <= WHOLE_MAX ? money(text.startsWith('.') ? `0${text}` : text) : undefined

/** An open order where the pieces go in, with them already on it. */
export interface Room { offer: Offer; free: Free; placed: Placed[]; turned: boolean; /** What that spot costs in all. */ cost: Money; /** The whole sheet and its cutting, when the shop says it. */ alone?: Money }

/**
 * The open orders of the same material where the whole plan goes in, the cheapest first. They are all of the usual
 * thickness and with no finish, so any other plan has none. `last` is what the spot of the last person costs.
 */
export function roomsFor(plan: Plan & { mm?: number }, posts: Post[], taken: Record<string, number[]>, step: Step, last: Money): Room[] {
  if (plan.finish || (plan.mm ?? usualOf(plan.material)) !== usualOf(plan.material)) return []
  return allOffers(posts).flatMap((offer): Room[] => {
    const { row, kind, id, material } = offer
    if (material !== plan.material || (kind !== 'row' && kind !== 'spot') || (row && taken[row.id]?.length)) return []
    const [found, free] = [fitOf(allPieces(plan), offer, taken[id], step), spotOf(offer, taken[id], step)]
    if (!found?.placed || !free) return []
    return [{ offer, free, placed: found.placed, turned: found.state === 'turned', cost: row ? costOf(row, mineOf(row, taken[id])) : last, ...(row && { alone: aloneOf(row) }) }]
  }).sort((a, b) => Number(a.cost - b.cost))
}

