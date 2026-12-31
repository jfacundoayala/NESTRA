import { useEffect, useState, useSyncExternalStore } from 'react'
import { fixedOffer, PAID_EXAMPLE, validOffer, type Offer } from '../purchase/fixedOffer'
import type { Go } from '../App'
import { TxLink } from '../components/TxLink'
import { useLanguage } from '../i18n'
import { EMILY_ALONE, EMILY_DEAL } from '../purchase/demo'
import { showExact } from '../purchase/money'
import { network } from '../stellar/network'
import '../styles/fixed-price.css'

type Run = {
  stage: 'ready' | 'running' | 'collect' | 'checking' | 'complete' | 'error'
  id?: number, seconds?: number, deposit?: string, settlement?: string, pickup?: string
  // Stellar's clock said the price was out of date, whatever this device's clock says.
  expired?: boolean
}
// Keep one run across in-app navigation. No keys leave this tab.
let current: Run = { stage: 'ready' }
let collect: (() => Promise<void>) | undefined
const listeners = new Set<() => void>()
function subscribe(handler: () => void) {
  listeners.add(handler)
  return () => { listeners.delete(handler) }
}
function update(data: Partial<Run>) {
  current = { ...current, ...data }
  listeners.forEach(fn => fn())
}
async function proceed(offer: Offer) {
  if (network?.network !== 'testnet') return
  try {
    if (current.stage === 'ready') {
      update({ stage: 'running' })
      const { depositExact } = await import('../stellar/exact')
      collect = await depositExact(update, offer)
      update({ stage: 'collect' })
    } else if (current.stage === 'collect' && collect) {
      update({ stage: 'checking' })
      await collect()
      collect = undefined
      update({ stage: 'complete' })
    }
  } catch (error) {
    console.error(error)
    if (!current.id && error instanceof Error && error.message === 'Expired quote') update({ stage: 'ready', expired: true })
    else update({ stage: 'error' })
  }
}

export function Exact({ go }: { go: Go }) {
  const { english, t, clock } = useLanguage()
  const { stage, id, seconds, deposit, settlement, pickup, expired } = useSyncExternalStore(subscribe, () => current)
  const money = (value: bigint) => showExact(value, english ? '.' : ',') + ' USDC'
  const price = money(EMILY_DEAL.cost)
  const live = network?.network === 'testnet'
  const [offer, refresh] = useState(() => fixedOffer(Date.now()))
  const [now, tick] = useState(Date.now)
  useEffect(() => {
    const check = () => tick(Date.now())
    const timer = setTimeout(check, Math.max(0, offer.expires - Date.now()))
    window.addEventListener('focus', check)
    return () => { clearTimeout(timer); window.removeEventListener('focus', check) }
  }, [offer])
  const valid = !expired && validOffer(offer, now)
  return <article className="path">
    <button className="way-back" onClick={() => go('last-spot')}>← {t('back')}</button>
    <section className="fixed-price">
      <small>Stellar Testnet {id != null && '#' + id}</small>
      <h1>{t('exactTitle')}</h1>
      <p>{t('exactGroup')}</p>
      <div className="quote-buyer">
        <h2>{t('exactPiece')}</h2>
        <dl>
          <div><dt>{t('exactAlone')}</dt><dd>{money(EMILY_ALONE)}</dd></div>
          <div className="quote-due"><dt>{t('exactTogether')}</dt><dd>{price}</dd></div>
          <div><dt>{t('exactSaving')}</dt><dd>{money(EMILY_ALONE - EMILY_DEAL.cost)}</dd></div>
        </dl>
      </div>
      <p>{t('exactTerms')}</p>
      <p>{t('exactGuide')}</p>
      <div role="status">
        {!live && t('exactOffline')}
        {stage === 'running' && (settlement ? t('exactPreparing') :
          deposit ? t('exactClosing') + (seconds ? seconds + ' s' : '') :
          id != null ? t('exactAdding') : t('exactFunding'))}
        {stage === 'checking' && t('exactChecking')}
        {stage === 'complete' && t('exactComplete')}
        {stage === 'error' && t('exactError')}
      </div>
      {live && stage === 'ready' && <p>{valid ? t('quoteUntil') + clock(offer.expires / 1000) : t('quoteOut')}</p>}
      {live && (stage === 'ready' || stage === 'collect') && <div className="quote-actions">
        {stage === 'ready' && !valid
          ? <button className="outline" onClick={() => { const at = Date.now(); update({ expired: false }); refresh(fixedOffer(at)); tick(at) }}>{t('refreshOffer')}</button>
          : <button className="cta" onClick={() => {
            const at = Date.now()
            tick(at)
            if (stage === 'collect' || validOffer(offer, at)) void proceed(offer)
          }}>{stage === 'ready' ? t('exactPay') + price : t('exactConfirm')}</button>}
      </div>}
      <div className="quote-actions">
        {live && stage === 'complete' && id && <button className="cta" onClick={() => go(`receipt/${id}`)}>{t('receiptView')}</button>}
        {live && stage === 'ready' && <a href={`#/receipt/${PAID_EXAMPLE}`}>{t('receiptExample', { id: PAID_EXAMPLE })}</a>}
        <TxLink hash={deposit}>{t('exactDeposit')}</TxLink>
        <TxLink hash={settlement}>{t('exactSettlement')}</TxLink>
        <TxLink hash={pickup}>{t('exactPickup')}</TxLink>
        <a target="_blank" rel="noreferrer" href="https://github.com/jfacundoayala/nestra/blob/main/docs/exact-deposit.md">{t('exactProof')}</a>
      </div>
    </section>
  </article>
}
