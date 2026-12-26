import { useState } from 'react'
import { TRIP_MAX, tripOf } from '../data/compare'
import { useLanguage } from '../i18n'
import { PASS_EXAMPLE, PASS_MAX, passCost, passPrice } from '../layout/cuts'
import { coverage, type Piece, type Placed, type Size } from '../layout/pack'
import { money, type Money } from '../purchase/money'
import { Line, useSheetText } from './Basics'

/** What a workshop charges for cutting, as the person typed it. */
export function useCuttingCost(kept?: { price: string; fixed: string }) {
  /** For one pass of the saw. */
  const [price, setPrice] = useState(kept?.price ?? PASS_EXAMPLE)
  /** Once for the job. Empty until somebody has one. */
  const [fixed, setFixed] = useState(kept?.fixed ?? '')
  const rate = passPrice(price)
  // Any sum, read like the other optional one of the page.
  const once = tripOf(fixed)
  /** What this many passes cost before the service, or 0 when the page cannot tell. */
  const of = (count: number | null | undefined): Money => (rate !== undefined && once !== 'bad' && typeof count === 'number' ? rate * BigInt(count) + (once ?? 0n) : 0n)
  return { price, setPrice, fixed, setFixed, rate, once, of }
}

/** The passes of the saw of a plan and of the one next to it. No number when no order of straight cuts makes the plan. */
interface Cuts { mine: number | null; without: number | null; tried: boolean; other?: { passes: number; pieces: Piece[]; placed: Placed[] } }

/** What cutting a plan would cost. The price behind it, and how many cuts it takes, open only for whoever wants to change it. */
export function Passes({ material, cuts, used, usedWithout, sheet, cost, onUse }: {
  material: string
  cuts: Cuts
  /** How much of the sheet the plan covers, and without its spare piece. */
  used: number; usedWithout?: number
  sheet: Size
  cost: ReturnType<typeof useCuttingCost>
  onUse: (pieces: Piece[]) => void
}) {
  const { t, percent, amount } = useLanguage()
  const say = useSheetText(material)
  const { price, setPrice, fixed, setFixed, rate, once } = cost
  /** Until somebody types what their workshop charges, the amount is made up and says so. */
  const example = rate === money(PASS_EXAMPLE) && !once
  const plans = [
    { label: t('planNow'), n: cuts.mine, used },
    ...(usedWithout === undefined ? [] : [{ label: t('planNoSpare'), n: cuts.without, used: usedWithout }]),
    ...(cuts.other ? [{ label: t('planOther'), n: cuts.other.passes, used: coverage(cuts.other.placed, sheet) }] : []),
  ]
  const many = plans.length > 1
  /** What cutting a plan would cost. Without a number of cuts there is no amount. */
  const told = (n: number) => (rate === undefined || once === 'bad' ? t('sumNoCutting')
    : example ? t('passesExample', { price: amount(passCost(rate, n)) }) : amount(passCost(rate, n, once)))
  return (
    <div className="box passes" data-testid="passes">
      <div className="told" aria-live="polite" id="pass-told">
        {many && <b>{t('passesTitle')}</b>}
        {plans.map(({ label, n }) => (
          <div className="pass-plan" key={label}>
            {n === null ? <>{many && <span>{label}</span>}<span>{t('passesNone')}</span></> : <Line label={many ? label : t('passesTitle')}>{told(n)}</Line>}
          </div>
        ))}
        {rate === undefined && <p className="warn">{t('passBad', { max: PASS_MAX })}</p>}
        {once === 'bad' && <p className="warn">{t('tripBad', { max: TRIP_MAX })}</p>}
      </div>
      {cuts.other && <button className="small" onClick={() => onUse(cuts.other!.pieces)}>{t('useOrder')}</button>}
      <details>
        <summary>{t('passesChange')}</summary>
        <div className="told">
          <label>{t('passPrice')}
            <input
              type="number" inputMode="decimal" min={0} max={PASS_MAX} step="0.01" value={price}
              aria-invalid={rate === undefined || undefined} aria-describedby="pass-told pass-example"
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          <small id="pass-example">{t('passExample', { price: amount(money(PASS_EXAMPLE)) })}</small>
          <label>{t('passFixed')}
            <input
              type="number" inputMode="decimal" min={0} max={TRIP_MAX} step="0.01" value={fixed}
              aria-invalid={once === 'bad' || undefined} aria-describedby="pass-told pass-fixed"
              onChange={(e) => setFixed(e.target.value)}
            />
          </label>
          <small id="pass-fixed">{t('passFixedNote')}</small>
          {plans.map(({ label, n, used }) => n !== null && <small className="pass-count" key={label}>{label}: {say(n === 1 ? 'passesOne' : 'passesLine', { n, used: percent(used) })}</small>)}
          <small>{t('passWhat')}</small>
          {cuts.tried && !cuts.other && cuts.mine !== null && <small>{t('passesSame')}</small>}
          <small>{t('passesNote')}</small>
        </div>
      </details>
    </div>
  )
}
