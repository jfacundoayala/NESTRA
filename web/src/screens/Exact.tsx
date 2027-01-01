import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { fixedOffer, PAID_EXAMPLE, validOffer, type Offer } from '../purchase/fixedOffer'
import type { Go } from '../App'
import { EnterWallet } from '../components/EnterWallet'
import { Trouble } from '../components/Trouble'
import { TxLink } from '../components/TxLink'
import { discovery } from '../discovery'
import { useLanguage } from '../i18n'
import { EMILY_ALONE, EMILY_DEAL } from '../purchase/demo'
import { follow } from '../purchase/doing'
import { claimableFrom, held, type Held } from '../purchase/exactHeld'
import { runStore, unsigned } from '../purchase/exactRun'
import { showExact } from '../purchase/money'
import type { HeldAt, Step } from '../stellar/exact'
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
  const late = () => update({ stage: 'error', late: true, resume: undefined, problem: undefined, doing: undefined })
  if (Date.now() >= payBy) return late()
  update({ stage: 'pay', problem, doing: undefined })
  setTimeout(() => { if (run.get().stage === 'pay' && run.get().payBy === payBy) late() }, payBy - Date.now())
}

/** `again`: the step that a run which stopped takes up again, at the tap of Continue. */
async function proceed(offer: Offer, again?: 'pay' | 'collect') {
  if (network?.network !== 'testnet' || run.get().doing) return
  const { stage, wallet } = run.get()
  const from = stage === 'error' ? again : stage
  try {
    if (from === 'ready') {
      update({ stage: 'running', problem: undefined })
      const { depositExact } = await import('../stellar/exact')
      next = await depositExact(update, offer, wallet && { wallet, say })
      // With a wallet the deposit is a tap of its own, so the wallet can show its window right then.
      if (wallet) toPay()
      else update({ stage: 'collect' })
    } else if (from === 'pay' && next) {
      update({ stage: 'running', problem: undefined, resume: undefined })
      next = (await next()) ?? undefined
      update({ stage: 'collect' })
    } else if (from === 'collect' && next) {
      update({ stage: 'checking', problem: undefined, resume: undefined })
      await next()
      next = undefined
      update({ stage: 'complete' })
    }
  } catch (error) {
    console.error(error)
    const problem = whyOf(error)
    const message = error instanceof Error ? error.message : ''
    const { id, deposit, unsure } = run.get()
    if (!id && message === 'Expired quote') update({ stage: 'ready', expired: true, doing: undefined })
    else if (message === 'Closed order') update({ stage: 'error', late: true, resume: undefined, doing: undefined })
    // The wallet signed nothing, or Stellar did not answer before anything was sent, so the person is where they were and the same button asks again.
    else if (from === 'pay' && !deposit && !unsure && (unsigned(problem) || problem === 'failed')) toPay(problem)
    else if (unsigned(problem) && from) update({ stage: from, problem, doing: undefined })
    // With a wallet the step is still there: it asks the contract where the order stands and goes on from that.
    else update({ stage: 'error', problem, doing: undefined, resume: wallet && next && (from === 'pay' || from === 'collect') ? from : undefined })
  }
}

/** A deposit of the person's wallet that stayed inside an order: from when it can be asked for, and the button that asks. No wallet signs here. */
function HeldDeposit({ one, price, done }: { one: Held; price: string; done: (back: { id: number; hash?: string }) => void }) {
  const { t, clock } = useLanguage()
  const [at, setAt] = useState<HeldAt>()
  const [busy, setBusy] = useState(false)
  /** One request at a time, however fast the button is tapped twice. */
  const asking = useRef(false)
  const [failed, setFailed] = useState(false)
  /** Asks the contract where that deposit stands. `after`: the person just asked for it, so one that is no longer there went back. */
  async function look(after = false): Promise<HeldAt | undefined> {
    const now = await (await import('../stellar/exact')).heldAt(one)
    // A deposit that is not there can still arrive while the group is open. After that there is nothing to keep.
    if (now.at === 'gone' && Date.now() / 1000 > one.deadline + 30) {
      if (after) done({ id: one.id })
      held.forget(one.id)
      return
    }
    return now
  }
  useEffect(() => {
    let live = true
    let timer: ReturnType<typeof setTimeout>
    const ask = async () => {
      let wait = 15_000
      try {
        const now = await look()
        if (!live || !now) return
        setAt(now)
        if (now.at === 'wait') wait = Math.max(5_000, now.from * 1000 - Date.now() + 2_000)
        else if (now.at !== 'gone') return
      } catch (error) {
        console.error(error)
      }
      if (live) timer = setTimeout(() => void ask(), wait)
    }
    void ask()
    return () => { live = false; clearTimeout(timer) }
  }, [one.id])
  async function recover() {
    if (asking.current) return
    asking.current = true
    setBusy(true)
    setFailed(false)
    try {
      const back = await (await import('../stellar/exact')).recoverExact(one)
      done({ id: one.id, hash: back.hash })
    } catch (error) {
      console.error(error)
      // Stellar may have done it without saying so.
      const now = await look(true).catch(() => at)
      if (now) { setAt(now); setFailed(true) }
    }
    asking.current = false
    setBusy(false)
  }
  if (at?.at === 'gone') return null
  const from = at?.at === 'wait' ? at.from : claimableFrom(one)
  const values = { id: one.id, price, time: clock(from) }
  if (at?.at === 'ready') return <>
    <p>{t('exactHeldReady', values)}</p>
    <div className="quote-actions">
      <button className="small" onClick={() => held.forget(one.id)}>{t('exactHeldDismiss')}</button>
    </div>
  </>
  // Without an answer from Stellar, this device's clock says which of the two to show, and the contract decides at the tap.
  if (at ? at.at === 'wait' : Date.now() / 1000 < from) return <p>{t('exactHeldWait', values)}</p>
  return <>
    <p>{t('exactHeldOpen', values)}</p>
    {busy && <p aria-live="polite">{t('exactRecovering')}</p>}
    {failed && !busy && <p role="alert">{t('exactRecoverFailed')}</p>}
    <div className="quote-actions">
      <button className="cta" disabled={busy} onClick={() => void recover()}>{t('exactRecover')}</button>
    </div>
  </>
}

