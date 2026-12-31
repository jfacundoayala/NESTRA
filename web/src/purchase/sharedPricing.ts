import { withFee, afterFee } from './money'
// Local model of one shared order. Every amount is a whole number of cents. No network or custody.
type ProviderTerms = 'standard' | 'buyer-covers' | 'unavailable' | 'pending'
export type SharedQuote = {
  supplierTerms: ProviderTerms
  workshopTerms: ProviderTerms
  version: string
  expires: number
  confirmed: boolean
  material: bigint
  cutting: bigint
  costs: bigint
  supplierMinimum: bigint
  workshopMinimum: bigint
  // Travel belongs to each buyer. It affects the comparison only.
  buyers: { id: string; area: bigint; pickup: bigint; alternatives: bigint[] }[]
}

function split(total: bigint, weights: bigint[]) {
  const sum = weights.reduce((a,b)=>a+b,0n)
  const parts = weights.map(w=>total*w/sum)
  const cents = total-parts.reduce((a,b)=>a+b,0n)
  // Largest remainder. Equal fractions follow the fixed order of the quote.
  const order = weights.map((w,i)=>({i,rest:total*w%sum}))
    .sort((a,b)=>a.rest===b.rest ? a.i-b.i : a.rest>b.rest ? -1 : 1)
  for (const {i} of order.slice(0,Number(cents))) parts[i]++
  return parts
}

export function compare(q: SharedQuote, now: number) {
  const buyers = q.buyers
  if (!q.version.trim() || !Number.isSafeInteger(q.expires) || !Number.isSafeInteger(now) ||
      buyers.length<2 || new Set(buyers.map(b=>b.id.trim())).size!==buyers.length ||
      buyers.some(b=>!b.id.trim() || b.area<=0n || b.pickup<0n || !b.alternatives.length || b.alternatives.some(x=>x<=0n)) ||
      q.material<=0n || q.cutting<0n || q.costs<0n || q.supplierMinimum<0n || q.workshopMinimum<0n)
    throw Error('Invalid quote')
  const material = split(q.material,buyers.map(b=>b.area))
  const cutting = split(q.cutting,buyers.map(()=>1n))
  const errors:string[]=[]
  if (q.expires<=now) errors.push('expired')
  if (!q.confirmed) errors.push('pending')
  // Only confirmed commercial terms can enter a quote.
  const approvedTerms = (terms: ProviderTerms) => terms === 'standard' || terms === 'buyer-covers'
  if (!approvedTerms(q.supplierTerms)) errors.push('supplier-terms')
  if (q.cutting > 0n && !approvedTerms(q.workshopTerms)) errors.push('workshop-terms')
  const rows = buyers.map((buyer,i)=>{
    const solo = buyer.alternatives.reduce((x,y)=>x<y?x:y)
    const base = material[i]+cutting[i]
    // Allocate each fee once, using the agreed terms.
    const materialFee = material[i] - afterFee(material[i])
    const cuttingFee = cutting[i] - afterFee(cutting[i])
    const supplierTransfer = q.supplierTerms === 'buyer-covers' ? materialFee : 0n
    const workshopTransfer = q.workshopTerms === 'buyer-covers' ? cuttingFee : 0n
    const extraFee = supplierTransfer + workshopTransfer
    const deposit = withFee(base) + extraFee
    const fee = deposit-base
    const total = deposit+buyer.pickup
    if (material[i]===0n || total*100n>solo*96n) errors.push('saving '+buyer.id)
    return {id:buyer.id,solo,material:material[i],cut:cutting[i],pickup:buyer.pickup,extraFee,fee,deposit,total,saved:solo-total}
  })
  const supplier = rows.reduce((a,b)=>a+(q.supplierTerms === 'buyer-covers' ? b.material : afterFee(b.material)),0n)
  const workshop = rows.reduce((a,b)=>a+(q.workshopTerms === 'buyer-covers' ? b.cut : afterFee(b.cut)),0n)
  if (supplier<q.supplierMinimum) errors.push('supplier')
  if (workshop<q.workshopMinimum) errors.push('workshop')
  const buyerFees = rows.reduce((a,b)=>a+b.fee,0n)
  const providerFees = q.material+q.cutting-supplier-workshop
  const revenue = buyerFees+providerFees
  const contribution = revenue-q.costs
  if (contribution<=0n) errors.push('costs')
  // A review key for this simulation only. Approvals are never payment credentials.
  const revision = JSON.stringify({q, supplier, workshop, buyerFees, providerFees},(_,v)=>typeof v==='bigint'?v.toString():v)
  return {rows,supplier,workshop,buyerFees,providerFees,revenue,contribution,errors,revision}
}

export function plan(q:SharedQuote,now:number,accepted:ReadonlyMap<string,string>) {
  const r=compare(q,now)
  if (r.errors.length || accepted.size!==r.rows.length || r.rows.some(b=>accepted.get(b.id)!==r.revision))
    throw Error('Blocked')
  return {deposits:r.rows.map(b=>b.deposit),supplier:r.supplier,cutting:r.workshop,fees:r.revenue}
}

/** What the other offer for buyer A costs in the example, in cents of test USDC. Close enough to leave A under the minimum saving. */
export const OTHER_OFFER = 3000n

/**
 * The example the page shows, in cents of test USDC. The unit (42.00) and its
 * preparation and cutting (39.00) are the made-up prices of the demo
 * (purchase/demo.ts). The three projects, their areas, the pickup of 1.00 each
 * and the costs of 1.00 are assumptions of this example. Each provider accepts
 * exactly what is left after its 4%.
 */
export function mdf(now:number):SharedQuote {
  return {supplierTerms:'standard',workshopTerms:'standard',version:'MDF-example',expires:now+900000,confirmed:false,material:4200n,
    cutting:3900n,costs:100n,supplierMinimum:4033n,workshopMinimum:3744n,
    buyers:[14400n,12000n,16800n].map((area,i)=>({id:'ABC'[i],area,pickup:100n,alternatives:[4200n]}))}
}
