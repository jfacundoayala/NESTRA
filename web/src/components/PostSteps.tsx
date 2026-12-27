import { useEffect, useRef, useState } from 'react'
import { TRAITS } from '../data/browse'
import { keepWriting, keptWriting, type Writing } from '../data/kept'
import { leftoverOf } from '../data/leftover'
import { offcutPhoto } from '../data/looks'
import { HAND_OVER, isMaterial, sale, sampleOf, STATES } from '../data/offers'
import { FILE_MAX, hasRoom, PHOTO_TYPES, PHOTOS_MAX, shrink, wrongFile } from '../data/photos'
import { keptDraft } from '../data/plan'
import { TELL } from '../data/tell'
import { thickOf } from '../data/view'
import { useLanguage } from '../i18n'
import { money } from '../purchase/money'
import { useStore, type Post } from '../store'
import { Line, MaterialField, NumberField, sizeText, useMaterialName } from './Basics'
import { HANDOVER, useWindowTitle } from './Piece'
import { Window } from './Window'

const STEPS = ['postStep1', 'postStep2', 'postStep3'] as const
const TITLES = ['postShow', 'postLike', 'postPrice'] as const

/** What a piece brought from another screen fills in. It starts as something to give away, as it was offered there. */
const fresh = (draft?: Pick<Post, 'material'> & { w?: number; h?: number }): Writing => {
  const material = draft && isMaterial(draft.material) ? draft.material : 'eucalyptus'
  return { step: 0, material, w: draft?.w ?? 400, h: draft?.h ?? 250, mm: thickOf(material) ?? 1, sale: !draft, price: 10, photos: [], finish: '', state: 'unused', flaws: '', city: '', handover: 'pickup' }
}