export function Exact({ go }: { go: Go }) {
  const { english, t, clock } = useLanguage()
  const { stage, id, seconds, deposit, settlement, pickup, expired, wallet, asks, payBy = 0, doing, problem, late, unsure, resume } = useSyncExternalStore(run.subscribe, run.get)
  const kept = useSyncExternalStore(held.subscribe, held.get)
  /** A deposit that went back to its account at the tap of this screen. */
  const [back, setBack] = useState<{ id: number; hash?: string }>()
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
      <p>{t(wallet ? 'exactGuideWallet' : 'exactGuide')}</p>
      <div role="status">
        {!live && t('exactOffline')}
        {/* The wallet is being opened or is signing: the step is named, with the exact amount. */}
        {doing ? t(doing.what, { deposit: price }) : <>
          {stage === 'ready' && problem === 'failed' && t('receiptDown')}
          {stage === 'pay' && problem === 'failed' && t('receiptDown') + ' '}
          {stage === 'pay' && t('exactPayBy', { seconds: Math.max(0, Math.ceil((payBy - now) / 1000)) })}
          {stage === 'running' && (settlement ? t('exactPreparing') :
            unsure && !deposit ? t('exactAsking') :
            deposit ? t('exactClosing') + (seconds ? seconds + ' s' : '') :
            id != null ? t('exactAdding') : t('exactFunding'))}
          {stage === 'checking' && t('exactChecking')}
          {stage === 'complete' && t('exactComplete')}
          {stage === 'error' && t(late ? 'exactLate' : resume === 'collect' ? 'exactPickupStopped' : resume === 'pay' ? (deposit ? 'exactHeld' : 'exactUnsure') : 'exactError')}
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
        {resume && <button className="cta" disabled={!!doing} onClick={() => void proceed(offer, resume)}>{t('exactResume')}</button>}
        <button className={resume ? 'outline' : 'cta'} onClick={() => { next = undefined; run.restart(); tick(Date.now()) }}>{t('exactRestart')}</button>
      </div>}
      {/* A deposit that stayed inside an order, of this run or of one that a reload cut short. While this run can still go on to the pickup, that comes first. */}
      {live && (stage === 'ready' || stage === 'error') && kept.filter(one => one.id !== id || (stage === 'error' && resume !== 'collect'))
        .map(one => <HeldDeposit key={one.id} one={one} price={price} done={setBack} />)}
      {back && <p aria-live="polite">{t('exactRecovered', { id: back.id, price })} <TxLink hash={back.hash}>{t('exactReturn')}</TxLink></p>}
      <div className="quote-actions">
        {live && stage === 'complete' && id && <button className="cta" onClick={() => go(`receipt/${id}`)}>{t('receiptView')}</button>}
        {live && stage === 'ready' && <a href={`#/receipt/${PAID_EXAMPLE}`}>{t('receiptExample', { id: PAID_EXAMPLE })}</a>}
        <TxLink hash={deposit ?? unsure}>{t('exactDeposit')}</TxLink>
        <TxLink hash={settlement}>{t('exactSettlement')}</TxLink>
        <TxLink hash={pickup}>{t('exactPickup')}</TxLink>
        <a target="_blank" rel="noreferrer" href="https://github.com/jfacundoayala/nestra/blob/main/docs/exact-deposit.md">{t('exactProof')}</a>
      </div>
    </section>
  </article>
}
