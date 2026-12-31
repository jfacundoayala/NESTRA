import { useEffect, useState } from 'react'
import type { Go } from '../App'
import { cutByShop, list, noLaser, pictureFile, TOOLS, type Idea, type Proposal } from '../data/ideas'
import { pictureOf } from '../data/inspire'
import { toxicOf } from '../data/laser'
import { countOf, makingOf, single, usedOf, type Project } from '../data/mixes'
import { sampleOf } from '../data/offers'
import { mmOf, type OnTable } from '../data/table'
import type { Note } from '../data/wish'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { GAP, type Size } from '../layout/pack'
import { useStore } from '../store'
import { Assembly } from './Assembly'
import { sizeText, useMaterialName } from './Basics'
import { boardText, useShortName } from './boardText'
import { SheetPlan } from './SheetPlan'
import { Tabs } from './Tabs'

/** What is not PVC is refused in its own words. Heat only harms the coated ones. */
const WHY_OF = { laser: { coated: 'wishLaserCoated', leather: 'wishLaserLeather' }, hot: { coated: 'wishHotCoated', leather: 'wishHotCoated' } } as const satisfies Record<string, Record<string, TextKey>>
const WHY: Record<Note['why'], TextKey> = {
  small: 'wishSmall', material: 'wishMaterial', cuts: 'wishCuts', weight: 'wishWeight', laser: 'wishLaser', hot: 'wishHot', crack: 'wishCrack', food: 'wishFood', heat: 'wishHeat', baby: 'wishBaby', price: 'wishPrice', tools: 'wishTools', unknown: 'wishUnknown',
}
/** Why somebody does not get what they asked for, about one piece of the table. */
export function useWhy() {
  const { t, pick } = useLanguage()
  const name = useMaterialName()
  return (note: Note, material: string) => [t('of' in note && note.of ? WHY_OF[note.why][note.of] : WHY[note.why], {
    idea: 'idea' in note ? pick(note.idea.title) : '',
    size: 'size' in note ? sizeText(note.size) : '',
    // Three are enough to choose, and without their thickness.
    materials: 'materials' in note ? list(note.materials.slice(0, 3).map((one) => name(one).split(' · ')[0]!), pick(['o', 'or'])) : '',
    tools: pick(TOOLS[material]!),
  }), 'also' in note && note.also && t(WHY[note.also])].filter(Boolean).join(' ')
}

const TITLES = { pvc: ['noLaserTitle', 'noLaser'], coated: ['noLaserCoatedTitle', 'noLaserCoated'], leather: ['noLaserLeatherTitle', 'noLaserLeather'] } as const satisfies Record<string, [TextKey, TextKey]>
/** Always in sight, with the reason and what to use instead one tap away (rule I9). Nothing for any other material. */
export function NeverLaser({ material }: { material: string }) {
  const { t } = useLanguage()
  const toxic = toxicOf(material)
  return toxic && (
    <details className="never-laser" data-testid="no-laser"><summary>{t(TITLES[toxic][0])}</summary> <span>{t(TITLES[toxic][1])}</span></details>
  )
}

/** Keeps an idea in My Projects, or takes it out. */
export function useKeepIdea(project: Project, table: OnTable[]) {
  const { english } = useLanguage()
  const { makings, update } = useStore()
  const making = makingOf(project, table, english ? 1 : 0)
  const saved = makings.some(({ id }) => id === making.id)
  const keep = () => update(({ makings: now }) => ({ makings: now.some(({ id }) => id === making.id) ? now.filter(({ id }) => id !== making.id) : [making, ...now] }))
  return { saved, keep }
}

export type View = 'material' | 'pieces' | 'result' | 'apart'
const CAPTION = { prepared: 'inspPrepared', render: 'inspireRender', alike: 'inspireLike' } as const satisfies Record<string, TextKey>

