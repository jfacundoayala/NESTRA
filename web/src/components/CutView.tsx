import { useState, type CSSProperties } from 'react'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { GAP, type Placed, type Size } from '../layout/pack'
import { SheetPlan } from './SheetPlan'
import { useLength, type Length } from './units'

/** A measure with its line, as on a drawing for a workshop. From and to are in percent of the side it goes along. */
const Measure = ({ side, from = 0, to = 100, children }: { side: 'top' | 'left' | 'bottom' | 'right'; from?: number; to?: number; children: string }) => (
  <span className={`measure ${side}`} style={{ '--from': `${from}%`, '--long': `${to - from}%` } as CSSProperties}><i>{children}</i></span>
)

/** What somebody else has on the same sheet. */
export interface Other { name: string; placed: Placed[] }
/** The numbers of the others start here, far from the ones of the pieces of the list. */
const OTHERS = 100

/**
 * The plan of Cut as a workshop would draw it: the sheet with its measures, the pieces in their own material
 * and the one the person chose with a line around it. Screen by Lucía Paz.
 */
export function CutView({ title, placed, others = [], sheet, material, surface, unit, label, chosen, onChoose }: {
  title: string
  placed: Placed[]; others?: Other[]; sheet: Size; material: string; surface?: string; unit: Length
  label: (piece: number) => string
  /** The piece of the list that is being looked at. Its copies are the same piece. */
  chosen: number
  onChoose: (piece: number) => void
}) {
  const { t } = useLanguage()
  const { say, size } = useLength(unit)
  const [looks, setLooks] = useState<'planMaterial' | 'planLines'>('planMaterial')
  const [near, setNear] = useState(false)
  const mine = placed.find(({ piece }) => piece === chosen) ?? placed[0]
  const now = mine?.piece ?? chosen
  const copies = placed.filter(({ piece }) => piece === now).length
  /** Up close, the piece is the whole drawing. */
  const close = near && mine
  const all = [...placed, ...others.flatMap((one, index) => one.placed.map((place) => ({ ...place, piece: OTHERS + index })))]
  const [area, drawn] = close ? [{ w: mine.w, h: mine.h }, [{ ...mine, x: 0, y: 0 }]] : [sheet, all]
  return (
    <>
      <div className="line view-head">
        <h2>{title}</h2>
        <div role="group" aria-label={t('planAs')} className="choice">
          {(['planMaterial', 'planLines'] satisfies TextKey[]).map((look) => <button key={look} aria-pressed={look === looks} onClick={() => setLooks(look)}>{t(look)}</button>)}
        </div>
      </div>
      <div className={`canvas ${looks === 'planLines' ? 'lines' : ''}`}>
        {/* A sheet that stands up is as tall as a lying one. The measures go around it and move with it. */}
        <div className="measured" style={{ aspectRatio: area.w / area.h, maxWidth: `${Math.round((380 * area.w) / area.h)}px` }}>
          <SheetPlan
            placed={drawn} sheet={area} material={material} surface={surface} textured
            label={({ piece }) => (piece < OTHERS ? label(piece) : others[piece - OTHERS]!.name)}
            className={({ piece }) => (piece >= OTHERS ? 'other' : piece === now ? 'chosen' : '')}
            onPick={close ? undefined : (piece) => { if (piece < OTHERS) onChoose(piece) }}
          />
          <span aria-hidden="true">
            <Measure side="top">{say(area.w)}</Measure>
            <Measure side="left">{say(area.h)}</Measure>
            {!close && mine && <Measure side="bottom" from={(mine.x / area.w) * 100} to={((mine.x + mine.w) / area.w) * 100}>{say(mine.w)}</Measure>}
            {!close && mine && <Measure side="right" from={(mine.y / area.h) * 100} to={((mine.y + mine.h) / area.h) * 100}>{say(mine.h)}</Measure>}
          </span>
        </div>
      </div>
      <div className="line view-foot">
        <small>{t('planNote', { gap: say(GAP), unit })}</small>
        {mine && (
          <div className="actions">
            <span><b>{label(now)} · {size(mine)}</b>{copies > 1 && <small> × {copies}</small>}</span>
            <button className="outline" aria-pressed={near} onClick={() => setNear(!near)}>{t(near ? 'planAll' : 'planNear')}</button>
          </div>
        )}
      </div>
    </>
  )
}
