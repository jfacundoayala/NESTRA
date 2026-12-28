import { useEffect, useRef, useState, type ReactNode } from 'react'
import { onMove } from '../address'
import type { Go, Screen } from '../App'
import { Deals } from '../components/Deals'
import { Favourites, Materials, Posts, useMaterialCount } from '../components/Kept'
import { Makings } from '../components/Makings'
import { Profile } from '../components/Profile'
import { Tabs } from '../components/Tabs'
import { allOffers } from '../data/offers'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { dealsOf, underWay } from '../purchase/standing'
import { network } from '../stellar/network'
import { useStore } from '../store'

const PARTS = ['projects', 'materials', 'purchases', 'favourites', 'posts'] as const
type Part = (typeof PARTS)[number]
const NAME: Record<Part, TextKey> = { projects: 'mineProjects', materials: 'mineMaterials', purchases: 'minePurchases', favourites: 'mineFavourites', posts: 'minePosts' }
const partIn = (which?: string) => PARTS.find((part) => part === which)
const pathOf = (part: Part): Screen => (part === 'projects' ? 'project' : `project/${part}`)
/** The profile opens over the part they were in. */
let last: Part = 'projects'

/** My Projects: what the person makes, has, bought, likes and offers, all of it from this browser. `which` is the part to open, or the profile. */
export function Project({ which, go }: { which?: string; go: Go }) {
  const { t } = useLanguage()
  const store = useStore()
  const { makings, favourites, posts, step } = store
  const [part, setPart] = useState(partIn(which) ?? (which === 'profile' ? last : 'projects'))
  const [adding, setAdding] = useState<Part>()
  const tabs = useRef<HTMLDivElement>(null)
  last = part
  // The address follows the part without a new page, so the keyboard stays on its tab and a reload opens the same one.
  const show = (to: Part) => { setPart(to); history.replaceState(history.state, '', `#/${pathOf(to)}`) }
  useEffect(() => onMove(() => {
    const [, screen, to] = location.hash.split('/')
    if (screen === 'project' && to !== 'profile') setPart(partIn(to) ?? 'projects')
  }), [])
  // On a phone the tabs are wider than the screen.
  useEffect(() => {
    const [row, tab] = ['[role=tablist]', '[aria-selected=true]'].map((one) => tabs.current?.querySelector<HTMLElement>(one))
    if (row && tab) row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2
  }, [part])
  const add = (what: Part) => ({ adding: adding === what, onAdd: (open: boolean) => setAdding(open ? what : undefined) })
  const count: Record<Part, number> = {
    projects: makings.length, materials: useMaterialCount(), purchases: dealsOf(store).length,
    favourites: allOffers(posts).filter(({ id }) => favourites.includes(id)).length, posts: posts.length,
  }
  /** The one button of each part. An empty part has it next to what it explains. */
  const main: Record<Part, [string, () => void] | undefined> = {
    projects: [`+ ${t('mineNew')}`, () => setAdding('projects')],
    materials: [`+ ${t('mineAdd')}`, () => setAdding('materials')],
    purchases: underWay(step) !== undefined ? [t('mineSeePending'), () => go('purchase')] : step === 'none' ? [t('enterAsEmily'), () => go('last-spot')] : undefined,
    favourites: [t('exploreName'), () => go('explore')],
    posts: [`+ ${t('minePost')}`, () => go('post')],
  }
  const button = count[part] > 0 && main[part]
  const content: Record<Part, ReactNode> = {
    projects: <Makings {...add('projects')} go={go} />,
    materials: <Materials {...add('materials')} go={go} />,
    purchases: <Deals go={go} />,
    favourites: <Favourites go={go} />,
    posts: <Posts go={go} />,
  }
  return (
    <article className="mine-page">
      <div className={`section-top at-${part}`}>
        <h1>{t('myProject')}</h1>
        <div className="does">
          {button && <button className="cta" onClick={button[1]}>{button[0]}</button>}
          <button className="to-profile" aria-label={t('profile')} title={t('profile')} onClick={() => go('project/profile')}><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="7" r="3.2" /><path d="M3.8 17a6.2 6.2 0 0 1 12.4 0" /></svg></button>
        </div>
      </div>
      <div ref={tabs}>
        <Tabs label={t('mineParts')} now={part} onChange={show} tabs={PARTS.map((id) => [id, <>{t(NAME[id])} <span className="n">{count[id]}</span></>, content[id]] as const)} />
      </div>
      {/* The posts say it next to their title. */}
      {part !== 'posts' && <small className="notice">{t('mineHere')}{network && ` ${t('mineOnStellar')}`}</small>}
      {which === 'profile' && <Profile onClose={() => go(pathOf(part))} />}
    </article>
  )
}
