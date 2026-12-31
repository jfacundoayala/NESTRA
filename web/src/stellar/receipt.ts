import { xdr } from '@stellar/stellar-sdk'
import { snapshot } from '../purchase/demo'
import { net, records, symbol, u32 } from './client'
import type { Campaign } from './contract'

type Position = { buyer?: string | null; state: number; returned: bigint }
/** Somebody holds the position, the shop was paid for it (state 2 in the contract) and nothing went back. */
export const paid = ({ buyer, state, returned }: Position) => Boolean(buyer) && state === 2 && returned === 0n

/** Whether an order is the example group, paid in full: its price step, its quantities, its cutting costs and its five positions. */
export function paidInFull(order: Pick<Campaign, 'tiers' | 'orders' | 'shared'>): boolean {
  const group = snapshot(true)
  const [tier, sheet] = [order.tiers[0], order.shared[0]]
  if (!tier || order.tiers.length !== 1 || tier.min_qty !== group.units || tier.unit_price !== group.price) return false
  if (!sheet || order.shared.length !== 1 || sheet.seats.length !== group.seats.length || order.orders.length !== group.orders.length) return false
  return order.orders.every((row, i) => paid(row) && row.qty === group.orders[i]!.units &&
      BigInt(row.qty) * row.max_price === group.orders[i]!.deal.cost) &&
    sheet.seats.every((row, i) => paid(row) && row.limit === group.seats[i]!.deal.cost &&
      BigInt(row.plan.weight) === group.seats[i]!.weight && row.plan.work === group.seats[i]!.work)
}

/** Reads an order from Stellar. The receipt is shown only when it is the example group, paid in full. */
export async function verifyReceipt(id: number): Promise<boolean> {
  if (net.network !== 'testnet' || !Number.isInteger(id) || id < 1 || id > 0xffffffff) return false
  const key = xdr.ScVal.scvVec([symbol('Campaign'), u32(id)])
  const [[, order] = []] = await records<[string, number], Campaign>(net.nestra, [key])
  return !!order && paidInFull(order)
}
