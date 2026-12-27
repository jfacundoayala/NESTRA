import type { ReactNode } from 'react'
import { WHOLE_MAX, wholePrice, type Told } from '../data/company'
import { isSoft } from '../data/offers'
import { useLanguage } from '../i18n'
import type { Placed } from '../layout/pack'
import { Line, useOnSheet } from './Basics'
import { useLength, type Length } from './units'

/** The price of a whole sheet at their shop. Until they type it, it is an example and says so. */
export function WholePrice({ material, value, typed, onChange }: { material: string; value: string; typed: boolean; onChange: (text: string) => void }) {
  const { t } = useLanguage()
  const bad = wholePrice(value) === undefined
  return (
    <div className="whole">
      <label className="line">{t(isSoft(material) ? 'cutWholeSoft' : 'cutWhole')}
        <input type="number" inputMode="decimal" min={0.01} max={WHOLE_MAX} step="0.01" value={value} aria-invalid={bad || undefined} aria-describedby="whole-note" onChange={(e) => onChange(e.target.value)} />
      </label>
      <small id="whole-note" className={bad ? 'warn' : undefined}>{bad ? t('cutWholeBad', { max: WHOLE_MAX }) : t(typed ? 'cutWholeYours' : 'cutWholeExample')}</small>
    </div>
  )
}

/** What a plan would cost with other people on the sheet. The people are an example and can come and go. */
export function CutCosts({ material, told, others, room, on, unit, price, onPeople, children }: {
  material: string
  /** Nothing while the price is not one. */
  told?: Told
  /** What each example person would have, whether they are on the sheet or not. */
  others: Placed[][]
  /** They take the space that is left. Without it, pieces of the plan. */
  room: boolean
  on: boolean[]
  unit: Length
  price: { value: string; typed: boolean; onChange: (text: string) => void }
  onPeople: (on: boolean[]) => void
  children: ReactNode
}) {
  const { t, amount, percent } = useLanguage()
  const { size } = useLength(unit)
  const names = useOnSheet()
  const there = others.flatMap((_, index) => (on[index] ? [names[index]!] : []))
  return (
    <>
      <WholePrice material={material} {...price} />
      <div className="your-part" data-testid="your-part" aria-live="polite">
        <span>{t('cutPart')}</span>
        <b className="big">{told ? amount(told.part) : t('sumNoCutting')}</b>
        {told && told.less > 0 && <strong>{t('cutLess', { saved: amount(told.alone - told.part), less: told.less })}</strong>}
        {told && <small>{told.people > 1 ? t('cutLessWhat', { alone: amount(told.alone) }) : t('cutAloneNow')}</small>}
      </div>
      <h3>{t('cutSimulate')}</h3>
      {others.map((pieces, index) => (
        <button key={index} className="guest" aria-pressed={!!on[index]} onClick={() => onPeople(names.map((_, one) => (one === index ? !on[one] : !!on[one])))}>
          <b>{names[index]}</b><span>{pieces.map(size).join(' + ')}</span><i>{t(on[index] ? 'cutTake' : 'cutAdd')}</i>
        </button>
      ))}
      <small className="soft">
        {!others.length ? t('cutNobody') : t(told && !told.cutting ? 'cutPeopleNoCut' : 'cutPeople', { names: names.slice(0, others.length).join(t('cutAnd')) })}
        {others.length > 0 && !room && ` ${t('cutTheirs')}`}
      </small>
      <details>
        <summary>{t('cutSplit')}</summary>
        <div className="told">
          <small>{t('cutSplitWhat')}</small>
          {told && told.people > 1 && [t('you'), ...there].map((who, index) => <Line key={who} label={who}>{percent(told.shares[index]!)}</Line>)}
          {told && <Line label={t('cutCuts')}>{told.cuts ?? t('sumNoCutting')}</Line>}
          {told && told.cutting > 0n && <Line label={t('cutCutting')}>{amount(told.cutting)}</Line>}
          {children}
        </div>
      </details>
    </>
  )
}
