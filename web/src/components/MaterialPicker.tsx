import { useEffect, useRef, useState } from 'react'
import { FAMILIES } from '../data/care'
import { FINISHES, offcutPhoto, samplePhoto, surfacePhoto, type Finish } from '../data/looks'
import { calledBy, MATERIALS, sampleOf } from '../data/offers'
import { thicknessesOf } from '../data/sheets'
import { plain } from '../data/wish'
import { useLanguage } from '../i18n'

/** A material of the list, or one of them with a finish. */
export interface Look { material: string; finish?: Finish }

/** The ones people ask for the most go first, and then the rest of the list in its order. */
const FIRST: Look[] = [{ material: 'eucalyptus' }, { material: 'mdf' }, { material: 'acrylic', finish: 'acrylic-red' }, { material: 'leather' }, { material: 'denim', finish: 'floral' }]
export const LOOKS: Look[] = [...FIRST, ...MATERIALS.filter(({ id }) => !FIRST.some(({ material, finish }) => !finish && material === id)).map(({ id }) => ({ material: id }))]
const sameLook = (a: Look, b: Look) => a.material === b.material && a.finish === b.finish

export const photoOf = ({ material, finish }: Look) => samplePhoto(finish ?? material) ?? (finish ? offcutPhoto(finish) : undefined) ?? sampleOf(material)
/** What fills the drawing, as a style, when there is a picture of it seen from above. Without one the plan has its own. */
export const surfaceOf = ({ material, finish }: Look) => { const photo = surfacePhoto(finish ?? material); return photo && `url(${photo})` }

/** The name of a look without its thickness, which has a field of its own. */
export function useLookName() {
  const { pick } = useLanguage()
  return ({ material, finish }: Look) => pick(FINISHES.find(({ id }) => id === finish)?.name ?? MATERIALS.find(({ id }) => id === material)!.name).replace(/ · \d+ mm$/, '')
}
/** The thicknesses of a material as they are read: 3 · 5,5 · 18 mm. */
export function useThickness() {
  const { english } = useLanguage()
  return (...mm: number[]) => `${mm.map((n) => n.toLocaleString(english ? 'en-US' : 'es-AR')).join(' · ')}\u00a0mm`
}

const PAGE = 6
const found = (words: string, { material, finish }: Look) => {
  const called = plain(`${calledBy(material)} ${FINISHES.find(({ id }) => id === finish)?.name.join(' ') ?? ''}`)
  return plain(words).split(/\s+/).every((word) => called.includes(word))
}

/**
 * The materials with their pictures, in the place of the fields. A tap shows one on the drawing at once.
 * It stays only when they say so: the cross and Escape leave the one from before.
 */
export function MaterialPicker({ value, onLook, onUse, onCancel }: { value: Look; onLook: (look: Look) => void; onUse: () => void; onCancel: () => void }) {
  const { t, pick } = useLanguage()
  const name = useLookName()
  const thick = useThickness()
  const title = useRef<HTMLHeadingElement>(null)
  const [words, setWords] = useState('')
  const [family, setFamily] = useState('')
  // It opens where the chosen one is.
  const [page, setPage] = useState(() => Math.floor(LOOKS.findIndex((look) => sameLook(look, value)) / PAGE))
  useEffect(() => { title.current?.focus() }, [])
  // The whole page listens, because Safari gives no focus to a button that is tapped.
  useEffect(() => {
    const leave = (event: KeyboardEvent) => { if (event.key === 'Escape') onCancel() }
    document.addEventListener('keydown', leave)
    return () => document.removeEventListener('keydown', leave)
  }, [onCancel])
  const list = LOOKS.filter((look) => found(words, look) && (!family || FAMILIES[+family]!.of.includes(look.material)))
  const from = page * PAGE
  return (
    <div className="looks" role="region" aria-labelledby="looks-title">
      <div className="line"><h2 id="looks-title" ref={title} tabIndex={-1}>{t('cutPick')}</h2><button className="off" aria-label={t('cutPickClose')} onClick={onCancel}>×</button></div>
      <div className="looks-find">
        <input type="search" aria-label={t('cutPickSearch')} placeholder={t('cutPickSearch')} value={words} onChange={(e) => { setWords(e.target.value); setPage(0) }} />
        <select aria-label={t('cutPickFamily')} value={family} onChange={(e) => { setFamily(e.target.value); setPage(0) }}>
          <option value="">{t('cutPickAll')}</option>
          {FAMILIES.map((one, index) => <option key={one.name[1]} value={index}>{pick(one.name)}</option>)}
        </select>
      </div>
      <div className="looks-list">
        {list.slice(from, from + PAGE).map((look) => (
          <button key={`${look.material}${look.finish}`} aria-pressed={sameLook(look, value)} onClick={() => onLook(look)}>
            <img src={photoOf(look)} alt="" width={252} height={150} />
            <b>{name(look)}</b><small>{thick(...thicknessesOf(look.material))}</small>
          </button>
        ))}
      </div>
      <p role="status">{!list.length && t('cutPickNone')}</p>
      <div className="line looks-foot">
        <button className="outline" aria-label={t('cutPickBack')} disabled={!page} onClick={() => setPage(page - 1)}>‹</button>
        <button className="outline" aria-label={t('cutPickNext')} disabled={from + PAGE >= list.length} onClick={() => setPage(page + 1)}>›</button>
        <small>{list.length > 0 && t('cutPickPage', { from: from + 1, to: Math.min(from + PAGE, list.length), all: list.length })}</small>
        <button className="cta" onClick={onUse}>{t('cutPickUse')}</button>
      </div>
    </div>
  )
}
