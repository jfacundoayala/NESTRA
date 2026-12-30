import { withFee, afterFee } from './money'
// Local ARS model. All amounts in cents. No network or custody.
export type Pilot = {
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

export function compare(q: Pilot, now: number) {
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
  const rows = buyers.map((buyer,i)=>{
    const solo = buyer.alternatives.reduce((x,y)=>x<y?x:y)
    const base = material[i]+cutting[i]
    const deposit = withFee(base)
    const fee = deposit-base
    const total = deposit+buyer.pickup
    if (material[i]===0n || total*100n>solo*96n) errors.push('saving '+buyer.id)
    return {id:buyer.id,solo,material:material[i],cut:cutting[i],pickup:buyer.pickup,fee,deposit,total,saved:solo-total}
  })
  const supplier = rows.reduce((a,b)=>a+afterFee(b.material),0n)
  const workshop = rows.reduce((a,b)=>a+afterFee(b.cut),0n)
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

export function plan(q:Pilot,now:number,accepted:ReadonlyMap<string,string>) {
  const r=compare(q,now)
  if (r.errors.length || accepted.size!==r.rows.length || r.rows.some(b=>accepted.get(b.id)!==r.revision))
    throw Error('Blocked')
  return {deposits:r.rows.map(b=>b.deposit),supplier:r.supplier,cutting:r.workshop,fees:r.revenue}
}

export function mdf(now:number):Pilot {
  return {version:'MDF-18-example',expires:now+900000,confirmed:false,material:13597857n,
    cutting:1200000n,costs:300000n,supplierMinimum:13053944n,workshopMinimum:1152000n,
    buyers:[14400n,12000n,16800n].map((area,i)=>({id:'ABC'[i],area,pickup:300000n,alternatives:[13597857n]}))}
}