/** One idea, large: finished, the materials it takes, the pieces to cut and, when we know how it goes together, taken apart. */
export function ProjectView({ project, table, view, onView, next, onCare, go }: {
  project: Project; table: OnTable[]; view: View; onView: (view: View) => void
  next?: { text: string; go: () => void }; onCare: (material: string) => void; go: Go
}) {
  const { t, pick } = useLanguage()
  const name = useShortName()
  const { saved, keep } = useKeepIdea(project, table)
  const { idea, parts, minutes, easy, blocks } = project
  const title = pick(idea.title)
  const count = countOf(project)
  const tabs: [View, string, React.ReactNode][] = [
    ['material', t('inspMaterial'), (
      <div className="shelf">
        {parts.map(({ from }) => (
          <div key={from.material}>
            <img src={sampleOf(from.material)} alt="" width={480} height={320} />
            <h3>{name(from.material)}</h3>
            <span className="dims">{boardText(from)}</span>
            <button className="more" aria-label={`${t('inspCare')}: ${name(from.material)}`} onClick={() => onCare(from.material)}>{t('inspCare')}</button>
          </div>
        ))}
      </div>
    )],
    ['pieces', t('inspPieces'), (
      <>
        <h2>{title}</h2>
        <div className="plans">
          {parts.map((part) => {
            const { from, pieces, placed } = part
            const pieceCount = pieces.reduce((sum, one) => sum + one.count, 0)
            return (
              <div key={from.material}>
                <b>{name(from.material)}</b>
                <SheetPlan placed={placed} sheet={from} tall={118} label={() => ''} kind="piece" />
                {pieces.length ? <><span className="dims">{pieces.map((one) => `${one.count > 1 && pieces.length > 1 ? `${one.count} × ` : ''}${sizeText(one)}`).join(' / ')}</span>
                  <small>{t(pieceCount === 1 ? 'inspCountOne' : 'inspCount', { n: pieceCount })}. {t('inspireUses', { n: usedOf(part) })}</small></> : <small>{t('inspireWhole')}</small>}
              </div>
            )
          })}
        </div>
        <small>{t('inspPlanNote', { n: GAP })}</small>
      </>
    )],
    ['result', t('inspResult'), (
      <div className="focus">
        <Finished key={project.id} project={project} title={title} />
        <div className="about">
          <h2>{title}</h2>
          <p>{pick(idea.how)}</p>
          <small>{count ? t(count === 1 ? 'inspToCutOne' : 'inspToCut', { n: count }) : t('inspireWhole')}</small>
          {count > 0 && (
            <small data-testid="material-use">
              {pick(['Superficie usada', 'Area used'])} · {parts.map((part) =>
                `${name(part.from.material)} ${part.pieces.length ? usedOf(part) : 100}%`,
              ).join(' · ')}{' '}
              <button type="button" className="link" onClick={() => {
                onView('pieces')
                document.getElementById('tab-pieces')?.focus()
              }}>{pick(['Ver plano de corte', 'View cutting plan'])}</button>
            </small>
          )}
          <button className={saved ? 'outline kept' : 'cta'} aria-pressed={saved} onClick={keep}>{t(saved ? 'inspDrop' : 'inspSave')}</button>
          <div role="status">{saved && <small>{t('inspSavedIn')} <button className="link" onClick={() => go('project')}>{t('inspSeeProjects')}</button></small>}</div>
          {next && <button className="outline" onClick={next.go}>{next.text}</button>}
          <HowTo project={project} />
        </div>
      </div>
    )],
    ...(blocks ? [['apart', t('inspApart'), <><h2>{title}</h2><Assembly key={project.id} project={project} blocks={blocks} /></>] as [View, string, React.ReactNode]] : []),
  ]
  return (
    <div className="project" data-testid="idea">
      <div className="top">
        <span className="eyebrow">{parts.map(({ from }) => name(from.material)).join(' + ')}</span>
        <small>{idea.ai ? t('madeByAi') : minutes && `${t('inspMinutes', { n: minutes })} · ${t(easy ? 'inspEasy' : 'inspSome')}`}</small>
      </div>
      <Tabs label={t('inspViews')} tabs={tabs} now={view === 'apart' && !blocks ? 'result' : view} onChange={onView} />
      {parts.map(({ from }) => <NeverLaser key={from.material} material={from.material} />)}
    </div>
  )
}

