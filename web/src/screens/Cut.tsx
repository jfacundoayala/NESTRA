import { DemoSavings } from "../components/DemoSavings"
import { useEffect, useMemo, useRef, useState } from 'react'
import { fromInside } from '../address'
import type { Go } from '../App'
import { Choice, Line, NoLaser, NumberField, sizeText, useOnSheet, useSheetText } from '../components/Basics'
import { CutCosts } from '../components/CutCosts'
import { CutView, type Other } from '../components/CutView'
import { BuyAlone, JoinRoom, useOthersOn } from '../components/CutWays'
import { Guide } from '../components/Guide'
import { MaterialPicker, photoOf, surfaceOf, useLookName, useThickness, type Look } from '../components/MaterialPicker'
import { nameOf, OwnSheet, PickMine, useSplit } from '../components/OwnSheet'
import { Passes, useCuttingCost } from '../components/Passes'
import { SEARCH } from '../components/StackArt'
import { Tabs } from '../components/Tabs'
import { useLength, type Length } from '../components/units'
import { companyOf, examplePrice, freeStrip, roomsFor, tell, wholePrice } from '../data/company'
import { FIT_START } from '../data/fit'
import { searchWord } from '../data/guide'
import { cutByShop, TOOLS } from '../data/ideas'
import { pageOf } from '../data/offers'
import { allPieces, carry, keepDraft, keptDraft, labelsOf, LETTERS, readPlan, SPARE, writePlan, type Plan } from '../data/plan'
import { formatOf, formatsOf, LONGEST, OTHER, sheetWrong, SIDE, thicknessesOf, thicknessOf, usualOf } from '../data/sheets'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { fewest, passes, PASS_EXAMPLE } from '../layout/cuts'
import { coverage, pack, SHEET, type Piece, type Size } from '../layout/pack'
import { keptOwn } from '../ownStore'
import { EMILY, EMILY_DEAL, PIECES } from '../purchase/demo'
import { network } from '../stellar/network'
import { useStore } from '../store'

const DEMO = { material: 'mdf', pieces: PIECES.map(({ w, h }): Piece => ({ w, h, count: 1 })), turn: false }
/** The three pieces of the demo, in any order and on any sheet. With another size they are already theirs. */
const sorted = (pieces: Piece[]) => pieces.map(({ w, h, count }) => `${w}x${h}x${count}`).sort().join()
const area = (p: Piece) => p.w * p.h * p.count
/** With more pieces than these, trying other orders would make the page wait. */
const MOST_TO_REORDER = 40
const DEMO_PICK = nameOf(LETTERS[EMILY]!)

type Part = 'pieces' | 'costs' | 'share'
/** The three ways of buying: a spot in an order that is open, an order of their own, or everything for them. */
type Way = 'join' | 'create' | 'alone'
const WAYS = [['join', 'cutJoin'], ['create', 'cutCreate'], ['alone', 'cutAlone']] as const satisfies [Way, TextKey][]

