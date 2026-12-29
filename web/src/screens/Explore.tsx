import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { back, onMove } from '../address'
import type { Go, Screen } from '../App'
import { Choice, NumberField, offerPlace, sizeText, useMaterialName } from '../components/Basics'
import { Families, MaterialSample } from '../components/Families'
import { Guide } from '../components/Guide'
import { Listing, Mosaic } from '../components/Listing'
import { Piece } from '../components/Piece'
import { PostSteps } from '../components/PostSteps'
import { Shops } from '../components/Rows'
import { SEARCH } from '../components/StackArt'
import { Window } from '../components/Window'
import { bigEnough, CATEGORIES, inCategory, inOrder, shows, type Show, type Sort } from '../data/browse'
import { BUDGET_ASKED } from '../data/budget'
import { FIT_START, fitFor, letterOf } from '../data/fit'
import { ALL, keepLook, keepPlace, keptLook, keptPlace, PAGE, type Look } from '../data/kept'
import { FINISHES } from '../data/looks'
import { allOffers, calledBy, HAND_OVER, hasOpenSpot, openByMaterial, type Offer } from '../data/offers'
import { allPieces, carried, dropCarried } from '../data/plan'
import { SHOPS } from '../data/shops'
import { plain } from '../data/wish'
import { useKeepFocus } from '../focus'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { useStore } from '../store'

const TABS: [Show, TextKey][] = [['all', 'exploreAll'], ['offcut', 'exploreOffcuts'], ['open', 'exploreOpen'], ['favourites', 'exploreLiked']]
const SORTS: [Sort, TextKey][] = [['featured', 'exploreFeatured'], ['price', 'exploreCheaper'], ['area', 'exploreLarger']]
const WAYS: [Look['way'], TextKey][] = [['list', 'exploreWayAll'], ['material', 'exploreWayMaterial'], ['shop', 'exploreWayShop']]

/** The window an address opens over Explore: one leftover piece or a new post. */
type Over = `offer/${string}` | 'post'
const overOf = (): Over | undefined => { const at = location.hash.slice(2); return at === 'post' || at.startsWith('offer/') ? (at as Over) : undefined }

/** How Explore opens: as it was left, unless the address or the picture of the home ask for something. */
function start(): Look {
  // A material chosen on the home picture, in Cut or in Inspire arrives already searched.
  let query = ''
  try { query = sessionStorage.getItem(SEARCH) ?? '' } catch { /* then nothing is searched */ }
  if (query) return { ...ALL, query }
  if (location.hash === '#/explore/open') return { ...ALL, show: 'open' }
  return location.hash === '#/explore/shops' ? { ...ALL, show: 'open', way: 'shop' } : keptLook()
}

