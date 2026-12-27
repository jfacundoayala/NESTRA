import { useState, type FormEvent } from 'react'
import type { Go } from '../App'
import { cutOf, inOrder, MAKING_STATES, materialsIn, thickOf } from '../data/mine'
import { thingPhoto } from '../data/looks'
import { MATERIALS } from '../data/offers'
import { useKeepFocus } from '../focus'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { underWay } from '../purchase/standing'
import { DEMO_MATERIAL } from '../purchase/history'
import { useStore, type Making } from '../store'
import { useMaterialName } from './Basics'
import { Head, lookOf, Nothing, Photo, Switch, useShortName } from './Mine'
import { Window } from './Window'

const STATE: Record<Making['state'], TextKey> = { idea: 'mineIdea', doing: 'mineDoing', done: 'mineDone' }
/** The ones people use most are at hand, and the rest are in a list. */
const QUICK = ['eucalyptus', 'acrylic', 'leather', 'mdf', 'denim']
const pictureOf = ({ picture, materials }: Pick<Making, 'picture' | 'materials'>) => picture ?? lookOf(materialsIn({ materials })[0] ?? 'eucalyptus')

type View = 'board' | 'list'
/** Both last while the page is open: how the projects are seen, and what was typed in a window that was closed without saving. */
let view: View = 'board'
type Form = Pick<Making, 'name' | 'state' | 'materials'> & { note: string }
const typed = new Map<string, Form>()

export function useCount() {
  const { t } = useLanguage()
  return (n: number) => (n === 0 ? t('mineCountNone') : n === 1 ? t('mineCountOne') : t('mineCount', { n }))
}

