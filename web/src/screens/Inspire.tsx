import { useEffect, useMemo, useRef, useState } from 'react'
import type { Go } from '../App'
import { Line, NumberField, Page, sizeText, useMaterialName } from '../components/Basics'
import { boardText, useShortName } from '../components/boardText'
import { Families, MaterialSample } from '../components/Families'
import { ProjectView, useWhy, type View } from '../components/Ideas'
import { Window } from '../components/Window'
import { CARE, SMALL } from '../data/care'
import { cutByShop, examples, list, TOOLS, USES, type Purpose } from '../data/ideas'
import { askIdeas } from '../data/inspire'
import { projectsFor, savedAi, single, type Project } from '../data/mixes'
import { allOffers, HAND_OVER, pageOf, pieceOf, sampleOf, type Offer } from '../data/offers'
import { EXAMPLE, fresh, keepTable, keptTable, mmOf, MOST, readTable, ready, savedIdeas, withExample, type Asked, type Kept, type OnTable, type Tool } from '../data/table'
import { LONGEST, notSafe, type Note } from '../data/wish'
import { useKeepFocus } from '../focus'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { useStore, type Making, type Post } from '../store'

const USED_FOR: [Purpose | undefined, TextKey][] = [[undefined, 'inspAll'], ['desk', 'inspDesk'], ['home', 'inspHome'], ['study', 'inspStudy'], ['gift', 'inspGift']]
const MORE_USES: [Purpose, TextKey][] = [['sell', 'inspSell'], ['play', 'inspPlay']]
const TOOL_NAMES: [Tool, TextKey][] = [['hand', 'inspHand'], ['shop', 'inspShop'], ['sew', 'inspSew']]
const NOTHING_ASKED: Asked = { question: '', noCuts: false }
/** How many ideas are seen before scrolling: the large one and three others. */
const FEW = 4

/** What is said about one of the materials, and not about what they asked for. */
const OF_ONE: Note['why'][] = ['small', 'material', 'cuts', 'tools', 'laser', 'hot', 'crack']

/** One question to the AI about one piece, and what it answered. */
interface Turn { asked: Asked; said: string; about: string; from: OnTable; ideas?: Project[] }
/** What was said lasts while the page is open. It goes when the demo starts over, together with the table. */
let conversation: Turn[] = []

const aboutOf = (piece?: OnTable) => (piece ? `${piece.material} ${sizeText(piece)}` : '')
const sameAsk = (a: Asked, b: Asked) => a.purpose === b.purpose && a.question === b.question && a.noCuts === b.noCuts

const onTable = (offer: Offer, posts: Post[]): OnTable => {
  const mm = posts.find(({ id }) => id === offer.id)?.mm
  return { material: offer.material, ...pieceOf(offer), mm: mm && Number.isInteger(mm) ? mm : mmOf(offer.material), offer: offer.id }
}

/** What is on the table when the screen opens, from the address or from before. Nothing when the address leads to a post that is gone. */
function opening(from: string | undefined, offers: Offer[], posts: Post[]): (Kept & { idea?: string }) | undefined {
  const kept = keptTable()
  if (!kept) conversation = []
  const start = (table: OnTable[], chosen: number[]) => ({ from, table, chosen, asked: NOTHING_ASKED, limits: {}, words: '' })
  const link = from === undefined ? undefined : readTable(from)
  if (link) return { ...start(link.table, link.table.map((_, i) => i)), idea: link.idea }
  const offer = offers.find(({ id }) => id === from)
  if (from !== undefined && !offer) return
  if (kept && (from === undefined || kept.from === from)) return kept
  return offer ? start(withExample(onTable(offer, posts)), [0]) : start(EXAMPLE, EXAMPLE.map((_, i) => i))
}

/** A worktable: what the person has on one side and, large on the other, what can be made with it. `from` is a post, or a whole table (data/table.ts). */
export function Inspire({ from, go }: { from?: string; go: Go }) {
  const { t } = useLanguage()
  const { posts } = useStore()
  const offers = useMemo(() => allOffers(posts), [posts])
  const [start] = useState(() => opening(from, offers, posts))
  // A saved link to a post its owner has taken down.
  if (!start) return (
    <Page title={t('inspireName')} back={() => go('explore')}>
      <p>{t('postGone')}</p>
      <button className="cta" onClick={() => go('explore')}>{t('inspireOther')}</button>
    </Page>
  )
  return <Worktable start={start} offers={offers} posts={posts} go={go} />
}

