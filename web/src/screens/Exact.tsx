import { useEffect, useState, useSyncExternalStore } from 'react'
import { fixedOffer, PAID_EXAMPLE, validOffer, type Offer } from '../purchase/fixedOffer'
import type { Go } from '../App'
import { EnterWallet } from '../components/EnterWallet'
import { Trouble } from '../components/Trouble'
import { TxLink } from '../components/TxLink'
import { discovery } from '../discovery'
import { useLanguage } from '../i18n'
import { EMILY_ALONE, EMILY_DEAL } from '../purchase/demo'
import { follow } from '../purchase/doing'
import { runStore, unsigned } from '../purchase/exactRun'
import { showExact } from '../purchase/money'
import type { Step } from '../stellar/exact'
import { network } from '../stellar/network'
import { whyOf, type Problem } from '../useRun'
import '../styles/fixed-price.css'

// Keep one run across in-app navigation. No keys leave this tab.
const run = runStore(window)
const { update } = run
/** What the next tap does: the deposit of a wallet, or the pickup. */
let next: Step | undefined
const say = follow([], doing => update({ doing }))
const short = (address: string) => `${address.slice(0, 4)}…${address.slice(-4)}`

/** Opens the chosen wallet and looks at its account. Nothing is signed here, and the screen then says how many times the wallet will ask. */
async function enter(id: string) {
  if (network?.network !== 'testnet' || run.get().stage !== 'ready' || run.get().doing) return
  update({ problem: undefined })
  say('doingWalletOpen')
  try {
    // The same file the list of wallets brought ahead, so the wallet opens right at this tap.
    const wallet = discovery.bind(await (await import('../stellar/visit')).openWallet(id))
    say('exactWalletCheck')
    const asks = await (await import('../stellar/exact')).walletAsks(wallet, say)
    update({ wallet, asks, doing: undefined })
  } catch (error) {
    console.error(error)
    update({ problem: whyOf(error), doing: undefined })
  }
}

/** The order is open and waits for the deposit of the wallet, only while that deposit can still arrive. */
function toPay(problem?: Problem) {
  const { payBy = 0 } = run.get()
  const late = () => update({ stage: 'error', late: true, problem: undefined, doing: undefined })
  if (Date.now() >= payBy) return late()
  update({ stage: 'pay', problem, doing: undefined })
  setTimeout(() => { if (run.get().stage === 'pay' && run.get().payBy === payBy) late() }, payBy - Date.now())
}

async function proceed(offer: Offer) {
  if (network?.network !== 'testnet' || run.get().doing) return
  const { stage: from, wallet } = run.get()
  try {
    if (from === 'ready') {
      update({ stage: 'running', problem: undefined })
      const { depositExact } = await import('../stellar/exact')
      next = await depositExact(update, offer, wallet && { wallet, say })
      // With a wallet the deposit is a tap of its own, so the wallet can show its window right then.
      if (wallet) toPay()
      else update({ stage: 'collect' })
    } else if (from === 'pay' && next) {
      update({ stage: 'running', problem: undefined })
      next = (await next()) ?? undefined
      update({ stage: 'collect' })
    } else if (from === 'collect' && next) {
      update({ stage: 'checking', problem: undefined })
      await next()
      next = undefined
      update({ stage: 'complete' })
    }
  } catch (error) {
    console.error(error)
    const problem = whyOf(error)
    const message = error instanceof Error ? error.message : ''
    if (!run.get().id && message === 'Expired quote') update({ stage: 'ready', expired: true, doing: undefined })
    else if (message === 'Closed order') update({ stage: 'error', late: true, doing: undefined })
    // The wallet signed nothing, so the person is where they were and the same button asks again.
    else if (unsigned(problem) && from === 'pay') toPay(problem)
    else if (unsigned(problem)) update({ stage: from, problem, doing: undefined })
    else update({ stage: 'error', problem, doing: undefined })
  }
}

export function Exact({ go }: { go: Go }) {
  const { english, t, clock } = useLanguage()
  const { stage, id, seconds, deposit, settlement, pickup, expired, wallet, asks, payBy = 0, doing, problem, late } = useSyncExternalStore(run.subscribe, run.get)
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
  // While the order waits for the deposit of a wallet, the time left is counted.
  useEffect(() => {
    if (stage !== 'pay') return
    tick(Date.now())
    const timer = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [stage])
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
        {/* The wallet is being opened or is signing: the step is named, with the exact amount. */}
        {doing ? t(doing.what, { deposit: price }) : <>
          {stage === 'ready' && problem === 'failed' && t('receiptDown')}
          {stage === 'pay' && t('exactPayBy', { seconds: Math.max(0, Math.ceil((payBy - now) / 1000)) })}
          {stage === 'running' && (settlement ? t('exactPreparing') :
            deposit ? t('exactClosing') + (seconds ? seconds + ' s' : '') :
            id != null ? t('exactAdding') : t('exactFunding'))}
          {stage === 'checking' && t('exactChecking')}
          {stage === 'complete' && t('exactComplete')}
          {stage === 'error' && t(late ? 'exactLate' : wallet && deposit && !pickup ? 'exactHeld' : 'exactError', { price })}
        </>}
      </div>
      {problem && problem !== 'failed' && <Trouble problem={problem} busy={false} />}
      {live && stage === 'ready' && <p>{valid ? t('quoteUntil') + clock(offer.expires / 1000) : t('quoteOut')}</p>}
      {/* How many times the wallet will ask is said before the first of them. */}
      {live && stage === 'ready' && wallet && <>
        <p>{t(asks === 3 ? 'exactWalletThree' : 'exactWalletTwo', { wallet: short(wallet.address), price })}</p>
        <p>{t('exactWalletGives', { price })}</p>
      </>}
      {live && (stage === 'ready' || stage === 'pay' || stage === 'collect') && <div className="quote-actions">
        {stage === 'ready' && !valid
          ? <button className="outline" onClick={() => { const at = Date.now(); update({ expired: false }); refresh(fixedOffer(at)); tick(at) }}>{t('refreshOffer')}</button>
          : <button className="cta" disabled={!!doing} onClick={() => {
            const at = Date.now()
            tick(at)
            if (stage !== 'ready' || validOffer(offer, at)) void proceed(offer)
          }}>{stage === 'collect' ? t('exactConfirm') : stage === 'ready' && wallet ? t('exactOpen') : t('exactPay') + price}</button>}
        {stage === 'ready' && wallet && <button className="small" onClick={() => update({ wallet: undefined, asks: undefined, problem: undefined })}>{t('exactNoWallet')}</button>}
      </div>}
      {/* Without a wallet stays the first way. Whoever has one reads how many times it signs before choosing it. */}
      {live && stage === 'ready' && !wallet && <div>
        <EnterWallet choose={id => void enter(id)} waiting={!!doing} />
        <small className="notice">{t('exactWalletAsks')}</small>
      </div>}
      {live && stage === 'error' && <div className="quote-actions">
        <button className="cta" onClick={() => { next = undefined; run.restart(); tick(Date.now()) }}>{t('exactRestart')}</button>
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
