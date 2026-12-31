import { xdr } from '@stellar/stellar-sdk'
import { net, records, symbol, u32 } from './client'
import type { Campaign } from './contract'
import { snapshot } from '../purchase/demo'

// Only display the completed example when the contract data matches all five payments.
export async function verifyReceipt(id: number) {
  if (net.network !== 'testnet' || !Number.isInteger(id) || id < 1 || id > 0xffffffff) return false
  const key = xdr.ScVal.scvVec([symbol('Campaign'), u32(id)])
  const [[, order] = []] = await records<[string, number], Campaign>(net.nestra, [key])
  const group = snapshot(true)
  if (!order || order.tiers.length !== 1 || order.tiers[0].min_qty !== group.units ||
      order.tiers[0].unit_price !== group.price || order.orders.length !== group.orders.length ||
      order.shared.length !== 1 || order.shared[0].seats.length !== group.seats.length) return false
  const paid = (r: { buyer?: string | null, state: number, returned: bigint }) =>
    Boolean(r.buyer) && r.state === 2 && r.returned === 0n
  return order.orders.every((r, i) => paid(r) && r.qty === group.orders[i].units &&
      BigInt(r.qty) * r.max_price === group.orders[i].deal.cost) &&
    order.shared[0].seats.every((r, i) => paid(r) && r.limit === group.seats[i].deal.cost &&
      BigInt(r.plan.weight) === group.seats[i].weight && r.plan.work === group.seats[i].work)
}
