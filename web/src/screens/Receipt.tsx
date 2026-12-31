import { useEffect, useState } from 'react'
import type { Go } from '../App'
import { useLanguage } from '../i18n'
import { snapshot } from '../purchase/demo'
import { UNIT } from '../purchase/money'
import { network } from '../stellar/network'
import '../styles/fixed-price.css'

export function Receipt({ id, go }: { id: string, go: Go }) {
  const { t, english } = useLanguage()
  const [verified, setVerified] = useState<boolean>()
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const link = location.origin + location.pathname + '?lang=' + (english ? 'en' : 'es') + '#/receipt/' + id
  useEffect(() => {
    if (!/^[1-9]\d{0,9}$/.test(id) || network?.network !== 'testnet') { setVerified(false); return }
    let active = true
    import('../stellar/receipt').then(m => m.verifyReceipt(Number(id))).catch(() => false)
      .then(ok => { if (active) setVerified(ok) })
    return () => { active = false }
  }, [id])
  const group = snapshot(true)
  const rows = [...group.orders, ...group.seats]
  const money = (value: bigint) => (Number(value) / Number(UNIT)).toLocaleString(english ? 'en-US' : 'es-AR', { maximumFractionDigits: 7 }) + ' USDC'
  return <article className="path">
    <button className="way-back" onClick={() => go('exact')}>← {t('back')}</button>
    <section className="fixed-price">
      <small>Stellar Testnet</small>
      <h1>{t('receiptTitle')} {verified && '#' + id}</h1>
      <p role="status">{verified === undefined ? t('receiptLookup') : verified ? t('exactComplete') : t('receiptFailed')}</p>
      {verified && <>
        <div className="quote-buyer"><dl>
          {rows.map(({ deal }, i) => <div key={i}><dt>{i < group.orders.length ? t('receiptRow') + ' ' + (i + 1) : t('receiptPiece') + ' ' + (i - group.orders.length + 1)}</dt><dd>{money(deal.cost)}</dd></div>)}
          <div className="quote-due"><dt>{t('receiptTotal')}</dt><dd>{money(rows.reduce((sum, row) => sum + row.deal.cost, 0n))}</dd></div>
        </dl></div>
        <p>{t('receiptInfo')}</p>
        <div className="quote-actions"><button className="cta" onClick={async () => {
          try { await navigator.clipboard.writeText(link); setCopied(true) } catch { setManual(true) }
        }}>{copied ? t('receiptCopied') : t('receiptShare')}</button></div>
        {manual && <input style={{ width: '100%' }} aria-label={t('receiptShare')} readOnly value={link} onFocus={e => e.target.select()} />}
      </>}
      <a href="https://github.com/jfacundoayala/nestra/blob/main/docs/exact-deposit.md" target="_blank" rel="noreferrer">{t('exactProof')}</a>
    </section>
  </article>
}