/** A leftover piece in three steps, with how it will look next to them. Nothing of it leaves this browser. */
export function PostSteps({ onClose, onPosted }: { onClose: () => void; onPosted: (id: string) => void }) {
  const { t, pick, amount } = useLanguage()
  const { draft, update } = useStore()
  const nameOf = useMaterialName()
  // Half a post waits here while somebody looks at something else. A piece just brought from another screen goes first.
  const [now, setNow] = useState<Writing>(() => (draft ? fresh(draft) : keptWriting() ?? fresh()))
  const [wrong, setWrong] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [noCity, setNoCity] = useState(false)
  const change = (part: Partial<Writing> | ((now: Writing) => Partial<Writing>)) => setNow((was) => ({ ...was, ...(typeof part === 'function' ? part(was) : part) }))
  useEffect(() => keepWriting(now), [now])
  useEffect(() => { if (draft) update({ draft: undefined }) }, [])
  const title = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const { step, material, w, h, mm, photos, city, handover } = now
  const first = useRef(step)
  useEffect(() => { if (first.current !== step) { first.current = step; title.current?.focus({ preventScroll: true }); form.current?.closest('dialog')?.scrollTo({ top: 0 }) } }, [step])
  useWindowTitle(t('postTitle'))
  const setMaterial = (material: string) => change({ material, mm: thickOf(material) ?? 1 })
  const left = useState(() => { const plan = keptDraft(); const size = plan && leftoverOf(plan); return size && { material: plan.material, ...size } })[0]
  const split = now.sale ? sale(money(now.price.toFixed(2))) : HAND_OVER
  const name = nameOf(material).split(' · ')[0]!
  const state = pick(STATES.find(({ id }) => id === now.state)!.name)

  async function add(files: FileList | null) {
    if (!files?.length) return
    setBusy(true)
    const [said, small]: [string[], string[]] = [[], []]
    const room = PHOTOS_MAX - photos.length
    for (const file of files) {
      const bad = wrongFile(file)
      if (small.length === room) { said.push(t('postTooMany', { n: PHOTOS_MAX })); break }
      if (bad) said.push(t(bad, { name: file.name, max: FILE_MAX }))
      else try { small.push(await shrink(file)) } catch { said.push(t('postUnread', { name: file.name })) }
    }
    if (small.length && !hasRoom([...photos, ...small])) { said.push(t('postNoRoom')); small.length = 0 }
    if (small.length) change(({ photos }) => ({ photos: [...photos, ...small].slice(0, PHOTOS_MAX) }))
    setWrong(said)
    setBusy(false)
  }
  const publish = () => {
    if (photos.length && !hasRoom(photos)) { setWrong([t('postNoRoom')]); change({ step: 0 }); return }
    const { step: _, price, ...rest } = now
    const id = `own-${Date.now()}`
    const town = city.trim()
    const text = (one: string) => one.trim() || undefined
    update(({ posts }) => ({ posts: [...posts, { ...rest, id, city: town, place: town, price: price.toFixed(2), photos: photos.length ? photos : undefined, finish: text(now.finish), flaws: text(now.flaws) }] }))
    keepWriting(undefined)
    onPosted(id)
  }
  const next = () => {
    // The fields say what is missing in the language of the page, and the browser would say it in its own.
    const bad = [...form.current!.querySelectorAll<HTMLInputElement>('.step:not([hidden]) :is(input, select, textarea)')].filter((field) => !field.checkValidity())
    if (bad.length) return bad[0]!.focus()
    if (step === 2) publish()
    else change({ step: (step + 1) as Writing['step'] })
  }
  return (
    <Window title={t('postTitle')} onClose={onClose}>
      <div className="posting">
        <aside aria-label={t('postPreview')}>
          <small>{t('postPreview')}</small>
          <img src={photos[0] ?? sampleOf(material)} alt="" />
          <div>
            <div className="line"><b className="name">{name}</b>{step === 2 && <b className="price">{amount(split.pays)}</b>}</div>
            <small>{sizeText({ w, h })} · {mm} mm</small>
            {(step > 0 || now.finish) && <small>{[now.finish.trim(), state].filter(Boolean).join(' · ')}</small>}
            {!photos.length && <small>{t('postNoPhoto')}</small>}
            {step === 2 && <small>{[city.trim(), t(HANDOVER[handover])].filter(Boolean).join(' · ')}</small>}
          </div>
        </aside>
        <form ref={form} noValidate onSubmit={(event) => { event.preventDefault(); if (!busy) next() }}>
          <ol className="post-steps" aria-label={t('postSteps')}>
            {STEPS.map((label, i) => <li key={label} className={i <= step ? 'on' : ''} aria-current={i === step ? 'step' : undefined}>0{i + 1} {t(label)}</li>)}
          </ol>
          <h3 ref={title} tabIndex={-1}>{t(TITLES[step])}</h3>
          {/* The three steps stay in the page, so going back finds what was typed. */}
          <div className="step" hidden={step !== 0}>
            <label className={`upload ${photos.length === PHOTOS_MAX ? 'off' : ''}`}>
              <b>＋ {t('postUpload')}</b><small>{t('postUploadHint')}</small>
              <input type="file" multiple accept={PHOTO_TYPES.join()} disabled={busy || photos.length === PHOTOS_MAX} aria-label={t('postUpload')} onChange={(event) => { const { files } = event.target; void add(files).finally(() => { event.target.value = '' }) }} />
            </label>
            <div role="status" className="photo-news">{busy ? <small>{t('postReading')}</small> : wrong.map((one) => <small className="warn" key={one}>{one}</small>)}</div>
            {photos.length > 0 && (
              <ul className="photos">
                {photos.map((src, i) => (
                  <li key={src.slice(-60) + i}>
                    <button type="button" className="main" aria-pressed={i === 0} aria-label={t('postMakeMain', { n: i + 1 })} onClick={() => change({ photos: [src, ...photos.filter((_, j) => j !== i)] })}><img src={src} alt="" />{i === 0 && <span>{t('postMain')}</span>}</button>
                    <button type="button" className="drop" aria-label={t('postDrop', { n: i + 1 })} onClick={() => change({ photos: photos.filter((_, j) => j !== i) })}>×</button>
                  </li>
                ))}
              </ul>
            )}
            {!photos.length && <button type="button" className="row-button" onClick={() => change({ material: 'denim', mm: 1, w: 650, h: 420, finish: pick(['Floral estampado', 'Floral print']), photos: [offcutPhoto('floral')!] })}>{t('postTry')} <span aria-hidden="true">＋</span></button>}
            {left && <button type="button" className="row-button" onClick={() => change({ material: left.material, mm: thickOf(left.material) ?? 1, w: left.w, h: left.h })}>{t('postFromPlan', { size: sizeText(left) })} <span aria-hidden="true">→</span></button>}
            <MaterialField value={material} onChange={setMaterial} />
            <Unsure value={material} onPick={setMaterial} />
          </div>
          <div className="step" hidden={step !== 1}>
            <div className="three-of">
              <NumberField label={`${t('width')} (mm)`} value={w} onChange={(w) => change({ w })} />
              <NumberField label={`${t('height')} (mm)`} value={h} onChange={(h) => change({ h })} />
              <NumberField label={t('postThick')} value={mm} max={300} cents min={0.1} onChange={(mm) => change({ mm })} />
            </div>
            <label>{t('pieceFinish')}<input maxLength={40} value={now.finish} placeholder={t('postFinishHint')} onChange={(event) => change({ finish: event.target.value })} /></label>
            <label>{t('pieceState')}
              <select value={now.state} onChange={(event) => change({ state: event.target.value })}>{STATES.map(({ id, name }) => <option key={id} value={id}>{pick([...name])}</option>)}</select>
            </label>
            <label>{t('postFlaws')}<textarea rows={3} maxLength={160} value={now.flaws} placeholder={t('postFlawsHint')} onChange={(event) => change({ flaws: event.target.value })} /></label>
            <button type="button" className="outline" onClick={() => change({ flaws: t('postSuggested', { size: sizeText({ w, h }), state }) })}>{t('postSuggest')}</button>
            <small>{t('postCheck')}</small>
          </div>
          <div className="step" hidden={step !== 2}>
            <label>{t('howOffer')}
              <select value={now.sale ? 'sell' : 'give'} onChange={(event) => change({ sale: event.target.value === 'sell' })}>
                <option value="sell">{t('sell')}</option>
                <option value="give">{t('handOver')}</option>
              </select>
            </label>
            {now.sale && <NumberField cents label={`${t('basePrice')} (USDC)`} value={now.price} min={0.01} onChange={(price) => change({ price })} />}
            <div className="sums">
              <Line label={t(now.sale ? 'buyerPays' : 'libraryFee')}>{amount(split.pays)}</Line>
              {now.sale && <><Line label={t('youReceive')}>{amount(split.owner)}</Line><Line label={t('feeSale')}>{amount(split.pays - split.owner)}</Line></>}
            </div>
            {!now.sale && <small>{t('libraryPost')} {t('libraryFor')}</small>}
            <label>{t('postCity')}
              <input maxLength={48} required pattern=".*\S.*" autoComplete="address-level2" value={city} aria-invalid={(noCity && !city.trim()) || undefined} aria-describedby={noCity && !city.trim() ? 'post-city' : undefined} onInvalid={() => setNoCity(true)} onChange={(event) => change({ city: event.target.value })} />
              {noCity && !city.trim() && <small className="warn" id="post-city" role="status">{t('postCityMissing')}</small>}
            </label>
            <label>{t('pieceHandover')}
              <select value={handover} onChange={(event) => change({ handover: event.target.value as Writing['handover'] })}>{Object.entries(HANDOVER).map(([id, key]) => <option key={id} value={id}>{t(key)}</option>)}</select>
            </label>
            <small>{t('postReview')}</small>
          </div>
          <div className="do">
            <button type="button" className="outline" onClick={() => (step ? change({ step: (step - 1) as Writing['step'] }) : onClose())}>{t(step ? 'back' : 'postCancel')}</button>
            <button className="cta" disabled={busy}>{t(step === 2 ? 'postDone' : 'postNext')}</button>
          </div>
          <small className="only-here">{t('postOnlyHere')}</small>
        </form>
      </div>
    </Window>
  )
}

/** For somebody who does not know what they have: what they can see of it, and the materials it may be. */
function Unsure({ value, onPick }: { value: string; onPick: (material: string) => void }) {
  const { t, pick } = useLanguage()
  const name = useMaterialName()
  const [seen, setSeen] = useState<number>()
  return (
    <details className="unsure">
      <summary>{t('postUnsure')}</summary>
      <div role="group" aria-label={t('postTraits')} className="traits">
        {TRAITS.map((one, i) => <button type="button" key={one.name[0]} aria-pressed={seen === i} onClick={() => setSeen(i)}>{pick(one.name)}</button>)}
      </div>
      {seen !== undefined && (
        <div className="may-be">
          {TRAITS[seen]!.of.map((id) => <button type="button" key={id} aria-pressed={value === id} onClick={() => onPick(id)}><b>{name(id).split(' · ')[0]}</b> <small>{TELL[id] && pick(TELL[id]!.face)}</small></button>)}
        </div>
      )}
      <small>{t('postTraitsNote')}</small>
    </details>
  )
}
