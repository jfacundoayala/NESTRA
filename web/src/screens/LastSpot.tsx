import { DemoSavings } from "../components/DemoSavings"
import { EnterWallet } from '../components/EnterWallet'
import { useEffect } from 'react'
import type { Go } from '../App'
import { sizeText, useOnSheet } from '../components/Basics'
import { Board, Count, Fold } from '../components/Board'
import { FitTold } from '../components/FitTold'
import { Fitted } from '../components/Fitted'
import { OpenKnown } from '../components/OpenKnown'
import { Progress } from '../components/Progress'
import { Share } from '../components/Share'
import { Trip, useCutPlace } from '../components/Trip'
import { Trouble } from '../components/Trouble'
import { Unanswered } from '../components/Unanswered'
import { Uses } from '../components/Uses'
import { Tell, Viewer } from '../components/Viewer'
import { WhoHolds } from '../components/WhoHolds'
import { TxLink } from '../components/TxLink'
import { fitFor, letterOf } from '../data/fit'
import { ANNA_COST, ANNA_WORK, LESS_TOGETHER, WHOLE, WHOLE_WORKED } from '../data/gain'
import { allOffers } from '../data/offers'
import { carried } from '../data/plan'
import { SHOPS } from '../data/shops'
import { useKeepFocus } from '../focus'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { DELIVERY_DAYS, EMILY, EMILY_ALONE, EMILY_DEAL, EMILY_DEPOSIT, EMILY_REFUND, ON_SHEET, OPEN_DAYS, PIECES, snapshot } from '../purchase/demo'
import { inWallet } from '../purchase/doing'
import { withFee } from '../purchase/money'
import { network } from '../stellar/network'
import { buyAgain, useStore } from '../store'
import { useVisit } from '../visit'

const BEFORE = snapshot(false)
const AFTER = snapshot(true)
const OFFER = allOffers([]).find((offer) => offer.kind === 'spot')!
const SHOP = SHOPS.find(({ id }) => id === OFFER.shop)!

