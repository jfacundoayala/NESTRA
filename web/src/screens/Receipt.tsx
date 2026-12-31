import { useEffect, useState } from 'react'
import type { Go } from '../App'
import { useLanguage } from '../i18n'
import { snapshot } from '../purchase/demo'
import { showExact } from '../purchase/money'
import { network } from '../stellar/network'
import '../styles/fixed-price.css'

const DOCS = 'https://github.com/jfacundoayala/nestra/blob/main/docs/exact-deposit.md'
/** The receipt is read from Testnet. A simulation has nothing to read. */
const live = network?.network === 'testnet'

/** What Stellar says of a finished fixed-price order. `down` is a network that did not answer, never an order that failed. */
export function Receipt({ id, go }: { id: string; go: Go }) {
  const { t, english, link } = useLanguage()
  const [found, setFound] = useState<'paid' | 'other' | 'down'>()
  const [attempt, setAttempt] = useState(0)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!live) return
    if (!/^[1-9]\d{0,9}$/.test(id)) { setFound('other'); return }
    let active = true
    setFound(undefined)
    import('../stellar/receipt').then((file) => file.verifyReceipt(Number(id)))
      .then((paid) => { if (active) setFound(paid ? 'paid' : 'other') })
      .catch((error) => { console.error(error); if (active) setFound('down') })
    return () => { active = false }
  }, [id, attempt])
  const group = snapshot(true)
  const rows = [...group.orders, ...group.seats]
  const money = (value: bigint) => showExact(value, english ? '.' : ',') + ' USDC'
  // The order is on Stellar, so its link never leads to the simulation.
  const address = link('#/receipt/' + id, false)
  return <article className="path">
    <button className="way-back" onClick={() => go('exact')}>← {t('back')}</button>
    <section className="fixed-price">
      <small>Stellar Testnet</small>
      <h1>{t('receiptTitle')} {found === 'paid' && '#' + id}</h1>
      <p role="status">{!live ? t('exactOffline') : found === undefined ? t('receiptLookup') : found === 'paid' ? t('exactComplete') : found === 'down' ? t('receiptDown') : t('receiptFailed')}</p>
      {found === 'down' && <div className="quote-actions"><button className="outline" onClick={() => setAttempt(attempt + 1)}>{t('retry')}</button></div>}
      {found === 'paid' && <>
        <div className="quote-buyer"><dl>
          {rows.map(({ deal }, i) => <div key={i}><dt>{i < group.orders.length ? t('receiptRow') + ' ' + (i + 1) : t('receiptPiece') + ' ' + (i - group.orders.length + 1)}</dt><dd>{money(deal.cost)}</dd></div>)}
          <div className="quote-due"><dt>{t('receiptTotal')}</dt><dd>{money(rows.reduce((sum, row) => sum + row.deal.cost, 0n))}</dd></div>
        </dl></div>
        <p>{t('receiptInfo')}</p>
        <div className="quote-actions">
          <button className="cta" onClick={() => void navigator.clipboard.writeText(address).then(() => setCopied(true), () => prompt(t('receiptShare'), address))}>{t(copied ? 'receiptCopied' : 'receiptShare')}</button>
        </div>
      </>}
      <a href={DOCS} target="_blank" rel="noreferrer">{t('receiptHow')}</a>
    </section>
  </article>
}