export function Explore({ go, over: first }: { go: Go; over?: Over }) {
  const { t, pick, amount } = useLanguage()
  const { posts, favourites, taken, step } = useStore()
  const name = useMaterialName()
  const [look, setLook] = useState(start)
  const { query, show, category, min, turn, sizes, sort, many, way, material } = look
  // Any other question starts its list from the top.
  const change = (part: Partial<Look>) => setLook((was) => ({ ...was, many: PAGE, ...part }))
  useEffect(() => keepLook(look), [look])
  useEffect(() => { try { sessionStorage.removeItem(SEARCH) } catch { /* nothing to forget */ } }, [])

  // A leftover piece and a post open over the list, which stays where it was. Their addresses also open on their own.
  const [over, setOver] = useState(first)
  const [posted, setPosted] = useState<string>()
  const pushed = useRef(false)
  const leave = (to: Screen) => { keepPlace(); go(to) }
  const enter = (to: Over) => {
    keepPlace()
    history.pushState({ behind: ((history.state as { behind?: number } | null)?.behind ?? 0) + 1 }, '', `#/${to}`)
    pushed.current = true
    setOver(to)
  }
  const close = () => { setOver(undefined); if (pushed.current) history.back(); else if (posted) go('explore'); else back(() => go('explore')) }
  const see = (to: Screen) => (to.startsWith('offer/') ? enter(to as Over) : leave(to))
  const stay = () => requestAnimationFrame(() => scrollTo(0, keptPlace()))
  // Coming back finds the list at the same place, and the page has just been taken to its top.
  useLayoutEffect(() => { if (keptPlace()) stay() }, [])
  useEffect(() => onMove(() => { const now = overOf(); setOver(now); if (!now) { pushed.current = false; setPosted(undefined); if (keptPlace()) stay() } }), [])

  // The pieces somebody brought from Cut, to see where they go in.
  const [mine, setMine] = useState(carried)
  const [onlyFits, setOnlyFits] = useState(false)
  const fitPlace = useKeepFocus<HTMLDivElement>(!!mine)
  const fitOf = (offer: Offer) => mine && fitFor(mine, offer, taken[offer.id], step)?.state

  const open = openByMaterial(taken, step === 'none')
  const byMaterial = show === 'open' && way === 'material'
  // A material stays chosen only while it has something open, so its button is always there to let it go.
  const chosen = byMaterial && open.some((one) => one.material === material) ? material : undefined
  const ordersOf = (orders: number) => t(orders === 1 ? 'openOrder' : 'openOrders', { n: orders })
  // The orders are further down than the buttons, so choosing a material leads to them and "See all" leads back.
  const [list, materials, results] = [useRef<HTMLHeadingElement>(null), useRef<HTMLHeadingElement>(null), useRef<HTMLDivElement>(null)]
  const lead = (to: HTMLElement | null) => { to?.focus({ preventScroll: true }); to?.scrollIntoView() }
  const tapped = useRef(false)
  useEffect(() => { if (chosen && tapped.current) lead(list.current); tapped.current = false }, [chosen])
  // The number on the button is the whole list, so nothing else may be narrowing it.
  const choose = (id: string) => { tapped.current = true; setOnlyFits(false); change(chosen === id ? { material: undefined } : { material: id, query: '', category: undefined, min: ALL.min }) }
  // Looking for something is done on the list and not on the shops.
  const search = (part: Partial<Look>) => change({ way: 'list', ...part })

  const wanted = plain(query).split(/\s+/)
  const narrowed = !!query.trim() || !!category || !!min.w || !!min.h
  const every = allOffers(posts).filter((offer) => {
    const { about, group } = offer
    // A floral fabric is cut as denim and is not denim, so a finish is found by its own name.
    const called = FINISHES.find(({ id }) => id === offer.look)?.name.join(' ') ?? `${name(offer.material)} ${calledBy(offer.material)}`
    const words = plain([called, sizeText(offer.size), t(offer.tag), offerPlace(offer, t), about?.city, about?.finish && pick(about.finish), about?.state && pick(about.state), group && `${pick(group.title)} ${pick(group.who)}`, SHOPS.find((one) => one.id === (group ?? offer).shop)?.name].filter(Boolean).join(' '))
    const state = fitOf(offer)
    return shows(show, offer, favourites) && inCategory(category, offer.material) && bigEnough(offer, min, turn) && wanted.every((word) => words.includes(word))
      && (!chosen || (offer.material === chosen && hasOpenSpot(offer, taken, step === 'none'))) && (!mine || !onlyFits || state === 'fits' || state === 'turned')
  })
  const found = inOrder(every, sort, taken)
  // Shops and materials are ways to get to an order, so the list waits until one is chosen.
  const listed = show !== 'open' || way === 'list' || !!chosen
  const offer = over?.startsWith('offer/') ? allOffers(posts).find((one) => one.id === over.slice(6) && one.split) : undefined
  return (
    <article className="explore">
      <div className="section-top"><h1>{t('exploreName')}</h1><button className="cta" onClick={() => enter('post')}>{t('explorePost')}</button></div>
      <div className="find-bar">
        <input type="search" aria-label={t('exploreFind')} placeholder={t('exploreFindHint')} value={query} onChange={(event) => search({ query: event.target.value })} onKeyDown={(event) => { if (event.key === 'Enter' && query.trim()) lead(results.current) }} />
        <button className="outline" aria-expanded={sizes} aria-controls="explore-sizes" onClick={() => setLook((was) => ({ ...was, sizes: !sizes }))}>{t('exploreSizes')}{(min.w > 0 || min.h > 0) && <span aria-hidden="true"> •</span>}</button>
        <select aria-label={t('exploreOrder')} value={sort} onChange={(event) => search({ sort: event.target.value as Sort })}>{SORTS.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}</select>
      </div>
      <div className="sizes-row" id="explore-sizes" hidden={!sizes}>
        <NumberField label={t('minWidth')} value={min.w} min={0} onChange={(w) => search({ min: { ...min, w } })} />
        <NumberField label={t('minHeight')} value={min.h} min={0} onChange={(h) => search({ min: { ...min, h } })} />
        <label className="check"><input type="checkbox" checked={turn} onChange={(event) => search({ turn: event.target.checked })} /> {t('allowTurn')}</label>
        <button onClick={() => search({ min: ALL.min, turn: true })}>{t('exploreClear')}</button>
      </div>
      <div ref={fitPlace} tabIndex={-1} className="fit-place">
        {mine && (
          <div className="fit-mine" data-testid="fit" role="group" aria-labelledby="fit-title">
            <h2 id="fit-title">{t('fitTitle')}</h2>
            <span>{t('fitMine', { pieces: `${name(mine.material)} · ${allPieces(mine).map((piece, i) => `${letterOf(mine, i)} ${sizeText(piece)}${piece.count > 1 ? ` (×${piece.count})` : ''}`).join(', ')}` })}</span>
            <label className="check"><input type="checkbox" checked={onlyFits} onChange={(event) => setOnlyFits(event.target.checked)} /> {t('fitOnly')}</label>
            <button onClick={() => { dropCarried(); setMine(undefined); setOnlyFits(false) }}>{t('fitDrop')}</button>
            <details><summary>{t('exploreHow')}</summary><small>{t('fitHow')} {t('fitWholeSpot')} {t('fitWorkshop')}</small></details>
          </div>
        )}
      </div>
      <h2 className="filter-name" id="explore-kinds">{t('exploreKinds')}</h2>
      <div className="kinds" role="group" aria-labelledby="explore-kinds">
        <button aria-pressed={!category} onClick={() => search({ category: undefined })}><i className="every" aria-hidden="true"><b /><b /><b /><b /></i>{t('exploreEvery')}</button>
        {CATEGORIES.map((one) => (
          <button key={one.id} aria-pressed={category === one.id} onClick={() => search({ category: category === one.id ? undefined : one.id })}><img src={one.photo} alt="" width={504} height={333} />{pick(one.name)}</button>
        ))}
      </div>
      <h2 className="filter-name" id="explore-what">{t('exploreWhat')}</h2>
      <div className="what">
        <div role="group" aria-labelledby="explore-what">{TABS.map(([id, label]) => <button key={id} aria-pressed={show === id} onClick={() => change({ show: id, way: 'list' })}>{t(label)}</button>)}</div>
        <small role="status">{!listed ? '' : found.length ? t(found.length === 1 ? 'exploreFoundOne' : 'exploreFound', { n: found.length }) : t(show === 'favourites' && !favourites.length ? 'noFavourites' : 'noMatches')}</small>
      </div>
      {show === 'open' && <Choice label={t('exploreWays')} value={way} options={WAYS.map(([id, label]) => [id, t(label)])} onChange={(way) => change({ way, material: undefined })} />}
      {show === 'offcut' && <p className="library-means"><b>{t('library')}</b> {t('libraryMeans', { price: amount(HAND_OVER.pays) })}</p>}
      {show === 'open' && way === 'shop' && <Shops go={leave} />}
      {byMaterial && (
        <section className="open-by" aria-labelledby="open-by-title">
          <h2 id="open-by-title" ref={materials} tabIndex={-1}>{t('openByTitle')}</h2>
          <small>{t('openByLead')} {t('openByMadeUp')}</small>
          <Families label={t('openByTitle')} only={open.map((one) => one.material)} under>
            {(id) => {
              const { orders, taken: full, spots } = open.find((one) => one.material === id)!
              return (
                <button key={id} className={chosen === id ? 'chosen' : undefined} aria-pressed={chosen === id} data-testid="open-of" onClick={() => choose(id)}>
                  <MaterialSample id={id} />{' '}
                  <span>{ordersOf(orders)}</span>{' '}
                  <progress aria-hidden="true" max={spots} value={full} />
                  <small>{t('spotsTaken', { n: full, all: spots })}</small>
                </button>
              )
            }}
          </Families>
        </section>
      )}
      {chosen && (
        <div className="band line">
          <h2 ref={list} tabIndex={-1}>{name(chosen)} · {ordersOf(open.find((one) => one.material === chosen)!.orders)}</h2>
          <button className="small" onClick={() => { change({ material: undefined }); lead(materials.current) }}>{t('openByAll')}</button>
        </div>
      )}
      {listed && <Mosaic at={results}>{found.slice(0, many).map((one, i) => <Listing key={one.id} offer={one} n={i} go={see} fit={fitOf(one)} />)}</Mosaic>}
      {listed && found.length > many && <button className="outline more" onClick={() => setLook((was) => ({ ...was, many: many + PAGE }))}>{t('exploreMore')} ({found.length - many})</button>}
      {!found.length && listed && narrowed && <button className="outline more" onClick={() => { change({ ...ALL, show }); setOnlyFits(false) }}>{t('exploreClear')}</button>}
      <section className="explore-tools" aria-labelledby="explore-tools">
        <h2 id="explore-tools">{t('exploreTools')}</h2>
        <Guide onSearch={(query) => { change({ ...ALL, query }); results.current?.scrollIntoView() }} />
        {/* Always here, whatever is searched. */}
        <div className="actions">
          {!mine && <button onClick={() => leave(`cut/${FIT_START}`)}>{t('fitStart')}</button>}
          <button onClick={() => { try { sessionStorage.setItem(BUDGET_ASKED, '1') } catch { /* then the budget opens folded */ } leave('compare') }}>{t('budgetOpen')}</button>
          <button onClick={() => leave('compare')}>{t('compareOpen')}</button>
          <button onClick={() => leave('agent')}>{t('agentTitle')}</button>
        </div>
      </section>
      {over === 'post' && <PostSteps onClose={close} onPosted={(id) => {
        history.replaceState(history.state, '', `#/offer/${id}`)
        setLook({ ...ALL }) // so the new one is in the list, and first
        setPosted(id)
        setOver(`offer/${id}`)
      }} />}
      {over && over !== 'post' && (offer
        ? <Piece key={over} offer={offer} go={leave} onClose={close} posted={posted === offer.id} />
        : <Window title={t('exploreGone')} narrow onClose={close}><p>{t('postGone')}</p></Window>)}
    </article>
  )
}