/** The scene of the demo: Emily's piece fills the sheet and everyone's price drops. */
export function LastSpot({ go }: { go: Go }) {
  const { t, amount } = useLanguage()
  const names = useOnSheet()
  const { step, visit } = useStore()
  const cutPlace = useCutPlace()
  const { real, prepared, busy, doing, problem, account, wallet, needsWallet, fingerprint, arrive, enter, advance, ask } = useVisit()
  // Also when another order starts on this same screen.
  useEffect(arrive, [step === 'none'])
  useEffect(() => { if (step === 'deposited') scrollTo(0, 0) }, [step])
  const joined = step !== 'none'
  const title = useKeepFocus<HTMLHeadingElement>(busy ? 'busy' : `${joined} ${prepared} ${problem}`)
  const now = joined ? AFTER : BEFORE
  // The pieces somebody brought from Cut, drawn on the open place. Once the spot is taken there is no place to look at.
  const plan = carried()
  const fit = plan && fitFor(plan, OFFER, undefined, step)
  const mine = (fit?.placed ?? []).map((one) => ({ ...one, piece: PIECES.length + one.piece }))
  return (
    <article className={`path last-spot ${joined ? 'complete' : ''}`}>
      <div className="top" aria-live="polite">
        <button className="back" aria-label={t('back')} onClick={() => go('home')}>←</button>
        <h1 ref={title} tabIndex={-1}>{t(joined ? 'sheetComplete' : 'lastSpot')}</h1>
        {joined ? <p className="lead"><Fitted /> {t('droppedForAll')}</p> : (
          <p className="lead">
            <small>{t('pathPiece')} · {sizeText(PIECES[EMILY]!)}</small> <b className="price">{amount(EMILY_DEAL.cost)}</b>
          </p>
        )}
      </div>
      <Board
        placed={[...PIECES, ...mine]}
        label={({ piece }) => (piece >= PIECES.length ? letterOf(plan!, piece - PIECES.length) : names[piece] ?? (mine.length ? '' : t(joined ? 'you' : 'freeSpot')))}
        className={({ piece }) => (piece >= PIECES.length ? 'mine' : piece !== EMILY ? '' : joined ? 'arrives' : 'open')}
      />
      {/* Apart from the title and the drawing, so that the next step can stay in view along all of it. */}
      <div className="side">
        {/* The prices come first: on a phone they are all seen without scrolling, before and after the drop. */}
        {/* On a phone the rows are not laid out as a table, so each part says what it is. */}
        <table role="table">
          <caption>{t('whoPays')} · {t('testMoney')}</caption>
          <tbody role="rowgroup">
            {ON_SHEET.map((who, i) => (
              <tr role="row" key={who} data-testid={who}>
                <th role="rowheader" scope="row">{names[i]} · {sizeText(PIECES[i]!)}</th>
                {/* Until the sheet is full, their part of it is not sold either. */}
                <td role="cell">{joined ? <b>{amount(AFTER.seats[i]!.deal.cost)}</b> : <span>{t('waits')}</span>}</td>
              </tr>
            ))}
            <tr role="row" data-testid="emily">
              <th role="rowheader" scope="row">{t('you')} · {sizeText(PIECES[EMILY]!)}</th>
              <td role="cell"><small>{t('aloneYou', { price: amount(EMILY_ALONE) })}</small> <b>{amount(EMILY_DEAL.cost)}</b></td>
            </tr>
          </tbody>
        </table>
        <Fold key={joined ? 'after' : 'before'} title={t(joined ? 'volumeTitle' : 'volumeBefore')}>
          {!joined && <p className="terms">{t('volumeContext')}</p>}
          <Count full={joined} />
          <table className="whole-orders" aria-label={t('wholeOrders')}>
            <tbody>
              {now.orders.map((order, i) => (
                <tr role="row" key={order.who} data-testid={order.who}>
                  <th role="rowheader" scope="row">{t(order.who as TextKey)}</th>
                  <td role="cell">{joined && <s>{amount(BEFORE.orders[i]!.deal.cost)}</s>} <b>{amount(order.deal.cost)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
          {joined && <p className="terms" data-testid="together">{t('lessTogether', { saved: amount(LESS_TOGETHER) })}</p>}
          {joined ? <p className="terms">{t('volumeContext')}</p> : <p className="terms" data-testid="step">{t('lastSpotStep', { now: amount(withFee(BEFORE.price)), next: amount(withFee(AFTER.price)), two: amount(BEFORE.orders[0]!.deal.cost), twoNext: amount(AFTER.orders[0]!.deal.cost) })}</p>}
        </Fold>
        {!joined && <DemoSavings />}
        {fit && <FitTold state={fit.state} drawn={mine.length > 0} />}
        {/* Who says so. After her deposit the page asks the contract for the price, and stops if it is another (stellar/visit.ts). */}
        {joined && (
          <p className="terms" data-testid="who-says">
            {t(real ? 'priceFromContract' : 'priceFromPage', { price: amount(withFee(AFTER.price)) })}
            {' '}<TxLink hash={visit?.links.deposited}>{t('proofDeposited')}</TxLink>
          </p>
        )}
        {joined && <p className="terms" data-testid="largest">{t('largestPiece', { cost: amount(ANNA_COST), work: amount(ANNA_WORK), whole: amount(WHOLE), worked: amount(WHOLE_WORKED) })}</p>}

        {joined ? (
          <>
            <button className="cta wide" onClick={() => go('purchase')}>{t('seeMyPurchase')}</button>
            {(step === 'picked' || step === 'returned') && <button className="outline wide" onClick={() => { buyAgain(); scrollTo(0, 0) }}>{t('again')}</button>}
          </>
        ) : (
          <>
            {network?.network === 'testnet' && !busy && !prepared && <button className="outline wide" onClick={() => go('exact')}>{t('exactOrder')}</button>}
            <dl className="sums" data-testid="deposit">
              <div><dt>{t('pathDeposit')}</dt><dd>{amount(EMILY_DEPOSIT)}</dd></div>
              <div><dt>{t('pathBack')}</dt><dd>{amount(EMILY_REFUND)}</dd></div>
            </dl>
            {/* While the wallet waits for the person, the network is not what is slow. */}
            <Trouble problem={problem} busy={busy && !inWallet(doing)} failed={prepared ? 'notSent' : 'notPrepared'} />
            <Unanswered purchase={visit?.id} busy={busy} ask={ask} />
            {real && <Progress doing={doing} />}
            {prepared && needsWallet ? <EnterWallet resume /> : prepared || busy ? (
              <button className="cta wide" disabled={busy} onClick={() => advance('deposited')}>
                {busy ? t('caseRunning') : t('deposit', { deposit: amount(EMILY_DEPOSIT) })}
              </button>
            ) : (
              <>
                {/* The way that asks for nothing goes first. Whoever already has an account goes on with it. Both share one row, so that both stay in view. */}
                {/* The wallet is already open. Setting up the order is a tap of its own, so the wallet can show its window right then. */}
                {wallet && !needsWallet && <button className="cta wide" onClick={() => enter('wallet')}>{t('walletSetUp')}</button>}
                {wallet && !needsWallet && <small className="notice">{t('walletOpened')}</small>}
                <div className="ways">
                  {!account && <button className={wallet ? 'outline' : 'cta'} onClick={() => enter('trial')}>{t('enterTrial')}</button>}
                  {fingerprint && <button className={account ? 'cta' : 'outline'} onClick={() => enter('fingerprint')}>{t(!account ? 'enterStellarAccount' : problem ? 'retry' : 'enterAsEmily')}</button>}
                </div>
                {fingerprint && !account && <small className="notice">{t('fingerprintHelp')}</small>}
                {/* Under the two ways, on a line of its own, for who already has a wallet. */}
                {!account && <EnterWallet />}
                <OpenKnown join />
              </>
            )}
          </>
        )}
        {!joined && <p className="terms" data-testid="safe">{t(network ? 'pathSafe' : 'pathSafeSim', { deposit: amount(EMILY_DEPOSIT) })}</p>}
        {account && <small className="notice">{t('approveHelp')}</small>}
        {wallet && prepared && <small className="notice">{t('walletApproveHelp')}</small>}
        <WhoHolds />
        <Fold title={t('pathWhy')}>
          <p className="terms" data-testid="rule">{t('lastSpotRule')}</p>
          {/* What she does not take home. */}
          <p className="terms" data-testid="no-leftover">{t('lastSpotNoLeftover')}</p>
          <p className="terms">{t('cutIncluded')}</p>
        </Fold>
        {!joined && (
          <>
            <Fold title={t('pathTerm')}>
              <p className="terms">{t('beforeDeposit', { deposit: amount(EMILY_DEPOSIT), cost: amount(EMILY_DEAL.cost), refund: amount(EMILY_REFUND) })}</p>
              <p className="terms" data-testid="term">{t(network ? 'lastSpotTerm' : 'lastSpotTermSim', { open: OPEN_DAYS, delivery: DELIVERY_DAYS })}</p>
            </Fold>
            <Fold title={t('pathTrip')}><Trip bare shop={SHOP} cost={EMILY_DEAL.cost} missing={1} mine /></Fold>
          </>
        )}
        <Fold title={t('pathLook')}>
          <Viewer offer={OFFER} />
          <Tell material={OFFER.material} />
          <Uses offer={OFFER} go={go} />
        </Fold>
        <Share />
        <div className="actions">
          <button className="small" onClick={() => go('shared-quote')}>{t('quoteExample')}</button>
          <button className="small" onClick={() => go('what-if')}>{t('whatIfTitle')}</button>
          <button className="small" onClick={() => go('seller')}>{t('sellerSee')}</button>
          <button className="small" onClick={() => go('agent')}>{t('agentTitle')}</button>
          {network && <button className="small" onClick={() => go('happened/reference')}>{t('storySeeReference')}</button>}
        </div>
        <small className="notice">{SHOP.name} · {cutPlace(SHOP)}</small>
        <small className="notice"><b>{t('example')}</b> · {t('shopsMadeUp')} {t('automatic')}.{real && ` ${t('onStellar')}.`}</small>
      </div>
    </article>
  )
}