/** `from` is the plan somebody shared in a link. */
export function Cut({ from, go }: { from?: string; go: Go }) {
  const { t, pick, percent, amount, english, link } = useLanguage()
  const { list, makings, posts, taken, step, update } = useStore()
  const names = useOnSheet()
  const lookName = useLookName()
  const thick = useThickness()
  const othersOn = useOthersOn()
  const [shared] = useState(() => (from ? readPlan(from) : undefined))
  /** Somebody else made it, so it is not theirs until they say so. The plans of the page itself need no notice. */
  const [sent] = useState(() => !!shared && !fromInside() && ![writePlan(DEMO), FIT_START].includes(writePlan(shared)))
  /** What they left here before going to another section. A link says which plan to open, so it goes first. */
  const [left] = useState(() => (from ? undefined : keptDraft()))
  const [first] = useState((): Plan => shared ?? left ?? DEMO)
  /** What the plan is made of and on what: the picker shows one at once and gives back the one from before. */
  const [stuff, setStuff] = useState(() => {
    const { material, finish, sheet = SHEET, mm = thicknessOf(material, sheet)! } = first
    return { material, finish, mm, sheet, typed: formatOf(sheet, material, mm) === OTHER }
  })
  const { material, finish, mm, sheet, typed } = stuff
  const setSheet = (size: Size) => setStuff({ ...stuff, sheet: size })
  const look: Look = { material, finish }
  const say = useSheetText(material)
  const [before, setBefore] = useState<typeof stuff>()
  const [pieces, setPieces] = useState(first.pieces)
  const [turn, setTurn] = useState(first.turn)
  /** One more piece in case a cut goes wrong. Nobody has one until they ask for it. */
  const [spare, setSpare] = useState<Size | undefined>(first.spare)
  const cost = useCuttingCost(left)
  /** What a whole sheet costs at their shop, once they typed it. */
  const [whole, setWhole] = useState(left?.whole)
  /** Which example people are on the sheet in Costs. */
  const [people, setPeople] = useState(() => [...(left?.people ?? '11')].map((one) => one === '1'))
  const [unit, setUnit] = useState<Length>(left?.unit ?? 'mm')
  const { size: inUnit } = useLength(unit)
  /** Whoever has a sheet open in the contract comes back to it. */
  const [part, show] = useState<Part>(() => (network && keptOwn(network.nestra) ? 'share' : 'pieces'))
  const [asked, setWay] = useState<Way>()
  /** The piece they are looking at. The spare one goes after the others. */
  const startsInDemo = writePlan(first) === writePlan(DEMO)
  const [custom, setCustom] = useState(false)
  const [looked, setLooked] = useState<number>(startsInDemo ? EMILY : 0)
  const planned: Plan = { material, finish, mm, pieces, turn, sheet, spare }
  const plan = writePlan(planned)
  /** What was done with a plan. It says nothing about the next one. */
  const [note, setNote] = useState<{ text: TextKey; plan: string } | undefined>(from && !shared ? { text: 'planGone', plan } : undefined)

  const formats = formatsOf(material, mm)
  const listed = typed ? undefined : formats.find(({ id }) => id === formatOf(sheet, material, mm))
  /** While somebody types another size, it can be one no sheet has. */
  const wrong = sheetWrong(sheet)
  const real = !wrong
  const about = `sheet-from${wrong ? ' sheet-wrong' : ''}`
  /** Everything to cut: the spare piece goes last, so the plan without it is the same plan minus one piece. */
  const all = useMemo(() => allPieces({ pieces, spare }), [pieces, spare])
  const placed = useMemo(() => (real ? pack(all, turn, sheet) : null), [real, all, turn, sheet])
  const base = useMemo(() => (spare && real ? pack(pieces, turn, sheet) : placed), [spare, real, pieces, turn, sheet, placed])
  /** The passes of this plan and of the one next to it: without the spare, or with the pieces in another order. */
  const cuts = useMemo(() => {
    if (!placed) return
    const mine = passes(placed, sheet)
    if (spare) return { mine, without: base ? passes(base, sheet) : null, tried: false }
    const tried = placed.length <= MOST_TO_REORDER
    const found = tried ? fewest(pieces, turn, sheet) : undefined
    return { mine, without: null, tried, other: found && (mine === null || found.passes < mine) ? found : undefined }
  }, [placed, base, spare, pieces, turn, sheet])
  const cutting = cost.of(cuts?.mine)
  const labels = labelsOf(placed ?? [], { pieces, spare })
  const example = sorted(pieces) === sorted(DEMO.pieces)
  const split = useSplit({ plan, placed, labels, cutting, example, start: left?.picked })

  // Costs: the same plan with the example people on it.
  const usual = examplePrice(material, sheet)
  const price = wholePrice(whole ?? `${Number(usual) / 1e7}`)
  const demo = plan === writePlan(DEMO)
  const demoReady = demo && !split.mineNow.own && split.picked.length === 1 && split.picked[0] === DEMO_PICK
    && people[0] && people[1] && whole === undefined && cost.price === PASS_EXAMPLE && cost.fixed === ''
  const group = demoReady && !custom && !(part === 'share' && asked && asked !== 'join')
  const { room: leftOver, others: could } = companyOf(placed ?? [], split.mine, sheet)
  // The packer may reorder pieces. Keep Anna and John tied to their original piece IDs.
  if (demo && !leftOver) could.sort((a, b) => a[0]!.piece - b[0]!.piece)
  const there = could.flatMap((places, index) => (people[index] ? [{ name: names[index]!, placed: places }] : []))
  /** With no space left, what the others do not take is theirs. */
  const theirs = (placed ?? []).filter((one) => leftOver || !there.some((other) => other.placed.includes(one)))
  const told = placed && split.mine.length && price !== undefined ? tell(theirs, there.map((one) => one.placed), sheet, price, cost.of) : undefined
  const alone = placed && price !== undefined ? tell(placed, [], sheet, price, cost.of) : undefined

  // Share: the way they asked for, or the one that can be done with these pieces.
  const rooms = useMemo(() => (part === 'share' && placed ? roomsFor({ material, finish, mm, pieces, turn, sheet, spare }, posts, taken, step, EMILY_DEAL.cost) : []), [part, placed, material, finish, mm, pieces, turn, sheet, spare, posts, taken, step])
  const way = asked ?? (group || (rooms.length && !split.mineNow.own) ? 'join' : 'create')
  const room = part === 'share' && way === 'join' && !group ? rooms[0] : undefined
  const strip = placed && !split.mineNow.own && pieces.length < LETTERS.length ? freeStrip(placed, sheet) : undefined

  const draft = JSON.stringify({ plan, picked: split.chosen, price: cost.price, fixed: cost.fixed, whole, people: people.map(Number).join(''), unit: unit === 'cm' ? unit : undefined })
  /** Opening a plan is not working on it, so a link somebody only looks at does not replace what they had. */
  const opened = useRef(draft)
  useEffect(() => {
    if (draft === opened.current) return
    opened.current = ''
    keepDraft(JSON.parse(draft))
  }, [draft])
  const letter = (piece: number) => (spare && piece === pieces.length ? SPARE : LETTERS[piece]!)
  const chosen = Math.min(looked, all.length - 1)
  const units = all.reduce((sum, { count }) => sum + count, 0)

  // "Another size" starts from the sheet on screen.
  const choose = (id: string) => setStuff({ ...stuff, typed: id === OTHER, sheet: formats.find((f) => f.id === id)?.size ?? sheet })
  const thicken = (next: number) => setStuff({ ...stuff, mm: next, sheet: typed ? sheet : formatsOf(material, next)[0]!.size })
  // The sheet stays when the new material is sold in that very size. If it is not, nobody said that it is, so the example comes back.
  const use = (next: Look) => {
    const { material: id } = next
    if (id === material) return setStuff({ ...stuff, finish: next.finish })
    const keeps = typed || formatOf(sheet, id) !== OTHER
    setStuff({ material: id, finish: next.finish, typed, sheet: keeps ? sheet : SHEET, mm: keeps && !typed ? thicknessOf(id, sheet)! : usualOf(id)! })
  }
  const total = all.reduce((sum, p) => sum + area(p), 0)
  const change = (index: number, part: Partial<Piece>) => setPieces(pieces.map((p, i) => (i === index ? { ...p, ...part } : p)))
  /** The copy goes after the others, so every piece keeps its letter and its owner. It is the one looked at, and the keyboard goes to it. */
  const [copies, setCopies] = useState(0)
  const lastRow = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (copies) lastRow.current?.focus() }, [copies])
  const duplicate = (index: number) => { setPieces([...pieces, { ...pieces[index]! }]); setLooked(pieces.length); setCopies(copies + 1) }
  /** Whoever joins gets the space that is left as one more piece. All the ones from before are theirs. */
  const leave = ({ w, h }: Size) => { setPieces([...pieces, { w, h, count: 1 }]); split.setPicked(labels.map(nameOf)) }
  const called = `${lookName(look)} · ${thick(mm)}`
  const save = () => {
    const on = listed?.id === 'demo' ? '' : ` · ${say('onSheet', { size: sizeText(sheet) })}`
    const entry = `Cut · ${called} · ${pieces.map((p) => `${sizeText(p)} × ${p.count}`).join(', ')}${spare ? ` · ${t('spareName')} ${sizeText(spare)}` : ''}${on}`
    const kept = makings.find((one) => one.plan === plan)
    const at = Date.now()
    update({
      list: [entry, ...list],
      // The same plan is kept once, with the state it already had.
      makings: [{
        id: `cut-${at}`, state: 'idea', ...kept, name: t('cutSavedName', { material: lookName(look) }), picture: photoOf(look), plan, at,
        materials: all.map(({ w, h, count }) => ({ material, w, h, mm, count })),
      }, ...makings.filter((one) => one !== kept)],
    })
    setNote({ text: 'saved', plan })
  }
  /** The material the guide found, looked for in Explore. */
  const find = (word: string) => {
    try { sessionStorage.setItem(SEARCH, word) } catch { /* then Explore opens without the search */ }
    go('explore')
  }
  /** The pieces go along, and each open sheet of this material says whether they fit. A finish or a thickness is not something an open sheet has. */
  const take = () => carry({ material, pieces, turn, sheet, spare })
  const findSheet = () => {
    take()
    find(searchWord(material, english))
  }
  const share = () => {
    const drawing = link(`#/cut/${plan}`)
    void navigator.clipboard.writeText(drawing).then(() => setNote({ text: 'linkCopied', plan }), () => prompt(t('copyLink'), drawing))
  }
  const start = () => {
    setStuff({ material: DEMO.material, finish: undefined, mm: usualOf(DEMO.material)!, sheet: SHEET, typed: false }); setPieces(DEMO.pieces); setTurn(DEMO.turn); setSpare(undefined)
    setLooked(EMILY)
    split.setPicked(undefined)
    setPeople([true, true])
    setWhole(undefined)
    cost.setPrice(PASS_EXAMPLE)
    cost.setFixed('')
    setCustom(false)
    setWay(undefined)
  }
  /** To the next part, with the keyboard on its name. */
  const forward = (next: Part) => { show(next); document.getElementById(`tab-${next}`)?.focus() }

  /** The picker takes the place of the fields, and the keyboard comes back to the button that opened it. */
  const opener = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  useEffect(() => { if (!before && closing.current) opener.current?.focus(); closing.current = !!before }, [before])

  /** The letter of a row. It says which piece the drawing has marked, and a tap marks another. */
  const mark = (piece: number) => <button ref={piece === pieces.length - 1 ? lastRow : undefined} className="letter" aria-label={t('lookAt', { piece: letter(piece) })} aria-pressed={piece === chosen} onClick={() => setLooked(piece)}>{letter(piece)}</button>
  /** A side, typed in the unit they chose and kept in whole millimetres. */
  const side = (label: string, value: number, onChange: (mm: number) => void, { min = 1, max = 5000, ...rest }: { min?: number; max?: number; describedBy?: string; invalid?: boolean } = {}) =>
    unit === 'mm' ? <NumberField label={label} value={value} min={min} max={max} onChange={onChange} {...rest} />
      : <NumberField label={label} value={value / 10} min={min / 10} max={max / 10} cents onChange={(cm) => onChange(Math.round(cm * 10))} {...rest} />

  const groupInfo = group && (
    <div className="your-part" data-testid="your-part" aria-live="polite">
      <span>{t('you')} · {inUnit(PIECES[EMILY]!)}</span>
      <b className="big">{amount(EMILY_DEAL.cost)}</b>
      <DemoSavings />
      <small>{t('cutDemoGroup')}</small>
      {/* Starting an order shows another price for this piece, so this one says which offer it is. */}
      <small data-testid="group-includes">{t('cutDemoIncludes')}</small>
      {there.map(({ name, placed: parts }) => <span key={name}>{name} · {parts.map(inUnit).join(' + ')}</span>)}
    </div>
  )
  const pieceFields = (
    <>
      {group && <p className="soft">{t('you')} · {LETTERS[EMILY]} · {inUnit(PIECES[EMILY]!)}</p>}
      {sent && <p className="box from-link" data-testid="from-link">{t('planFromLink')}</p>}
      <div className="field">
        <b aria-hidden="true">{t('material')}</b>
        <button ref={opener} className="material" aria-label={`${t('material')}: ${lookName(look)}`} onClick={() => setBefore(stuff)}><img src={photoOf(look)} alt="" width={62} height={40} /><span>{lookName(look)}</span></button>
      </div>
      <NoLaser material={material} />
      {/* Who cuts it, when it is not cut at home, and what its edges are like. */}
      {cutByShop(material) && <small className="sheet-from" data-testid="cut-by-shop">{pick(TOOLS[material]!)}</small>}
      <div className="sheet-fields">
        <label>{t('cutThickness')}
          <select value={mm} onChange={(e) => thicken(+e.target.value)}>{thicknessesOf(material).map((one) => <option key={one} value={one}>{thick(one)}</option>)}</select>
        </label>
        <label>{say('sheetSize')}
          <select value={listed?.id ?? OTHER} aria-describedby="sheet-from" onChange={(e) => choose(e.target.value)}>
            {formats.map(({ id, name, size }) => <option key={id} value={id}>{inUnit(size)} · {say(name)}</option>)}
            <option value={OTHER}>{t('sheetOther')}</option>
          </select>
        </label>
      </div>
      {!listed && (
        <div className="line piece-row" role="group" aria-label={t('sheetOther')}>
          {side(say('sheetWidth'), sheet.w, (w) => setSheet({ ...sheet, w }), { ...SIDE, describedBy: about, invalid: !real })}
          {side(say('sheetHeight'), sheet.h, (h) => setSheet({ ...sheet, h }), { ...SIDE, describedBy: about, invalid: !real })}
        </div>
      )}
      {/* What is wrong is said next to the fields. The panel announces that there is no plan. */}
      {wrong && <small className="sheet-from wrong" id="sheet-wrong">{say(wrong, { ...SIDE, n: LONGEST })}</small>}
      <small className="sheet-from" id="sheet-from">
        {!listed ? t('sheetOwn', SIDE) : listed.shop ? t('sheetFromShop', { shop: listed.shop, name: t(listed.name) }) : say('sheetFromDemo')}
      </small>
      <div className="line your-pieces">
        <h2>{t(example ? 'cutExample' : 'yourPieces')}</h2>
        <select aria-label={t('cutUnit')} value={unit} onChange={(e) => setUnit(e.target.value as Length)}><option>mm</option><option>cm</option></select>
      </div>
      {plan === FIT_START && <small className="sheet-from">{t('fitStartPiece')}</small>}
      <div className="piece-list">
        {pieces.map((p, i) => (
          <div className={`line piece-row ${i === chosen ? 'chosen' : ''}`} role="group" aria-label={t('pieceName', { piece: LETTERS[i]! })} key={i} onFocus={() => setLooked(i)}>
            {mark(i)}
            {side(t('width'), p.w, (w) => change(i, { w }))}
            {side(t('height'), p.h, (h) => change(i, { h }))}
            <NumberField label={t('count')} value={p.count} max={10} onChange={(count) => change(i, { count })} />
            <button className="off" disabled={pieces.length === LETTERS.length} aria-label={t('duplicatePiece', { piece: LETTERS[i]! })} onClick={() => duplicate(i)}><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5.75 5.75h8.5v8.5h-8.5zM10.25 5.5V1.75h-8.5v8.5H5.5" /></svg></button>
            {pieces.length > 1 && <button className="off" aria-label={t('removePiece', { piece: LETTERS[i]! })} onClick={() => { setPieces(pieces.filter((_, j) => j !== i)); setLooked(0) }}>×</button>}
          </div>
        ))}
      </div>
      <div className="line">
        {pieces.length < LETTERS.length ? <button className="text" onClick={() => { setPieces([...pieces, { w: 150, h: 100, count: 1 }]); setLooked(pieces.length) }}>{t('addPiece')}</button> : <span />}
        {plan !== writePlan(DEMO) && <button className="text" onClick={start}>{t('startPlan')}</button>}
      </div>
      {/* It opens on its own when the plan already has one of the two. */}
      <details className="more" open={first.turn || !!first.spare}>
        <summary>{t('cutTurnSpare')}</summary>
        <label className="check"><input type="checkbox" checked={turn} onChange={(e) => setTurn(e.target.checked)} /> {t('allowTurn')}</label>
        <label className="check"><input type="checkbox" checked={!!spare} onChange={(e) => setSpare(e.target.checked ? { w: pieces[0]!.w, h: pieces[0]!.h } : undefined)} /> {t('spareAdd')}</label>
        {spare && (
          <>
            <div className={`line piece-row ${pieces.length === chosen ? 'chosen' : ''}`} role="group" aria-label={t('spareName')} onFocus={() => setLooked(pieces.length)}>
              {mark(pieces.length)}
              {side(t('width'), spare.w, (w) => setSpare({ ...spare, w }), { describedBy: 'spare-start' })}
              {side(t('height'), spare.h, (h) => setSpare({ ...spare, h }), { describedBy: 'spare-start' })}
            </div>
            <small className="sheet-from" id="spare-start">{t('spareStart')}</small>
          </>
        )}
      </details>
      <Guide onSearch={find} onUse={(id) => use({ material: id })} />
      <PickMine split={split} />
      <button className="cta wide" disabled={!placed} onClick={() => forward('costs')}>{t('cutCompare')}</button>
    </>
  )
  const costs = !placed || !cuts ? <p>{t('costsNone')}</p> : (
    <>
      {demoReady && custom && <button className="text" onClick={() => { setCustom(false); setWay(undefined) }}>{t('cutDemoReturn')}</button>}
      {/* The same piece with the same people shows another price here, so it says why. */}
      {demoReady && custom && <small className="sheet-from" data-testid="custom-why">{t('cutCustomWhy')}</small>}
      <CutCosts
        offer={group ? <>{part === 'costs' && groupInfo}
          <button className="outline wide" onClick={() => setCustom(true)}>{t('cutDemoEdit')}</button>
        </> : undefined}
        material={material} split={split} told={told} others={could} room={leftOver} on={people} unit={unit} onPeople={setPeople}
        price={{ value: whole ?? `${Number(usual) / 1e7}`, typed: whole !== undefined, onChange: setWhole }}
      >
        <div className="shares">
          <h3>{say('costShare')}</h3>
          {pieces.map((p, i) => <Line key={i} label={LETTERS[i]}>{percent((area(p) / total) * 100)}</Line>)}
          {spare && <Line label={t('spareName')}>{percent(((spare.w * spare.h) / total) * 100)}</Line>}
        </div>
      </CutCosts>
      {!group && <Passes material={material} cuts={cuts} used={coverage(placed, sheet)} usedWithout={spare && base ? coverage(base, sheet) : undefined} sheet={sheet} cost={cost} onUse={setPieces} />}
      <button className="cta wide" onClick={() => { if (group) setWay('join'); forward('share') }}>{t('cutHowShare')}</button>
    </>
  )
  const others = room ? othersOn(room, taken[room.offer.id]) : []
  const sharing = (
    <>
      <Choice label={t('cutWay')} value={way} onChange={setWay} options={WAYS.map(([id, text]) => [id, t(text)] as const)} />
      {way === 'join' && group && <>{part === 'share' && groupInfo}<button className="cta wide" onClick={() => go('last-spot')}>{t('seeLastSpot')}</button></>}
      {way === 'join' && !group && (
        <>
          {room ? <JoinRoom room={room} rooms={rooms.length} others={others} pieces={units} unit={unit} onGo={() => { take(); go(pageOf(room.offer)) }} />
            : <p className="soft">{finish || mm !== usualOf(material) ? t('cutJoinPlain', { material: `${lookName({ material })} · ${thick(usualOf(material)!)}` }) : t('cutJoinNone')}</p>}
          <button className={`${room ? 'outline' : 'cta'} wide`} disabled={!placed} aria-describedby={demo ? 'fit-demo' : undefined} onClick={findSheet}>{say('fitFind')}</button>
          {demo && <small id="fit-demo">{t('fitDemoPieces')}</small>}
          {demo && <button className="outline wide" onClick={() => go('last-spot')}>{t('seeLastSpot')}</button>}
        </>
      )}
      {/* An order under way stays in the page while they look at another way of buying. */}
      <div hidden={way !== 'create'} className="way">
        <OwnSheet split={split} room={!!strip} plan={plan} material={material} surface={surfaceOf(look)} sheet={sheet} placed={placed} labels={labels} cutting={cutting} versus={demoReady ? EMILY_DEAL.cost : undefined} />
        {strip && <><button className="outline wide" aria-describedby="leave-note" onClick={() => leave(strip)}>{t('cutLeave')}</button><small id="leave-note">{t('cutLeaveNote', { size: inUnit(strip) })}</small></>}
      </div>
      {way === 'alone' && <BuyAlone told={alone} price={price} onSave={placed ? save : undefined} onPost={() => go('post')} />}
      <button className="text" disabled={!placed} onClick={share}>{t('sharePlan')}</button>
    </>
  )

  /** What the drawing shows: the plan, with the people of Costs on it, or the open sheet the pieces would go on. */
  const drawn: { placed: typeof theirs; others: Other[]; sheet: Size } = room ? { placed: room.placed, others, sheet: room.free.sheet }
    : part === 'costs' || (group && part === 'share' && way === 'join') ? { placed: theirs, others: there, sheet } : { placed: placed ?? [], others: [], sheet: real ? sheet : SHEET }
  /** How many are on the sheet and what theirs costs. While they set the pieces, how many went in. */
  const sums: { people: number; part?: bigint; say: TextKey } | undefined = part === 'pieces' ? undefined
    : group && (part === 'costs' || way === 'join') ? { people: PIECES.length, part: EMILY_DEAL.cost, say: 'cutPart' }
    : part === 'costs' ? { people: 1 + there.length, part: told?.part, say: 'cutPart' }
    : room ? { people: 1 + others.length, part: room.cost, say: 'cutPart' }
    : way === 'alone' ? { people: 1, part: alone?.alone, say: 'cutPart' }
    : way === 'create' && split.sums ? { ...split.sums, say: 'sumPart' } : undefined
  return (
    <div className="cut-screen">
      <article>
        <div className="section-top"><h1>{t('cutTitle')}</h1><small>{t(network ? 'cutUnits' : 'cutUnitsSim', { unit })}</small></div>
        <div className={`cut-parts ${before ? 'picking' : ''}`}>
          <div className="cut-panel">
            <div hidden={!!before}><Tabs label={t('cutTitle')} now={part} onChange={show} tabs={[['pieces', t('partPieces'), pieceFields], ['costs', t('partCosts'), costs], ['share', say('partShare'), sharing]]} /></div>
            {before && <MaterialPicker value={look} onLook={use} onUse={() => setBefore(undefined)} onCancel={() => { setStuff(before); setBefore(undefined) }} />}
          </div>
          <div className="preview">
            <CutView title={lookName(look)} {...drawn} material={material} surface={surfaceOf(look)} unit={unit} label={letter} chosen={chosen} onChoose={setLooked} />
            {/* The form that shares the sheet already says each change of the part. */}
            <div aria-live={part === 'share' ? 'off' : 'polite'}>
              {placed ? (
                <>
                  <dl className="sums">
                    <div><dt>{t('sumUsed')}</dt><dd className="big">{percent(coverage([...drawn.placed, ...drawn.others.flatMap((one) => one.placed)], drawn.sheet))}</dd></div>
                    {sums ? (
                      <>
                        <div><dt>{t('sumPeople')}</dt><dd>{sums.people}</dd></div>
                        <div className="yours"><dt>{t(sums.say)}</dt><dd>{sums.part === undefined ? t('sumNoCutting') : amount(sums.part)}</dd></div>
                      </>
                    ) : (
                      <>
                        <div><dt>{t('sumPlaced')}</dt><dd>{t('cutPlacedOf', { n: placed.length, all: units })}</dd></div>
                        <div className="yours"><dt>{t('cutLayout')}</dt><dd>{t('cutLayoutDone')}</dd></div>
                      </>
                    )}
                  </dl>
                  {spare && base && part === 'pieces' && <p className="spare-use">{t('spareUse', { with: percent(coverage(placed, sheet)), without: percent(coverage(base, sheet)) })}</p>}
                </>
              ) : <p className="box no">{!real ? say('sheetFix') : t(pack(all, true, sheet) ? 'fitsTurned' : spare && base ? 'spareNoFit' : 'noFit')}</p>}
            </div>
            <div className="line view-end">
              <small>{t('cutApprove')}</small>
              {/* Buying alone has its own button to save. This one keeps its place, so nothing moves. */}
              <button className="outline" style={part === 'share' && way === 'alone' ? { visibility: 'hidden' } : undefined} disabled={!placed} onClick={save}>{t('save')}</button>
            </div>
            <small role="status">{note?.plan === plan && t(note.text)}</small>
          </div>
        </div>
      </article>
    </div>
  )
}
