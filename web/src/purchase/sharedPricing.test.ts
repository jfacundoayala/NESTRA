import {test,expect} from 'vitest'
import {compare,plan,mdf} from './sharedPricing'
test('MDF figures match the documented example and every cent reconciles',()=>{
 const q=mdf(0)
 expect(compare(q,1).errors).toEqual(['pending'])
 q.confirmed=true
 const r=compare(q,1)
 const a=new Map(r.rows.map(b=>[b.id,r.revision]))
 const p=plan(q,1,a)
 expect(p.deposits).toEqual([5129924n,4344271n,5915578n])
 expect(r.rows.map(b=>b.total)).toEqual([5429924n,4644271n,6215578n])
 expect(r.buyerFees).toBe(591916n)
 expect(r.providerFees).toBe(591913n)
 expect(p.supplier).toBe(13053944n)
 expect(p.cutting).toBe(1152000n)
 expect(p.fees).toBe(1183829n)
 expect(r.contribution).toBe(883829n)
 expect(p.deposits.reduce((x,y)=>x+y)).toBe(p.supplier+p.cutting+p.fees)
 expect(()=>plan(q,900000,a)).toThrow()
 expect(()=>plan({...q,version:"next"},2,a)).toThrow()
 q.buyers[0].pickup+=1n
 expect(()=>plan(q,2,a)).toThrow()
 expect(compare(q,2).rows[0].deposit).toBe(p.deposits[0])
 q.buyers[0].pickup-=1n
 a.delete('A')
 expect(()=>plan(q,2,a)).toThrow()
})
test('a better solo offer for one buyer or zero margin vetoes the order',()=>{
 const q=mdf(0)
 q.confirmed=true
 q.buyers[0].alternatives.push(5500000n)
 expect(compare(q,1).errors).toEqual(['saving A'])
 q.costs=1183829n
 expect(compare(q,1).errors).toContain('costs')
 expect(()=>compare({...q,workshopMinimum:-1n},1)).toThrow()
})

test('both providers must accept their net proceeds, even when all buyers save',()=>{
 const q={...mdf(0),confirmed:true}
 expect(compare({...q,supplierMinimum:q.supplierMinimum+1n},1).errors).toEqual(['supplier'])
 expect(compare({...q,workshopMinimum:q.workshopMinimum+1n},1).errors).toEqual(['workshop'])
 const r=compare(q,1)
 const approvals=new Map(r.rows.map(row=>[row.id,r.revision]))
 expect(()=>plan({...q,costs:0n},2,approvals)).toThrow()
 expect(()=>plan({...q,confirmed:false},2,approvals)).toThrow()
})

test('a supplier can receive its full price only after buyers accept the revised total', () => {
  const q = mdf(0)
  q.confirmed = true
  const before = compare(q, 1)
  const previous = new Map(before.rows.map(row => [row.id, before.revision]))
  q.supplierTerms = 'buyer-covers'
  const after = compare(q, 1)
  expect(after.errors).toEqual([])
  expect(after.supplier).toBe(q.material)
  expect(after.workshop).toBe(before.workshop)
  expect(after.buyerFees - before.buyerFees).toBe(543913n)
  expect(after.revenue).toBe(before.revenue)
  expect(after.contribution).toBe(before.contribution)
  expect(() => plan(q, 1, previous)).toThrow('Blocked')
  const revised = new Map(after.rows.map(row => [row.id, after.revision]))
  const paid = plan(q, 1, revised)
  expect(paid.deposits.reduce((x,y) => x+y)).toBe(paid.supplier + paid.cutting + paid.fees)
  q.workshopTerms = 'buyer-covers'
  const both = compare(q, 1)
  expect(both.providerFees).toBe(0n)
  expect(both.revenue).toBe(before.revenue)
  expect(both.workshop).toBe(q.cutting)
  expect(() => plan(q, 1, revised)).toThrow('Blocked')
})

test('unavailable or unknown terms, insufficient savings and invalid deadlines block payment', () => {
  const q = mdf(0)
  q.confirmed = true
  q.buyers[0].alternatives.push(5700000n)
  expect(compare(q,1).errors).toEqual([])
  q.supplierTerms = 'buyer-covers'
  expect(compare(q,1).errors).toContain('saving A')
  q.supplierTerms = 'unavailable'
  q.workshopTerms = 'pending'
  const r = compare(q,1)
  expect(r.errors).toEqual(['supplier-terms', 'workshop-terms'])
  expect(() => plan(q,1,new Map(r.rows.map(row => [row.id,r.revision])))).toThrow('Blocked')
  expect(() => compare({...q,expires:NaN},1)).toThrow('Invalid quote')
})