/** What the person is making, as a board or as a list. `adding` opens the window of a new one. */
export function Makings({ adding, onAdd, go }: { adding: boolean; onAdd: (open: boolean) => void; go: Go }) {
  const { t, amount } = useLanguage()
  const { makings, step } = useStore()
  const name = useMaterialName()
  const short = useShortName()
  const count = useCount()
  const [seen, setSeen] = useState(view)
  const [open, setOpen] = useState<string>()
  const [said, setSaid] = useState('')
  const head = useKeepFocus<HTMLHeadingElement>(makings.length)
  const money = underWay(step)
  const one = makings.find(({ id }) => id === open)
  const ideas = inOrder(makings).filter(({ idea }) => idea).slice(0, 3)
  const close = (what?: string) => { setOpen(undefined); onAdd(false); if (what !== undefined) setSaid(what) }
  return (
    <>
      {makings.length ? (
        <>
          <Head title={t('mineYourProjects')} said={said} at={head}>
            <Switch label={t('mineView')} value={seen} onChange={(to: View) => { view = to; setSeen(to) }} options={[['board', t('mineBoard')], ['list', t('mineList')]]} />
          </Head>
          <ul className={`makings ${seen === 'board' ? 'wall' : 'list'}`} data-testid="makings">
            {inOrder(makings).map((making) => {
              const used = materialsIn(making)
              return (
                <li key={making.id}>
                  <button onClick={() => { setSaid(''); setOpen(making.id) }}>
                    <Photo src={pictureOf(making)} badge={t(STATE[making.state])} />
                    <h3>{making.name}</h3>
                    <span className="of">{used.map(short).join(' · ') || t('mineCountNone')}</span>
                    <span className="foot"><span>{seen === 'list' ? t(STATE[making.state]) : count(used.length)}</span><b>{t('mineOpen')} →</b></span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <Nothing src={thingPhoto('organizer')} title={t('mineNoProjects')} text={t('mineNoProjectsText')}>
          <button className="cta" onClick={() => onAdd(true)}>+ {t('mineNew')}</button>
          <button className="outline" onClick={() => go('inspire')}>{t('mineLookIdeas')}</button>
        </Nothing>
      )}
      {money !== undefined && (
        <div className="mine-strip" data-testid="under-way">
          <span><b>{t('minePending')}</b> {name(DEMO_MATERIAL)} · {amount(money)}</span>
          <button onClick={() => go('purchase')}>{t('mineSeePurchase')} →</button>
        </div>
      )}
      {ideas.length > 0 && (
        <div className="mine-strip few">
          <span>{t('mineIdeasSaved')}</span>
          {ideas.map(({ id, name, idea }) => <button key={id} onClick={() => go(`inspire/${idea!}`)}>{name} →</button>)}
        </div>
      )}
      {(adding || one) && <Editor key={one?.id ?? 'new'} making={one} onClose={close} go={go} />}
    </>
  )
}

/** One project: to see it, change it, open its cut plan or its idea, or delete it. Without `making` it is a new one. */
function Editor({ making, onClose, go }: { making?: Making; onClose: (said?: string) => void; go: Go }) {
  const { t } = useLanguage()
  const { update } = useStore()
  const name = useMaterialName()
  const short = useShortName()
  const key = making?.id ?? 'new'
  const start: Form = { name: making?.name ?? '', state: making?.state ?? 'idea', note: making?.note ?? '', materials: making?.materials ?? [] }
  const [form, setForm] = useState(typed.get(key) ?? start)
  const [back, setBack] = useState(typed.has(key))
  const [missing, setMissing] = useState(false)
  const [asking, setAsking] = useState(false)
  const ask = useKeepFocus<HTMLDivElement>(asking)
  const change = (part: Partial<Form>) => { const next = { ...form, ...part }; setForm(next); typed.set(key, next) }
  const used = materialsIn(form)
  const chips = [...QUICK, ...used.filter((id) => !QUICK.includes(id))]
  const toggle = (id: string) => change({ materials: used.includes(id) ? form.materials.filter(({ material }) => material !== id) : [...form.materials, { material: id }] })
  const sizes = form.materials.filter(({ w, h }) => w && h)
  const cut = cutOf({ plan: making?.plan, materials: form.materials })

  function save() {
    const next = { ...form, name: form.name.trim(), note: form.note.trim() || undefined }
    // Another tab may have changed the list since this window opened.
    update(({ makings: now }) => ({
      makings: making && now.some(({ id }) => id === making.id) ? now.map((one) => (one.id === making.id ? { ...one, ...next } : one)) : [{ ...making, id: making?.id ?? `m-${Date.now()}`, at: making?.at ?? Date.now(), ...next }, ...now],
    }))
    typed.delete(key)
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!form.name.trim()) { setMissing(true); document.getElementById('mine-name')?.focus(); return }
    save()
    onClose(t('mineSaidSaved'))
  }
  /** What was changed goes along. Without a name there is nothing to save yet, and it waits in this window. */
  const leave = (to: Parameters<Go>[0]) => { if (typed.has(key) && form.name.trim()) save(); go(to) }
  const remove = () => {
    typed.delete(key)
    onClose(t('mineSaidGone'))
    update(({ makings }) => ({ makings: makings.filter(({ id }) => id !== key) }))
  }
  return (
    <Window title={making?.name ?? t('mineNew')} onClose={() => onClose()}>
      <div className="duo">
        <Photo src={pictureOf({ picture: making?.picture, materials: form.materials })} />
        <form className="fields" noValidate onSubmit={submit}>
          {back && <p className="unsaved" role="status">{t('mineUnsaved')} <button type="button" className="link" onClick={() => { typed.delete(key); setForm(start); setBack(false) }}>{t('mineDrop')}</button></p>}
          <label>{t('mineName')}
            <input id="mine-name" maxLength={55} required value={form.name} aria-invalid={missing && !form.name.trim() || undefined} aria-describedby={missing && !form.name.trim() ? 'mine-name-missing' : undefined} onChange={(e) => change({ name: e.target.value })} />
            {missing && !form.name.trim() && <small className="warn" id="mine-name-missing" role="status">{t('mineNameMissing')}</small>}
          </label>
          <label>{t('mineState')}
            <select value={form.state} onChange={(e) => change({ state: e.target.value as Making['state'] })}>
              {(['idea', 'doing', 'done'] satisfies typeof MAKING_STATES).map((state) => <option key={state} value={state}>{t(STATE[state])}</option>)}
            </select>
          </label>
          <div className="chips" role="group" aria-label={t('mineMaterials')}>
            {chips.map((id) => <button key={id} type="button" aria-pressed={used.includes(id)} onClick={() => toggle(id)}>{short(id)}</button>)}
            <select aria-label={t('mineOther')} value="" onChange={(e) => toggle(e.target.value)}>
              <option value="">+ {t('mineOther')}</option>
              {MATERIALS.filter(({ id }) => !chips.includes(id)).map(({ id }) => <option key={id} value={id}>{name(id)}</option>)}
            </select>
          </div>
          {sizes.length > 0 && (
            <details>
              <summary>{t('mineSizes')} ({sizes.length})</summary>
              <ul className="sizes">{sizes.map(({ material, w, h, mm, count = 1 }, i) => <li key={i}><span>{short(material)}{count > 1 && ` × ${count}`}</span><span className="mono">{w} × {h} × {mm ?? thickOf(material)} mm</span></li>)}</ul>
            </details>
          )}
          <label>{t('mineNext')}<textarea rows={2} maxLength={200} value={form.note} onChange={(e) => change({ note: e.target.value })} /></label>
          <div className="ends">
            <button type="button" className="outline" onClick={() => leave(cut)}>{t(cut === 'cut' ? 'mineToCut' : 'mineSeeCut')}</button>
            <button className="cta">{t('save')}</button>
          </div>
          {making && (
            <div className="more" ref={ask} tabIndex={-1}>
              {asking ? (
                <>
                  <p>{t('mineDeleteAsk')}</p>
                  <button type="button" className="outline" onClick={remove}>{t('mineDeleteYes')}</button>
                  <button type="button" className="link" onClick={() => setAsking(false)}>{t('mineDeleteNo')}</button>
                </>
              ) : (
                <>
                  {making.idea && <button type="button" className="link" onClick={() => leave(`inspire/${making.idea!}`)}>{t('mineSeeIdea')}</button>}
                  <button type="button" className="link" onClick={() => setAsking(true)}>{t('mineDelete')}</button>
                </>
              )}
            </div>
          )}
        </form>
      </div>
    </Window>
  )
}
