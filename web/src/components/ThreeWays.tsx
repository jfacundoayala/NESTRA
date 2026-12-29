import { useRef, useState } from 'react'
import type { Go } from '../App'
import { LESS_THAN_LOOSE, LESS_THAN_WHOLE, LOOSE, SHARED, UNUSED, USED, WHOLE } from '../data/gain'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { SHEET } from '../layout/pack'
import { EMILY, EMILY_DEPOSIT, EMILY_REFUND, PIECES, snapshot } from '../purchase/demo'
import type { Money } from '../purchase/money'
import { network } from '../stellar/network'
import { buyAgain, useStore } from '../store'
import { sizeText, useOnSheet } from './Basics'
import { usePlanText } from './SheetPlan'

type Way = 'whole' | 'loose' | 'with'
const WAYS: Record<Way, { option: TextKey; name: TextKey; price: Money }> = {
  whole: { option: 'homeWhole', name: 'homeWholeName', price: WHOLE },
  loose: { option: 'homeLoose', name: 'homeLooseName', price: LOOSE },
  with: { option: 'homeWith', name: 'homeWithName', price: SHARED },
}
const HERS = PIECES[EMILY]!
const GROUP = snapshot(true).units
const part = (length: number, whole: number) => `${(length / whole) * 100}%`

/** The sheet of the demo with its real proportions. The pieces of the others leave when she does not share it. */
function Board({ way }: { way: Way }) {
  const { t } = useLanguage()
  const names = [...useOnSheet(), t('homeYours')]
  const words = usePlanText()
  const shown = way === 'with' ? PIECES : [HERS]
  const says = way === 'loose' ? words('piece', HERS, [], () => '') : words('sheet', SHEET, shown, ({ piece }) => names[piece])
  return (
    <div className={`tilted ${way}`} role="img" aria-label={says} style={{ aspectRatio: SHEET.w / SHEET.h }}>
      {PIECES.map(({ x, y, w, h, piece }) => (
        <div key={piece} className={piece === EMILY ? 'hers' : 'other'} style={{ left: part(x, SHEET.w), top: part(y, SHEET.h), width: part(w, SHEET.w), height: part(h, SHEET.h) }}>
          <span>{names[piece]}</span>
        </div>
      ))}
    </div>
  )
}

/** One piece bought in three ways, with the saving against the whole sheet first. What comes back of the deposit is told apart, because it is not a saving. */
export function ThreeWays({ go }: { go: Go }) {
  const { t, amount } = useLanguage()
  const { step } = useStore()
  const [one, two] = useOnSheet()
  const [way, choose] = useState<Way>('with')
  const shared = useRef<HTMLButtonElement>(null)
  const { name, price } = WAYS[way]
  return (
    <div className="three-ways" data-testid="ways">
      <div className="told-first">
        <h2><span>{t('homeSheet')} </span><span>{t('homeProjects')}</span></h2>
        <p>{t('homeNeed', { size: sizeText(HERS), one: one!, two: two! })}</p>
        <p>{t('homeOrder')}</p>
      </div>
      <div className="drawn">
        <div className="label">{t('homeBoard')}<i aria-hidden="true">/</i>{sizeText(way === 'loose' ? HERS : SHEET)}</div>
        <Board way={way} />
        <div className="switch" role="group" aria-label={t('homeWays')}>
          {(Object.keys(WAYS) as Way[]).map((id) => <button key={id} ref={id === 'with' ? shared : undefined} aria-pressed={id === way} onClick={() => choose(id)}>{t(WAYS[id].option)}</button>)}
        </div>
      </div>
      <div className="way-told">
        <div aria-live="polite" data-testid="way">
          <div className="label">{t(name)}</div>
          <b className="price">{amount(price)}</b>
          {way === 'with' ? (
            <>
              <p className="first"><b>{t('homeLessWhole', { percent: LESS_THAN_WHOLE.percent })}</b> {t('homeThanWhole', { whole: amount(WHOLE) })}</p>
              <p><b>{t('homeLessLoose', { less: amount(LESS_THAN_LOOSE.amount), percent: LESS_THAN_LOOSE.percent })}</b> {t('homeThanLoose', { loose: amount(LOOSE) })}</p>
              <div className="deposit" data-testid="deposit">
                <span>{t('homeDeposit')}<b>{amount(EMILY_DEPOSIT)}</b></span>
                <span>{t('homeBack')}<b>{amount(EMILY_REFUND)}</b></span>
                <small>{t('homeBackText', { n: GROUP })}</small>
              </div>
            </>
          ) : <p>{t(way === 'whole' ? 'homeWholeText' : 'homeLooseText', { used: USED, unused: UNUSED })}</p>}
        </div>
        {/* Once the spot is theirs the home no longer offers it: it leads to the order. */}
        {way === 'with' && step !== 'none' && <p className="took" data-testid="took">{t('tookLastSpot')}</p>}
        <div className="actions">
          {way !== 'with' ? <button className="cta" onClick={() => { choose('with'); shared.current?.focus() }}>{t('homeCompare')}</button>
            : step === 'none' ? <button className="cta" onClick={() => go('last-spot')}>{t(network ? 'homeTryStellar' : 'homeTrySimulation')}</button>
              : <button className="cta" onClick={() => go('purchase')}>{t('seeMyPurchase')}</button>}
          {/* The same reset as in My order, and only when that order is finished. */}
          {way === 'with' && (step === 'picked' || step === 'returned') && <button className="outline" onClick={() => { buyAgain(); go('last-spot') }}>{t('again')}</button>}
          {way === 'with' && <button className="outline" onClick={() => go('cut')}>{t('homePlan')}</button>}
        </div>
        <small className="notice">{t('homeExample')}{way === 'with' && step === 'none' && ` ${t('homeSame')}`}</small>
        <details>
          <summary>{t('homeMoney')}</summary>
          <p>{t(network ? 'homeMoneyText' : 'homeMoneySimulated')}</p>
        </details>
      </div>
    </div>
  )
}
