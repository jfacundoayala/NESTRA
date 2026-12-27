import type { GroupOrder, Step, Visit } from '../store'
import { GROUPS } from '../data/groups'
import { DEMO_MATERIAL, inPlay, type Bought } from './history'

/** How a purchase stands for the person: the money waits, she got her piece, it came undone, the money is back, or she reported a problem. */
export type Standing = 'pending' | 'done' | 'cancelled' | 'back' | 'claim'
export const STANDINGS: Standing[] = ['pending', 'done', 'cancelled', 'back', 'claim']

/** One line of the purchases of My Projects. */
export interface Deal {
  key: string; material: string; amount: bigint; standing: Standing
  /** It is the purchase of the demo that this browser is in. */
  now?: boolean
  bought?: Bought
  /** Units reserved with a group, which only happens in the simulation. */
  order?: GroupOrder
}
interface Seen { step: Step; visit?: Visit; history: Bought[]; groupOrders: GroupOrder[] }

/** The line of the history that is the purchase under way. On Stellar its number says so, and in the simulation it is the newest one. */
const nowIn = ({ step, visit, history }: Seen) =>
  (step === 'none' ? undefined : history.find((one) => !one.sheet && one.purchase === visit?.id && (one.demo === undefined || one.demo === visit?.demo)))

/** Who leaves a spot of a simulated sheet before it fills up cancels it, and no money had moved. The rest is what the contract says. */
function standingOf(one: Bought, step?: Step): Standing {
  if (one.state === 'back') return one.sheet ? 'cancelled' : 'back'
  if (one.state === 'done') return 'done'
  return step === 'reported' ? 'claim' : step === 'undone' ? 'cancelled' : 'pending'
}

/** Money of hers that is still in the purchase of the demo, or nothing when it already ended. */
export const underWay = (step: Step) => (step === 'none' || step === 'picked' || step === 'returned' ? undefined : inPlay(step))

/** Everything bought from this browser: the purchase under way, the units reserved with a group and what happened before. */
export function dealsOf(seen: Seen): Deal[] {
  const { step, visit, history, groupOrders } = seen
  const mine = nowIn(seen)
  const past = history.map((one): Deal => ({ key: `n${one.n}`, material: one.material, amount: BigInt(one.amount), standing: standingOf(one, one === mine ? step : undefined), now: one === mine, bought: one }))
  // A cleared history forgets the line and not the purchase.
  const money = underWay(step)
  const lost = mine || money === undefined ? [] : [{ n: 0, material: DEMO_MATERIAL, amount: String(money), state: 'open' as const, purchase: visit?.id, demo: visit?.demo, hash: step === 'none' ? undefined : visit?.links[step] }]
  return [
    ...lost.map((one): Deal => ({ key: 'now', material: one.material, amount: BigInt(one.amount), standing: standingOf(one, step), now: true, bought: one })),
    ...groupOrders.flatMap((order): Deal[] => {
      const group = GROUPS.find(({ id }) => id === order.group)
      return group ? [{ key: `g${order.group}-${order.at}`, material: group.material, amount: BigInt(order.deposit), standing: 'pending', order }] : []
    }).sort((a, b) => b.order!.at - a.order!.at),
    ...past,
  ]
}
