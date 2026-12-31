import { useLanguage } from '../i18n'
import { TEXTS } from '../i18n/texts'
import { BUYER_FEE_BPS, UNIT } from '../purchase/money'
import { useEffect, useState } from 'react'
import { compare, mdf, OTHER_OFFER, plan } from '../purchase/sharedPricing'
import '../styles/fixed-price.css'

/** Local illustration in example USDC. Neither a quote acceptance endpoint nor a payment instruction. */
export function FixedPrice({ english }: { english: boolean }) {
  const { amount, t } = useLanguage()
  const [started, setStarted] = useState(Date.now)
  const [other, setOther] = useState(false)
  const [accepted, setAccepted] = useState('')
  const [now, setNow] = useState(started)
  const quote = mdf(started)
  // This example assumes confirmed stock, layout and cutting. No live supplier is involved.
  quote.confirmed = true
  if (other) quote.buyers[0].alternatives.push(OTHER_OFFER)
  useEffect(() => {
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0,quote.expires - Date.now()))
    return () => clearTimeout(timer)
  }, [quote.expires])
  const { rows, errors, revision, supplier, workshop, buyerFees, providerFees, contribution } = compare(quote, now)
  const expired = errors.includes('expired')
  const approved = !errors.length && revision === accepted
  // The example counts in whole cents. It is printed like every other amount of the page.
  const money = (cents: bigint) => amount(cents * (UNIT / 100n))
  const rate = Number(BUYER_FEE_BPS) / 100
  function simulate() {
    const at = Date.now()
    setNow(at)
    if (compare(quote, at).errors.length) return
    plan(quote, at, new Map(rows.map(row => [row.id, revision])))
    setAccepted(revision)
  }
  return <section className="fixed-price">
    <small>{TEXTS.fixedLabel[english ? 1 : 0]}</small>
    <h1>{TEXTS.fixedTitle[english ? 1 : 0]}</h1>
    <p>{TEXTS.fixedSource[english ? 1 : 0]}
    <strong>{money(quote.material)}</strong>. {TEXTS.fixedAssumption[english ? 1 : 0]}</p>
    <div className="quote-list">
      {rows.map(row => <section key={row.id} className="quote-buyer">
        <h2>{TEXTS.fixedProject[english ? 1 : 0]}{row.id}</h2>
        <dl>
          {[
            [TEXTS.fixedMaterial[english ? 1 : 0], money(row.material)],
            [TEXTS.fixedCutting[english ? 1 : 0], money(row.cut)],
            [TEXTS.fixedFee[english ? 1 : 0] + ' · ' + rate + '%', money(row.fee)],
          ].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          <div className="quote-due"><dt>{TEXTS.fixedDeposit[english ? 1 : 0]}</dt><dd>{money(row.deposit)}</dd></div>
          <div><dt>{TEXTS.fixedPickup[english ? 1 : 0]}</dt><dd>{money(row.pickup)}</dd></div>
          <div><dt>{TEXTS.fixedTotal[english ? 1 : 0]}</dt><dd>{money(row.total)}</dd></div>
          <div><dt>{TEXTS.fixedSolo[english ? 1 : 0]}</dt><dd>{money(row.solo)}</dd></div>
          <div><dt>{TEXTS.fixedSaving[english ? 1 : 0]}</dt><dd>{money(row.saved)}</dd></div>
        </dl>
      </section>)}
    </div>
    <p>{TEXTS.fixedTerms[english ? 1 : 0]}</p>
    <div className="quote-decision" role="status">
      {expired ? TEXTS.fixedExpired[english ? 1 : 0]
        : errors.some(e=>!e.startsWith('saving ')) ? TEXTS.fixedFailed[english ? 1 : 0]
        : errors.length ? TEXTS.fixedBlocked[english ? 1 : 0]
        : approved ? TEXTS.fixedApproved[english ? 1 : 0] + money(quote.material) + '.'
        : TEXTS.fixedReady[english ? 1 : 0]}
    </div>
    <div className="quote-actions">
      {expired ? <button className="cta" onClick={()=>{const at=Date.now();setStarted(at);setNow(at);setAccepted('')}}>{TEXTS.fixedRefresh[english ? 1 : 0]}</button> :
        <button className="cta" disabled={approved || errors.length>0} onClick={simulate}>{TEXTS.fixedAccept[english ? 1 : 0]}</button>}
      <button className="outline" onClick={()=>{setOther(!other);setAccepted('');setNow(Date.now())}}>
        {other ? TEXTS.fixedReset[english ? 1 : 0] : t('fixedAlternative', { amount: money(OTHER_OFFER) })}
      </button>
    </div>
    <details className="fold"><summary>{TEXTS.fixedMath[english ? 1 : 0]}</summary>
      <p>{TEXTS.fixedSplit[english ? 1 : 0]}</p>
      <p>{TEXTS.fixedFees[english ? 1 : 0]}</p>
      <div className="quote-buyer"><dl>
        {[
          [TEXTS.fixedSupplier[english ? 1 : 0], money(supplier)],
          [TEXTS.fixedWorkshop[english ? 1 : 0], money(workshop)],
          [TEXTS.fixedBuyers[english ? 1 : 0], money(buyerFees)],
          [TEXTS.fixedProviders[english ? 1 : 0], money(providerFees)],
          [TEXTS.fixedCosts[english ? 1 : 0], money(quote.costs)],
          [TEXTS.fixedContribution[english ? 1 : 0], money(contribution)],
        ].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl></div>
    </details>
  </section>
}
