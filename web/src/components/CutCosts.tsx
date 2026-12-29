import { useState, type ReactNode } from 'react'
import { WHOLE_MAX, wholePrice, type Told } from '../data/company'
import { isSoft } from '../data/offers'
import { useLanguage } from '../i18n'
import type { Placed } from '../layout/pack'
import { Line, useOnSheet, useSheetText } from './Basics'
import { PickMine, useNamed, type useSplit } from './OwnSheet'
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
export function CutCosts({ offer, material, split, told, others, room, on, unit, price, onPeople, children }: {
  material: string
  offer?: ReactNode
  /** Which pieces are theirs. */
  split: ReturnType<typeof useSplit>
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
  const say = useSheetText(material)
  const named = useNamed()
  const [changing, change] = useState(false)
  const { pieces: all, mine } = split
  const yours = named(mine.map((index) => all[index]!.label))
  const taken = others.map((places) => named(all.flatMap(({ label }, index) => (places.includes(split.placed[index]!) ? [label] : []))))
  const guests = names.flatMap((name, index) => (!room && taken[index] && on[index] ? [t('cutGuest', { name, pieces: taken[index] })] : []))
  const untaken = room ? [] : taken.filter((_, index) => !on[index])
  const there = others.flatMap((_, index) => (on[index] ? [names[index]!] : []))
  return (
    <>
      {/* Whose each piece is goes before what it costs. */}
      {all.length > 1 && (
        <div className="whose" data-testid="whose">
          <p aria-live="polite">
            {!mine.length ? t('cutPickOne') : t(mine.length > 1 ? 'cutYoursMany' : 'cutYours', { pieces: yours })}
            {guests.length > 0 && ` ${t('cutGuests', { who: named(guests) })}`}
            {untaken.length > 0 && ` ${t(untaken.length > 1 ? 'cutUntakenMany' : 'cutUntaken', { pieces: named(untaken) })}`}
          </p>
          <button className="text" aria-expanded={changing} onClick={() => change(!changing)}>{t(changing ? 'cutChangeDone' : 'cutChange')}</button>
          {changing && <PickMine split={split} />}
        </div>
      )}
      {offer ? <>{offer}<details><summary>{say('costShare')}</summary>{children}</details></> : <>
      <WholePrice material={material} {...price} />
      <div className="your-part" data-testid="your-part" aria-live="polite">
        <span>{t('cutPart')}</span>
        <b className="big">{told ? amount(told.part) : t('sumNoCutting')}</b>
        {told && told.less > 0 && <strong>{t('cutLess', { pieces: t(mine.length + untaken.length > 1 ? 'cutThePieces' : 'cutThePiece', { pieces: named([...mine.map((index) => all[index]!.label), ...untaken]) }), saved: amount(told.alone - told.part), less: told.less })}</strong>}
        {told && <small>{told.people > 1 ? t('cutLessWhat', { alone: amount(told.alone) }) : t('cutAloneNow')}</small>}
      </div>
      {others.length > 0 && <h3>{t('cutSimulate')}</h3>}
      {others.map((pieces, index) => (
        <button key={index} className="guest" aria-pressed={!!on[index]} onClick={() => onPeople(names.map((_, one) => (one === index ? !on[one] : !!on[one])))}>
          <b>{names[index]}</b><span>{pieces.map(size).join(' + ')}</span><i>{t(on[index] ? 'cutTake' : 'cutAdd')}</i>
        </button>
      ))}
      <small className="soft">
        {!others.length ? mine.length > 0 && say('cutNobody') : t(told && !told.cutting ? 'cutPeopleNoCut' : 'cutPeople', { names: names.slice(0, others.length).join(t('cutAnd')) })}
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
      </>}
    </>
  )
}
