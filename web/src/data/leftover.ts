import { GAP, pack, SHEET, type Placed, type Size } from '../layout/pack'
import { allPieces, type Plan } from './plan'

/** Smaller than this, in millimeters, it is not worth posting. */
const LEAST = 60

/** The largest rectangle of a sheet with nothing on it, leaving the width of the saw next to each piece. */
export function largestFree(placed: Placed[], sheet: Size = SHEET): Size | undefined {
  const taken = placed.map(({ x, y, w, h }) => ({ left: x - GAP, right: x + w + GAP, top: y - GAP, bottom: y + h + GAP }))
  const lefts = [0, ...taken.map(({ right }) => right)], rights = [sheet.w, ...taken.map(({ left }) => left)]
  let best: Size | undefined
  for (const left of lefts) for (const right of rights) {
    if (right - left < LEAST) continue
    let from = 0
    for (const { top, bottom } of [...taken.filter((one) => one.left < right && one.right > left).sort((a, b) => a.top - b.top), { top: sheet.h, bottom: sheet.h }]) {
      if (top - from >= LEAST && (!best || (right - left) * (top - from) > best.w * best.h)) best = { w: right - left, h: top - from }
      from = Math.max(from, bottom)
    }
  }
  return best
}

/** What is left of the sheet of a plan of Cut in one piece, as Cut draws it, when all of its pieces go in. */
export function leftoverOf(plan: Plan): Size | undefined {
  const placed = pack(allPieces(plan), plan.turn, plan.sheet)
  return placed ? largestFree(placed, plan.sheet) : undefined
}