/** The steps and the tools of each material. An idea of the AI has no steps, and who cuts the material or how is said all the same. */
function HowTo({ project: { idea, parts } }: { project: Project }) {
  const { t, pick } = useLanguage()
  const name = useShortName()
  const tools = parts.map(({ from: { material } }) => <p key={material}>{parts.length > 1 && <b>{name(material)}. </b>}{pick(TOOLS[material]!)}</p>)
  if (!idea.steps) return parts.some(({ from: { material } }) => cutByShop(material) || noLaser(material)) ? <div className="tools">{tools}</div> : null
  return (
    <details className="how">
      <summary>{t('inspireHow')}</summary>
      <h4>{t('inspThisProject')}</h4>
      <ol>{pick(idea.steps).map((step) => <li key={step}>{step}</li>)}</ol>
      <h4>{t('inspGeneral')}</h4>
      <div className="tools">{tools}</div>
    </details>
  )
}

/** How it looks finished. One of the AI that is like nothing of ours shows its cuts on the material until somebody asks for its picture. */
function Finished({ project: { idea, parts, picture }, title }: { project: Project; title: string }) {
  const { t } = useLanguage()
  const { from, placed } = parts[0]!
  const src = pictureOf(from.material, idea)
  const [state, setState] = usePicture(src)
  const ready = state === 'ready'
  return (
    <figure className="finished">
      <div className="seen">
        {!ready && (picture ? <img src={picture.src} alt={title} width={1200} height={900} /> : <SheetPlan placed={placed} sheet={from} material={from.material} tall={300} label={() => ''} kind="piece" />)}
        {src && (state === 'drawing' || ready) && <img src={src} alt={title} hidden={!ready} onLoad={() => setState('ready')} onError={() => setState('failed')} />}
        {picture && !ready && <span className="is">{t(CAPTION[picture.is])}</span>}
      </div>
      {src && <figcaption aria-live="polite">
        {state === 'none' && <button className="outline" onClick={() => setState('drawing')}>{t('seePicture')}</button>}
        {state === 'failed' ? <small role="alert">{t('noPicture')}</small> : state !== 'none' && <small>{t(ready ? 'concept' : 'drawing')}</small>}
      </figcaption>}
    </figure>
  )
}

/** The AI's own picture costs money, so it is made only when somebody asks (rule I5). */
function usePicture(src?: string) {
  const [state, setState] = useState<'none' | 'drawing' | 'ready' | 'failed'>('none')
  useEffect(() => setState('none'), [src])
  return [state, setState] as const
}

/** One idea next to a material that is on sale: finished, then the cut it needs and how to make it. */
export function IdeaCard({ idea, pieces, placed, material, size }: Proposal & { idea: Idea; material: string; size: Size }) {
  const { t, pick } = useLanguage()
  const name = useMaterialName()(material)
  const title = pick(idea.title)
  const from = { material, w: size.w, h: size.h, mm: mmOf(material) }
  const project = single({ idea, pieces, placed }, from)
  const { saved, keep } = useKeepIdea(project, [from])
  const file = pictureFile(idea, material)
  return (
    <div className="idea" data-testid="idea">
      {file && (
        <figure>
          <img src={file} alt={`${title} · ${name}`} width="1200" height="900" loading="lazy" />
          <figcaption>{t('inspireRender')}</figcaption>
        </figure>
      )}
      <b className="name">{title}</b>
      <span>{pick(idea.how)}</span>
      <div className="cuts">
        <SheetPlan placed={placed} sheet={size} material={material} tall={84} label={() => ''} kind="piece" />
        <small>{pieces.length ? <>{t('inspireParts')} {list(pieces.map((p) => t('partsOf', { n: p.count, size: sizeText(p) })), pick(['y', 'and']))}. {t('inspireUses', { n: usedOf(project.parts[0]!) })}</> : !idea.cuts && t('inspireWhole')}</small>
      </div>
      {idea.steps && (
        <details>
          <summary>{t('inspireHow')}</summary>
          <ol>{pick(idea.steps).map((step) => <li key={step}>{step}</li>)}</ol>
          <small>{pick(TOOLS[material]!)}</small>
        </details>
      )}
      <div className="line"><button className="small" aria-pressed={saved} onClick={keep}>{t(saved ? 'inspDrop' : 'save')}</button></div>
    </div>
  )
}
