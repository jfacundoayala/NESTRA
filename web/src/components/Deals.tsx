import { useState } from 'react'
import type { Go } from '../App'
import { GROUPS } from '../data/groups'
import { thickOf } from '../data/mine'
import { useKeepFocus } from '../focus'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { dealsOf, STANDINGS, underWay, type Deal, type Standing } from '../purchase/standing'
import { forget, useStore } from '../store'
import { Line } from './Basics'
import { Head, lookOf, Nothing, Photo, Switch, useShortName } from './Mine'
import { unitsOf } from './OfferCard'
import { TxLink } from './TxLink'
import { Window } from './Window'

const FILTER: Record<Standing, TextKey> = { pending: 'minePendings', done: 'mineDones', cancelled: 'mineCancelleds', back: 'mineBacks', claim: 'mineClaims' }
const IS: Record<Standing, TextKey> = { pending: 'mineIsPending', done: 'mineIsDone', cancelled: 'mineIsCancelled', back: 'mineIsBack', claim: 'mineIsClaim' }

/** What this browser bought, the newest first. Nothing in it is an example of ours. */
export function Deals({ go }: { go: Go }) {
  const { t, amount } = useLanguage()
  const store = useStore()
  const { step, history } = store
  const short = useShortName()
  const [only, setOnly] = useState<Standing | 'all'>('all')
  const [open, setOpen] = useState<string>()
  const [asking, setAsking] = useState(false)
  const [cleared, setCleared] = useState(false)
  const ask = useKeepFocus<HTMLDivElement>(`${asking} ${history.length > 0}`)
  const deals = dealsOf(store)
  const head = useKeepFocus<HTMLHeadingElement>(deals.length)
  const shown = deals.filter(({ standing }) => only === 'all' || standing === only)
  const one = deals.find(({ key }) => key === open)
  return (
    <>
      {deals.length > 0 ? (
        <>
          <Head title={t('mineYourPurchases')} at={head}>
            <Switch label={t('historyFilter')} value={only} onChange={setOnly} options={[['all', t('mineAll')], ...STANDINGS.map((id) => [id, t(FILTER[id])] as const)]} />
          </Head>
          {shown.length > 0 ? (
            <ul className="records" data-testid="history">
              {shown.map((deal) => (
                <li key={deal.key}>
                  <Photo src={lookOf(deal.material)} />
                  <h3>{short(deal.material)} <small>{thickOf(deal.material)} mm</small></h3>
                  <span className="of">{t(IS[deal.standing])}<small>{t(deal.bought?.purchase === undefined ? 'mineSimulated' : 'mineTestnet')}</small></span>
                  <b className="money">{amount(deal.amount)}</b>
                  <button className="outline" aria-label={`${t('mineDetail')}: ${short(deal.material)}, ${t(IS[deal.standing])}`} onClick={() => setOpen(deal.key)}>{t('mineDetail')}</button>
                </li>
              ))}
            </ul>
          ) : <p className="none" role="status">{t('historyNone')} <button className="link" onClick={() => setOnly('all')}>{t('mineShowAll')}</button></p>}
        </>
      ) : (
        <Nothing src={lookOf('mdf')} title={t('mineNoPurchases')} text={t('mineNoPurchasesText')}>
          <button className="cta" onClick={() => go('last-spot')}>{t('enterAsEmily')}</button>
        </Nothing>
      )}
      {/* The question is asked in the page, and the keyboard is taken to it. */}
      <div className="told" aria-live="polite" ref={ask} tabIndex={-1}>
        {/* The focus lands here after clearing, so it must say what happened. */}
        {cleared && !history.length && <span>{t('historyCleared')}</span>}
        {history.length > 0 && (asking ? (
          <div className="mine-strip ask">
            <p>{t('historyClearAsk')}{underWay(step) !== undefined && ` ${t('historyClearKeeps')}`}</p>
            <button className="outline" onClick={() => { forget(); setAsking(false); setOnly('all'); setCleared(true) }}>{t('historyClearYes')}</button>
            <button className="link" onClick={() => setAsking(false)}>{t('historyClearNo')}</button>
          </div>
        ) : <button className="link" onClick={() => setAsking(true)}>{t('historyClear')}</button>)}
      </div>
      {one && <Detail deal={one} onClose={() => setOpen(undefined)} go={go} />}
    </>
  )
}

/** One purchase: how it stands, its receipt and where it goes on. */
function Detail({ deal: { material, amount: money, standing, now, bought, order }, onClose, go }: { deal: Deal; onClose: () => void; go: Go }) {
  const { t, pick, amount } = useLanguage()
  const { step, update } = useStore()
  const short = useShortName()
  const group = order && GROUPS.find(({ id }) => id === order.group)
  const real = bought?.purchase !== undefined
  return (
    <Window narrow title={short(material)} onClose={onClose}>
      <div className="receipt" data-testid="receipt">
        <small>{t(real ? 'onStellar' : 'historySimulated')}{real && '.'}</small>
        <Line label={t('mineState')}>{t(IS[standing])}</Line>
        <Line label={t(order ? 'mineDeposit' : 'historyAmount')}>{amount(money)}</Line>
        {real && <Line label={t('mineNumber')}>{bought.purchase}</Line>}
        {group && <Line label={t('mineGroup')}>{pick(group.title)}</Line>}
        {group && <Line label={t('mineUnits')}>{order.units === 1 ? t('mineUnitsOne', { one: t(unitsOf(group)[1]) }) : t('mineUnitsMany', { n: order.units, units: t(unitsOf(group)[0]) })}</Line>}
        {now && step === 'undone' && <p>{t('mineCancelledWaits')}</p>}
        <TxLink hash={bought?.hash}>{t('historyTx')}</TxLink>
        <div className="ends">
          {now && <button className={underWay(step) === undefined ? 'outline' : 'cta'} onClick={() => go('purchase')}>{t('mineGoPurchase')}</button>}
          {/* Its steps can be read again while it is the one in this browser. */}
          {now && step === 'picked' && <button className="outline" onClick={() => go('happened')}>{t('happenedTitle')}</button>}
          {bought?.sheet && <button className="outline" onClick={() => go(`sheet/${bought.sheet!}`)}>{t('mineSeeSheet')}</button>}
          {order && <button className="outline" onClick={() => go(`bulk/${order.group}`)}>{t('mineSeeGroup')}</button>}
          {order && <button className="link" onClick={() => { onClose(); update(({ groupOrders }) => ({ groupOrders: groupOrders.filter((one) => one.group !== order.group || one.at !== order.at) })) }}>{t('mineLeaveGroup')}</button>}
        </div>
      </div>
    </Window>
  )
}