function Worktable({ start, offers, posts, go }: { start: Kept & { idea?: string }; offers: Offer[]; posts: Post[]; go: Go }) {
  const { t, pick } = useLanguage()
  const { makings, update } = useStore()
  const name = useShortName()
  const why = useWhy()
  const [{ table, chosen, asked, limits, words }, setAll] = useState<Kept>(start)
  const set = (change: Partial<Kept>) => setAll((now) => ({ ...now, ...change }))
  const [editing, setEditing] = useState(-1)
  const [picked, setPicked] = useState(start.idea)
  const [view, setView] = useState<View>('result')
  // The button that leads here from a post says how many ideas there are, so all of them are in sight.
  const [extra, setExtra] = useState(start.table[0]!.offer ? Infinity : 0)
  const endOfIdeas = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<'add' | 'saved' | 'left' | { care: string }>()
  const [turns, setTurns] = useState(conversation)
  const [busy, setBusy] = useState<Turn>()
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => keepTable({ from: start.from, table, chosen, asked, limits, words }), [table, chosen, asked, limits, words])
  useEffect(() => { conversation = turns }, [turns])

  const pieces = useMemo(() => chosen.map((n) => table[n]!), [table, chosen])
  const first = pieces.find(ready)
  const about = aboutOf(first)
  const mine = turns.filter((turn) => turn.about === about)
  const answered = mine.findLast((turn) => sameAsk(turn.asked, asked))
  const ofAi = answered?.ideas ?? []
  const reopened = useMemo(() => { const one = start.idea?.startsWith('ai-') && savedAi(makings.find(({ idea }) => idea === start.from), table); return one ? [one] : [] }, [table])
  const found = useMemo(() => projectsFor(pieces, asked, limits, [...ofAi, ...reopened]), [pieces, asked, limits, answered, reopened])
  const all = [...found.first, ...found.rest]
  // Only what they asked for, and the best of everything while they ask for nothing.
  const few = (found.first.length && !sameAsk(asked, NOTHING_ASKED) ? found.first : all).slice(0, FEW)
  const shown = all.slice(0, few.length + extra)
  const hasMore = shown.length < all.length
  useEffect(() => {
    const end = endOfIdeas.current
    if (!hasMore || !end) return
    if (typeof IntersectionObserver === 'undefined') {
      setExtra(Infinity)
      return
    }
    let active = true
    const observer = new IntersectionObserver(([entry]) => {
      if (!active || !entry?.isIntersecting) return
      active = false
      observer.disconnect()
      setExtra(count => count + 3)
    }, { rootMargin: '0px 0px 160px 0px' })
    observer.observe(end)
    return () => { active = false; observer.disconnect() }
  }, [hasMore, shown.length, extra])
  const project = all.find(({ id }) => id === picked) ?? shown[0]
  const others = shown.filter((one) => one !== project).slice(0, FEW - 1 + extra)
  const place = useKeepFocus<HTMLDivElement>(`${project?.id} ${open === undefined}`)
  /** Anything that changes the list starts it from its first idea. */
  const afresh = () => { setPicked(undefined); setExtra(0) }

  const change = (n: number, piece: Partial<OnTable>) => { set({ table: table.map((one, i) => (i === n ? { ...one, ...piece } : one)) }); afresh() }
  const toggle = (n: number) => {
    if (!chosen.includes(n)) set({ chosen: [...chosen, n].sort((a, b) => a - b) })
    else if (chosen.length > 1) { set({ chosen: chosen.filter((one) => one !== n) }); if (editing === n) setEditing(-1) }
    afresh()
  }
  /** Nothing is theirs yet. With the first piece they add, the example is no longer chosen. */
  const example = !start.from && table.every((piece, i) => EXAMPLE[i] && writes(piece) === writes(EXAMPLE[i]))
  const add = (material: string) => {
    // A material that is waiting on the table is chosen, and any other one arrives with a size to correct.
    const waiting = table.findIndex((piece, i) => piece.material === material && !chosen.includes(i))
    const n = example ? 0 : waiting >= 0 ? waiting : table.length
    if (example) set({ table: withExample(fresh(material)), chosen: [0] })
    else set({ table: waiting >= 0 ? table : [...table, fresh(material)], chosen: [...chosen, n].sort((a, b) => a - b) })
    setEditing(n)
    setOpen(undefined)
    afresh()
  }
  const takeOff = (n: number) => {
    const left = chosen.filter((one) => one !== n).map((one) => (one > n ? one - 1 : one))
    set({ table: table.filter((_, i) => i !== n), chosen: left.length ? left : [0] })
    setEditing(-1)
    afresh()
  }
  const reset = () => { set({ table: EXAMPLE, chosen: EXAMPLE.map((_, i) => i), asked: NOTHING_ASKED, limits: {}, words: '' }); setEditing(-1); afresh() }

  /** Shows ours at once and asks the AI, whose ideas go first when they arrive. The same question is not sent twice unless they ask again. */
  async function ask(next: Asked, again = false) {
    set({ asked: next })
    afresh()
    if (!first) return
    // Everything on the table counts for what is not safe, and that question never leaves the page.
    const said = [next.question, next.purpose && t([...USED_FOR, ...MORE_USES].find(([id]) => id === next.purpose)![1]), next.noCuts && t('noCuts')].filter(Boolean).join(' · ') || t('inspireAsk')
    const turn: Turn = { asked: next, said, about, from: first }
    const was = mine.findLast((one) => sameAsk(one.asked, next))
    if (was && !again) return
    const others = turns.filter((one) => one !== was)
    if (notSafe(projectsFor(pieces, next).note)) return setTurns([...others, turn])
    setBusy(turn)
    const { proposals } = await askIdeas(first.material, { w: first.w, h: first.h }, next.noCuts, { purpose: next.purpose, question: next.question })
    const ideas = proposals.filter(({ idea }) => idea.ai).map((one) => single(one, first))
    setTurns((now) => [...now.filter((one) => one !== was), { ...turn, ideas }])
    setBusy((now) => (now === turn ? undefined : now))
  }
  /** On a phone the result is under everything else, so an idea picked further down takes them back to it. */
  const show = (id?: string) => {
    setPicked(id)
    if (view === 'apart') setView('result')
    requestAnimationFrame(() => { if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' }) })
  }
  const reopen = (idea: string) => {
    setOpen(undefined)
    const link = readTable(idea)
    if (idea !== start.from || !link) return go(`inspire/${idea}`)
    set({ table: link.table, chosen: link.table.map((_, i) => i), asked: NOTHING_ASKED, limits: {} })
    show(link.idea)
  }
  const surprise = () => { const rest = all.filter((one) => one !== project); if (rest.length) show(rest[Math.floor(Math.random() * rest.length)]!.id) }
  const send = (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    const question = words.trim()
    set({ words: '' })
    void ask(question ? { ...asked, question, purpose: undefined } : asked, true)
    if (innerWidth <= 850) top.current?.scrollIntoView({ block: 'start' })
  }

  const saved = savedIdeas(makings)
  const offer = project && offers.find(({ id }) => id === project.parts[0]!.from.offer)
  const limited = !!(limits.minutes || limits.easy || limits.tool)
  const piece = table[editing]
  const ofIt = piece ? offers.filter((one) => one.material === piece.material) : []
  const chip = (id: Purpose | undefined, label: TextKey) => (
    <button key={label} type="button" aria-pressed={asked.purpose === id && (!!id || (!asked.question && !asked.noCuts))} onClick={() => (id ? void ask({ ...NOTHING_ASKED, purpose: id }) : (set({ asked: NOTHING_ASKED }), afresh()))}>{t(label)}</button>
  )
  const post = ({ material, w, h }: { material: string; w?: number; h?: number }) => { update({ draft: { material, ...(w && h && { w, h }) } }); go('post') }
  return (
    <article className="worktable inspire">
      <div className="section-top">
        <h1>{t('inspireName')}</h1>
        <button className="saved" onClick={() => setOpen('saved')}>{t('inspSaved')} · {saved.length}</button>
      </div>
      <div className="studio">
        <div className="hand">
          <h2>{t('inspHave')}{example && <small>{t('inspExample')}</small>}</h2>
          <div role="group" aria-label={t('inspHave')}>
            {table.map((one, n) => (
              <button key={n} className="piece-of" data-testid="on-table" aria-pressed={chosen.includes(n)} onClick={() => toggle(n)}>
                <img src={sampleOf(one.material)} alt="" width={480} height={320} />
                <span>{name(one.material)}<small className="dims">{boardText(one)}</small></span>
                <span aria-hidden="true">{chosen.includes(n) ? '✓' : '+'}</span>
              </button>
            ))}
          </div>
          <div className="actions">
            <select aria-label={t('inspEdit')} value={editing} onChange={(event) => setEditing(+event.target.value)}>
              <option value={-1}>{t('inspEdit')}</option>
              {chosen.map((n) => <option key={n} value={n}>{name(table[n]!.material)}</option>)}
            </select>
            {table.length < MOST && <button className="add" onClick={() => setOpen('add')}>+ {t('addMaterial')}</button>}
          </div>
          {piece && (
            <div className="editor" role="group" aria-label={name(piece.material)}>
              {ofIt.length > 0 && <label className="which">{t('whichPost')}
                <select value={piece.offer ?? ''} onChange={(event) => { const one = ofIt.find(({ id }) => id === event.target.value); change(editing, one ? onTable(one, posts) : { offer: undefined }) }}>
                  <option value="">{t('inspMine')}</option>
                  {ofIt.map((one) => <option key={one.id} value={one.id}>{t(one.tag)} · {sizeText(pieceOf(one))}</option>)}
                </select>
              </label>}
              <NumberField label={`${t('width')} (mm)`} value={piece.w} onChange={(w) => change(editing, { w: Math.trunc(w), offer: undefined })} />
              <NumberField label={`${t('height')} (mm)`} value={piece.h} onChange={(h) => change(editing, { h: Math.trunc(h), offer: undefined })} />
              <NumberField label={`${t('inspThick')} (mm)`} max={100} value={piece.mm} onChange={(mm) => change(editing, { mm: Math.trunc(mm), offer: undefined })} />
              {table.length > 1 && <button className="link" onClick={() => takeOff(editing)}>{t('inspTakeOff')}</button>}
            </div>
          )}
          <form onSubmit={send}>
            <h3>{t('inspFor')}</h3>
            <div className="pills" role="group" aria-label={t('inspFor')}>{USED_FOR.map(([id, label]) => chip(id, label))}</div>
            <details className="custom">
              <summary>{t('inspCustom')}</summary>
              <label>{t('inspireWish')}
                <input value={words} maxLength={LONGEST} placeholder={t('inspireWishHint')} enterKeyHint="send" onChange={(event) => set({ words: event.target.value })} />
              </label>
              <small>{t('inspirePrivate')}</small>
              <div className="limits">
                <label>{t('inspTime')}
                  <select value={limits.minutes ?? ''} onChange={(event) => { set({ limits: { ...limits, minutes: +event.target.value || undefined } }); afresh() }}>
                    <option value="">{t('inspAnyTime')}</option>
                    {[30, 60, 120].map((n) => <option key={n} value={n}>{t('inspMinutes', { n })}</option>)}
                  </select>
                </label>
                <label>{t('inspLevel')}
                  <select value={limits.easy ? 'easy' : ''} onChange={(event) => { set({ limits: { ...limits, easy: !!event.target.value || undefined } }); afresh() }}>
                    <option value="">{t('inspSome')}</option>
                    <option value="easy">{t('inspEasy')}</option>
                  </select>
                </label>
                <label>{t('inspTools')}
                  <select value={limits.tool ?? ''} onChange={(event) => { set({ limits: { ...limits, tool: (event.target.value || undefined) as Tool | undefined } }); afresh() }}>
                    <option value="">{t('inspAnyTool')}</option>
                    {TOOL_NAMES.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
                  </select>
                </label>
              </div>
              <div className="pills">
                {MORE_USES.map(([id, label]) => chip(id, label))}
                <button type="button" aria-pressed={asked.noCuts} onClick={() => void ask({ ...asked, noCuts: !asked.noCuts })}>{t('noCuts')}</button>
                <button type="button" onClick={surprise}>{t('inspSurprise')}</button>
              </div>
              <small>{t('inspTimeNote')}</small>
            </details>
            <button className="outline ask" disabled={!first} aria-disabled={!!busy}>{t('inspAskAi')}</button>
          </form>
          <Conversation turns={mine} busy={busy?.about === about ? busy : undefined} many={pieces.length > 1} />
        </div>
        <div className="made" ref={top}>
          <div ref={place} tabIndex={-1} className="told" aria-live="polite">
            {found.note && <div className="why" data-testid="note">
              <span>{pieces.length > 1 && found.about && OF_ONE.includes(found.note.why) && <b>{name(found.about.material)}. </b>}{why(found.note, (found.about ?? first)!.material)}{all.length > 0 && <> <b>{t('inspireCanDo')}</b></>}</span>
              {(found.note.why === 'small' || found.note.why === 'material') && <button className="outline" onClick={() => go('explore')}>{t('inspireOther')}</button>}
            </div>}
            {all.length > 0 && <span className="unseen">{t('ideasCount', { n: shown.length })}</span>}
          </div>
          {project ? (
            <ProjectView
              project={project} table={pieces} view={view} onView={setView} go={go} onCare={(care) => setOpen({ care })}
              next={offer && { text: t(offer.kind === 'spot' ? 'takeSpot' : 'seeMaterial'), go: () => go(pageOf(offer)) }}
            />
          ) : !found.note && (
            <div className="none">
              <h2>{t('inspNone')}</h2>
              <p>{t('inspNoneHelp')}</p>
              <button className="outline" onClick={() => (limited ? (set({ limits: {} }), afresh()) : reset())}>{t(limited ? 'inspNoFilters' : 'inspReset')}</button>
            </div>
          )}
          {others.length > 0 && (
            <div className="others">
              <h3>{t('inspOthers')}</h3>
              <div className="shelf">
                {others.map((one) => (
                  <button key={one.id} data-testid="idea" onClick={() => show(one.id)}>
                    <img src={one.picture?.src ?? sampleOf(one.parts[0]!.from.material)} alt="" width={1200} height={900} loading="lazy" />
                    <b>{pick(one.idea.title)}</b>{one.idea.ai && <small>{t('madeByAi')}</small>}
                  </button>
                ))}
              </div>
            </div>
          )}
          {hasMore && <div ref={endOfIdeas} data-testid="more-ideas" aria-hidden="true" style={{ height: 1 }} />}
        </div>
      </div>
      <div className="foot">
        <small>{t('inspPictures')}</small>
        <span className="actions">
          <button className="link" onClick={() => setOpen('left')}>{t('inspLeft')}</button>
          <button className="link" onClick={() => go('explore')}>{t('inspExplore')}</button>
        </span>
      </div>
      {open === 'add' && (
        <Window title={t('pickMaterial')} onClose={() => setOpen(undefined)}>
          <Families label={t('pickMaterial')}>{(id) => <button key={id} data-testid="pick" onClick={() => add(id)}><MaterialSample id={id} /></button>}</Families>
        </Window>
      )}
      {open === 'saved' && <Saved ideas={saved} onClose={() => setOpen(undefined)} go={go} onOpen={reopen} />}
      {open === 'left' && first && <Window narrow title={t('libraryAsk')} onClose={() => setOpen(undefined)}><Leftover piece={first} post={post} /></Window>}
      {typeof open === 'object' && <Care piece={pieces.find(({ material }) => material === open.care)} material={open.care} onClose={() => setOpen(undefined)} post={post} go={go} />}
    </article>
  )
}

const writes = ({ material, ...piece }: OnTable) => `${material} ${boardText(piece)}`

/** What they asked about this piece, each with what was shown, and whether the AI is still thinking. */
function Conversation({ turns, busy, many }: { turns: Turn[]; busy?: Turn; many: boolean }) {
  const { t, pick } = useLanguage()
  const name = useShortName()
  const last = turns.at(-1)
  if (!last && !busy) return null
  const titles = ({ from, asked, ideas }: Turn) => projectsFor([from], asked, {}, ideas).first.slice(0, 3).map(({ idea }) => pick(idea.title).toLowerCase())
  return (
    <div className="talk" role="group" aria-label={t('inspAsked')}>
      {turns.map((turn, i) => {
        const showed = turn === last && !busy ? [] : titles(turn)
        return (
          <div key={i}>
            <p className="mine">{turn.said}</p>
            {showed.length > 0 && <small>{t('inspireShowed', { ideas: list(showed, pick(['y', 'and'])) })}</small>}
          </div>
        )
      })}
      {busy && <p className="mine">{busy.said}</p>}
      <div role="status">
        {busy ? <small className="typing">{t('thinking')}</small> : last?.ideas && (
          <small>
            {!last.ideas.length ? t('inspNoAi') : <>
              {many && t('inspOnePiece', { material: name(last.from.material), size: sizeText(last.from) })}{' '}
              {last.from.mm !== mmOf(last.from.material) && t('inspListedThick', { n: mmOf(last.from.material) })}
            </>}
          </small>
        )}
      </div>
    </div>
  )
}

/** The ideas they saved. Each one opens again on the table it was made with. */
function Saved({ ideas, onOpen, onClose, go }: { ideas: Making[]; onOpen: (idea: string) => void; onClose: () => void; go: Go }) {
  const { t } = useLanguage()
  return (
    <Window narrow title={t('inspSaved')} onClose={onClose}>
      <div className="saved-list">
        {ideas.length === 0 && <p>{t('inspNoneSaved')}</p>}
        {ideas.map(({ id, name, picture, idea }) => (
          <button key={id} onClick={() => onOpen(idea!)}>{picture && <img src={picture} alt="" width={96} height={72} />}<b>{name}</b></button>
        ))}
        {ideas.length > 0 && <button className="outline" onClick={() => go('project')}>{t('inspSeeProjects')}</button>}
      </div>
    </Window>
  )
}

/** What to do with what is left: somebody else picks it up. */
function Leftover({ piece, post }: { piece: Pick<OnTable, 'material'> & { w?: number; h?: number }; post: (piece: { material: string; w?: number; h?: number }) => void }) {
  const { t, amount } = useLanguage()
  return (
    <div className="library" data-testid="library">
      <p>{t('libraryLead')}</p>
      <Line label={t('libraryFee')}>{amount(HAND_OVER.pays)}</Line>
      <p>{t('libraryFor')} {t('librarySell')}</p>
      <button className="cta" onClick={() => post(piece)}>{t('postOffcut')}</button>
    </div>
  )
}

/** One material: what it is like, how to work with it safely, how to use all of it and where its leftovers go. */
function Care({ material, piece, onClose, post, go }: { material: string; piece?: OnTable; onClose: () => void; post: (piece: { material: string; w?: number; h?: number }) => void; go: Go }) {
  const { t, pick } = useLanguage()
  const name = useMaterialName()
  const { like, safe, keep } = CARE[material]!
  const small = examples(material, SMALL, 3).map(({ idea }) => pick(idea.title).toLowerCase())
  return (
    <Window title={name(material)} onClose={onClose}>
      <div className="care">
        <div className="like"><img src={sampleOf(material)} alt="" width={480} height={320} /><p>{pick(like)} {pick(USES[material]!.good)}</p></div>
        <div data-testid="safe">
          <h3>{t('careSafe')}</h3>
          <p>{pick(TOOLS[material]!)}</p>
          <ul>{safe.map((tip) => <li key={tip[0]}>{pick(tip)}</li>)}</ul>
        </div>
        <div data-testid="save">
          <h3>{t('careSave')}</h3>
          <ul>
            <li>{t(cutByShop(material) ? 'saveAsk' : 'saveMark')}</li>
            <li>{t('saveShare')}</li>
            <li>{pick(keep)}</li>
            {small.length > 0 && <li>{t('saveSmall', { size: sizeText(SMALL), ideas: list(small, pick(['y', 'and'])) })}</li>}
          </ul>
        </div>
        <details>
          <summary>{t('libraryAsk')}</summary>
          <Leftover piece={piece ?? { material }} post={post} />
        </details>
        <button className="outline" onClick={() => go('explore')}>{t('findMaterial')}</button>
      </div>
    </Window>
  )
}
