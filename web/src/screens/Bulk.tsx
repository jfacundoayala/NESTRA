import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Go } from '../App'
import { Heart, NoLaser, sizeText, useMaterialName } from '../components/Basics'
import { ByHand } from '../components/ByHand'
import { unitsOf } from '../components/OfferCard'
import { LastPlan, LastQueue, Queue, RowPlan, usePiece } from '../components/Rows'
import { Tabs } from '../components/Tabs'
import { Uses } from '../components/Uses'
import { Tell, Viewer } from '../components/Viewer'
import { Window } from '../components/Window'
import { ENOUGH, type Group } from '../data/groups'
import { samplePhoto } from '../data/looks'
import { arrange, gathered, groupPrice, lessInGroup, MAX_MINE, quote, SORTS, type Sort } from '../data/market'
import { allOffers, isSoft, pageOf, sampleOf, type Offer } from '../data/offers'
import { costOf, mineOf, SHOPS } from '../data/shops'
import { useLanguage } from '../i18n'
import type { TextKey } from '../i18n/texts'
import { EMILY_DEAL } from '../purchase/demo'
import { money, show } from '../purchase/money'
import { network } from '../stellar/network'
import { useStore } from '../store'

const GROUPS = allOffers([]).filter((offer) => offer.kind === 'group')
const SHEETS = allOffers([]).filter(({ kind }) => kind === 'row' || kind === 'spot')
/** The sheets shown at first. A button shows the rest, and a search looks in all of them. */
const FIRST = 9
const SORT_NAMES = { featured: 'bulkSortFeatured', closest: 'bulkSortClosest', price: 'bulkSortPrice' } as const satisfies Record<Sort, TextKey>

type Way = 'volume' | 'share'
/** How somebody left the list. Opening an order and coming back leaves it the same, and also after another section. */
let left: { way: Way; words: string; sort: Sort; all: boolean } = { way: 'volume', words: '', sort: 'featured', all: false }
/** The order opened from the list, and how far from the top of the window its card was. */
let opened: { id: string; top: number } | undefined
/** What was chosen in an order and not confirmed yet. */
const typed = new Map<string, { units: number; limit?: string }>()

/** Its picture alone on white. A board or a slab with none is drawn lying down, with its own surface. */
function LotPhoto({ offer: { material, group } }: { offer: Offer }) {
  const alone = samplePhoto(group?.finish ?? material)
  const lying = !alone && !isSoft(material)
  return <img className={lying ? 'lying' : undefined} src={alone ?? (lying ? `/materials/${material}-top.webp` : sampleOf(material))} alt="" width={504} height={333} loading="lazy" />
}
/** The name of a material without its thickness, which goes apart. */
function useNames() {
  const name = useMaterialName()
  return (material: string) => { const [short = '', thick = ''] = name(material).split(' · '); return { short, thick } }
}
const shopOf = ({ shop, group }: Offer) => SHOPS.find(({ id }) => id === (group?.shop ?? shop))!.name

/** The orders somebody can join: whole units with a group, or a place on a sheet. `which` is the order of a group that is open. */
export function Bulk({ which, go }: { which?: string; go: Go }) {
  const { t, percent } = useLanguage()
  const { groupOrders } = useStore()
  const order = GROUPS.find(({ id }) => id === which)
  const [now, setNow] = useState(() => (order ? { ...left, way: 'volume' as const } : left))
  const change = (some: Partial<typeof left>) => setNow((was) => (left = { ...was, ...some }))
  // The card that was tapped stays where it was, with its order open and once it is closed (startOf, App.tsx).
  const [from] = useState(() => opened)
  useEffect(() => { if (!which) opened = undefined }, [which])
  const mine = Object.fromEntries(groupOrders.map(({ group, units }) => [group, units]))
  const { way, words, sort, all } = now
  const found = { volume: arrange(GROUPS, { words, sort, mine }), share: arrange(SHEETS, { words, sort: 'featured' }) }
  const shown = all || words.trim() ? found.share : found.share.slice(0, FIRST)

  const open = (offer: Offer, card: HTMLElement) => {
    const above = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    opened = { id: offer.id, top: card.getBoundingClientRect().top - above }
    go(pageOf(offer))
  }
  // From the list, closing is going back, so the back button does not open it again.
  const close = () => (opened?.id === which ? history.back() : go('bulk'))

  const search = (
    <input type="search" className="find" aria-label={t('bulkSearch')} placeholder={t('bulkSearchHint')} value={words} onChange={(event) => change({ words: event.target.value })} />
  )
  const market = (offers: Offer[], total: number, card: (offer: Offer) => ReactNode) => (
    <>
      <span className="unseen" role="status">{words.trim() && (total === 1 ? t('bulkFoundOne') : t('bulkFound', { n: total }))}</span>
      {offers.length > 0 ? (
        <ul className="bulk-market">
          {offers.map((offer) => {
            const start = from?.id === offer.id ? from : undefined
            return <li key={offer.id} data-start={start && (which ? `bulk/${which}` : 'bulk')} style={start && { scrollMarginTop: start.top }}>{card(offer)}</li>
          })}
        </ul>
      ) : (
        <div className="none"><p>{t('bulkNone')}</p><button className="outline" onClick={() => change({ words: '' })}>{t('bulkClear')}</button></div>
      )}
    </>
  )
  return (
    <article className="bulk">
      <div className="section-top"><h1>{t('bulkName')}</h1><small>{t(way === 'share' && network ? 'testnetDemo' : 'bulkPretend')}</small></div>
      {which && !order && <p className="box lost" role="status">{t('bulkGone')}</p>}
      <div className="bulk-ways">
        <Tabs<Way>
          label={t('bulkWays')} now={way} onChange={(next) => change({ way: next, words: '' })}
          tabs={[
            ['volume', t('bulkVolume'), <>
              {search}
              <div>
                <div className="line lead">
                  <p>{t('bulkVolumeIs')} {t('bulkVolumeLead', { n: ENOUGH, percent: percent(lessInGroup(GROUPS[0]!.group!)) })}<small>{t('bulkMadeUp')}</small></p>
                  <select aria-label={t('bulkSort')} value={sort} onChange={(event) => change({ sort: event.target.value as Sort })}>
                    {SORTS.map((one) => <option key={one} value={one}>{t(SORT_NAMES[one])}</option>)}
                  </select>
                </div>
                {market(found.volume, found.volume.length, (offer) => <GroupLot offer={offer} group={offer.group!} mine={mine[offer.id]} onOpen={open} />)}
              </div>
            </>],
            ['share', t('bulkShare'), <>
              {search}
              <div>
                <div className="line lead"><p>{t('bulkShareLead')}<small>{t(network ? 'bulkOnlyOne' : 'shopsMadeUp')}</small></p></div>
                {market(shown, found.share.length, (offer) => <SheetLot offer={offer} onOpen={open} />)}
                <div className="actions">
                  {shown.length < found.share.length && <button className="outline" onClick={() => change({ all: true })}>{t('bulkRest', { n: found.share.length })}</button>}
                  <button className="outline" onClick={() => go('explore')}>{t('bulkShareAll')}</button>
                </div>
              </div>
            </>],
          ]}
        />
      </div>
      <Ends how={way === 'volume' ? t('bulkVolumeHow', { n: ENOUGH }) : t('bulkShareHow')} />
      {order?.group && <Order key={order.id} offer={order} group={order.group} go={go} onClose={close} />}
    </article>
  )
}

/** What explains it, for who asks. */
function Ends({ how }: { how: string }) {
  const { t } = useLanguage()
  return (
    <div className="ends">
      <details><summary>{t('bulkHow')}</summary><p>{how}</p></details>
      <ByHand />
    </div>
  )
}

/** One card of the market. The whole of it opens what it shows. */
function Lot({ offer, tag, note, price, under, action, onOpen, children }: {
  offer: Offer; tag: string; /** What comes after its thickness. */ note: string; price: string; under?: string; action: string
  onOpen: (offer: Offer, card: HTMLElement) => void; children: ReactNode
}) {
  const { short, thick } = useNames()(offer.material)
  return (
    <button className="bulk-lot" onClick={(event) => onOpen(offer, event.currentTarget)}>
      <span className="look"><LotPhoto offer={offer} /><b className="flag">{tag}</b></span>
      <span className="bulk-facts">
        <span className="line"><b className="name">{short}</b><b className="cost">{price}</b></span>
        <span className="line"><small><span className="thick">{thick}</span> · {note}</small>{under && <small className="under">{under}</small>}</span>
        {children}
        <NoLaser material={offer.material} short />
        <b className="see-it">{action} <span aria-hidden="true">→</span></b>
      </span>
    </button>
  )
}

function GroupLot({ offer, group, mine, onOpen }: { offer: Offer; group: Group; mine?: number; onOpen: (offer: Offer, card: HTMLElement) => void }) {
  const { t, pick, amount } = useLanguage()
  const { total, missing } = gathered(group, mine)
  const [units, one] = [t(unitsOf(group)[0]), t(unitsOf(group)[1])]
  return (
    <Lot
      offer={offer} note={pick(group.title)} price={amount(groupPrice(group))} action={t('bulkSee')} onOpen={onOpen}
      tag={missing === 0 ? t('bulkReached') : missing === 1 ? t('bulkMissingOne', { one }) : t('bulkMissing', { n: missing, units })}
    >
      <span className="filled" aria-hidden="true"><i style={{ width: `${Math.min(total / ENOUGH, 1) * 100}%` }} /></span>
      <span className="line"><span>{t('bulkCount', { n: total, all: ENOUGH, units })}</span><small>{t('bulkAlone', { one, price: amount(group.alone) })}</small></span>
      {mine && <b className="ordered">✓ {t('bulkMine', { n: mine })}</b>}
    </Lot>
  )
}

function SheetLot({ offer, onOpen }: { offer: Offer; onOpen: (offer: Offer, card: HTMLElement) => void }) {
  const { t, amount } = useLanguage()
  const { step, taken } = useStore()
  const piece = usePiece()
  const { row } = offer
  const spot = row && mineOf(row, taken[row.id])
  const full = !row && step !== 'none'
  return (
    <Lot
      offer={offer} onOpen={onOpen} action={t('bulkSeeSheet')} note={row || !network ? `${shopOf(offer)} · ${t('example')}` : shopOf(offer)} tag={t(row ? offer.tag : full ? 'lastSpotTaken' : 'lastSpot')}
      price={amount(row ? costOf(row, spot!) : EMILY_DEAL.cost)} under={t('bulkIfFull')}
    >
      <span className="on-it">
        {row ? <RowPlan row={row} tall={64} /> : <LastPlan tall={64} />}
        <span>
          {row ? <Queue row={row} /> : <LastQueue />}
          <small>{t('pieceForYou')} · <span className="size">{row ? piece(row, spot!) : sizeText(offer.size)}</span></small>
          {!row && network && <b className="real">{t('bulkOnStellar')}</b>}
        </span>
      </span>
    </Lot>
  )
}

/** One order of a group: how much this person asks for, and what it costs with those units. */
function Order({ offer, group, go, onClose }: { offer: Offer; group: Group; go: Go; onClose: () => void }) {
  const { t, pick, amount } = useLanguage()
  const { groupOrders, update } = useStore()
  const { short, thick } = useNames()(group.material)
  const material = useMaterialName()(group.material)
  const saved = groupOrders.find((one) => one.group === group.id)
  /** The least that is sure to cover it: what the same units cost without the group. */
  const enoughFor = (units: number) => show(quote(group, units).without, '.')
  const was = typed.get(group.id)
  const [units, setUnits] = useState(was?.units ?? saved?.units ?? 1)
  /** Until they write their own, the limit follows the units. */
  const [own, setOwn] = useState(was?.limit)
  const [editing, edit] = useState(!saved)
  const heading = useRef<HTMLHeadingElement>(null)
  const [confirmed, confirm] = useState(false)
  useEffect(() => { if (confirmed) heading.current?.focus() }, [confirmed])
  const choose = (next: { units?: number; limit?: string }) => {
    const now = { units, limit: own, ...next }
    typed.set(group.id, now)
    setUnits(now.units)
    setOwn(now.limit)
  }

  const mine = editing ? units : saved!.units
  const limit = own ?? enoughFor(units)
  const deposit = editing ? (/^\d+(\.\d+)?$/.test(limit) ? money(limit) : 0n) : BigInt(saved!.deposit)
  const { without, goods, service, total, saved: less } = quote(group, mine)
  const enough = deposit >= total
  const { missing } = gathered(group, mine)
  const [many, one] = [t(unitsOf(group)[0]), t(unitsOf(group)[1])]
  const written = (count: number, paid: bigint) => `${t('bulkSaid')} · ${material} × ${count} · ${amount(paid)}`
  const save = () => {
    // One order in each group: changing it takes the place of the one before.
    const before = saved && written(saved.units, BigInt(saved.deposit))
    update(({ list, groupOrders: now }) => ({
      list: [written(units, deposit), ...list.filter((line) => line !== before)],
      groupOrders: [{ group: group.id, units, deposit: `${deposit}`, at: Date.now() }, ...now.filter((other) => other.group !== group.id)],
    }))
    typed.delete(group.id)
    setOwn(undefined)
    edit(false)
    confirm(true)
  }
  return (
    <Window title={short} onClose={onClose}>
      <div className="bulk-duo">
        <div className="showcase">
          <div className="line"><small>{pick(group.title)}</small><Heart id={offer.id} of={pick(group.title)} /></div>
          <LotPhoto offer={offer} />
          <div className="goal">
            <b>{missing === 0 ? t('bulkMeets') : missing === 1 ? t('bulkToGoalOne', { one, all: ENOUGH }) : t('bulkToGoal', { n: missing, units: many, all: ENOUGH })}</b>
            <span className="track" aria-hidden="true">{Array.from({ length: Math.max(ENOUGH, group.joined + mine) }, (_, i) => <i key={i} className={i < group.joined ? 'theirs' : i < group.joined + mine ? 'mine' : ''} />)}</span>
            <small>{t('bulkLegend', { n: group.joined, units: many, total: group.joined + mine })}</small>
          </div>
        </div>
        {editing ? (
          <form className="order" onSubmit={(event) => { event.preventDefault(); if (enough) save() }}>
            <h3>{t('bulkOrder')}</h3>
            <div className="line">
              <span>{t('bulkUnits', { units: many })}<small>{t('bulkMost', { n: MAX_MINE })}</small></span>
              <div className="step" role="group" aria-label={t('bulkUnits', { units: many })}>
                <button type="button" aria-label={t('bulkLess', { one })} aria-disabled={units <= 1} onClick={() => { if (units > 1) choose({ units: units - 1 }) }}>−</button>
                <output aria-live="polite">{units}</output>
                <button type="button" aria-label={t('bulkMore', { one })} aria-disabled={units >= MAX_MINE} onClick={() => { if (units < MAX_MINE) choose({ units: units + 1 }) }}>+</button>
              </div>
            </div>
            <label className="line"><span>{t('bulkLimit')}<small>{t('bulkLimitNote')}</small></span>
              <input type="number" inputMode="decimal" min={0} step="any" value={limit} aria-invalid={!enough || undefined} aria-describedby="order-back" onChange={(event) => choose({ limit: event.target.value })} />
            </label>
            <dl aria-live="polite">
              <div><dt>{t('bulkWithout')}</dt><dd>{amount(without)}</dd></div>
              <div><dt>{t('bulkWith')}</dt><dd>{amount(goods)}</dd></div>
              <div><dt>{t('bulkService')}</dt><dd>{amount(service)}</dd></div>
              <div className="total"><dt>{t('bulkTotal', { n: ENOUGH, units: many })}</dt><dd>{amount(total)}</dd></div>
              <div className="less"><dt>{t('bulkSaved')}</dt><dd>{amount(less)}</dd></div>
              <div className="total now"><dt>{t('bulkNow')}</dt><dd>{amount(deposit)}</dd></div>
            </dl>
            <p id="order-back" className={enough ? '' : 'warn'}>{enough ? t('bulkBack', { n: ENOUGH, units: many, back: amount(deposit - total) }) : t('bulkLow')} <small>{t('bulkBackAll', { n: ENOUGH })}</small></p>
            <button className="cta wide" disabled={!enough}>{t('bulkDeposit')}</button>
            <small className="pretends">{t('bulkPretend')}</small>
          </form>
        ) : (
          <div className="order done" data-testid="ordered">
            <h3 ref={heading} tabIndex={-1}><i aria-hidden="true">✓</i> {t('bulkDone')}</h3>
            <p>{t('bulkDoneMore')}</p>
            <dl>
              <div><dt>{t('bulkYouOrdered')}</dt><dd>{mine} × {short}</dd></div>
              <div><dt>{t('bulkYouPut')}</dt><dd>{amount(deposit)}</dd></div>
              <div className="total"><dt>{t('bulkIfReached', { n: ENOUGH, units: many })}</dt><dd>{amount(total)}</dd></div>
              <div className="less"><dt>{t('bulkSaved')}</dt><dd>{amount(less)}</dd></div>
            </dl>
            <p>{t('bulkBack', { n: ENOUGH, units: many, back: amount(deposit - total) })} <small>{t('bulkBackAll', { n: ENOUGH })}</small></p>
            <button className="cta wide" onClick={() => go('project')}>{t('bulkProjects')}</button>
            <button className="outline wide" onClick={() => { edit(true); confirm(false); choose({ units: saved!.units, limit: show(BigInt(saved!.deposit), '.') === enoughFor(saved!.units) ? undefined : show(BigInt(saved!.deposit), '.') }) }}>{t('bulkChange')}</button>
          </div>
        )}
      </div>
      <div className="more">
        <NoLaser material={group.material} />
        <details>
          <summary>{t('bulkMaterial')}</summary>
          <p>{pick(group.who)} {t('bulkSold', { shop: shopOf(offer) })}</p>
          <small className="unit">{thick} · {t('bulkUnitIs', { one, size: group.tiles ? t('tilesOf', { n: group.tiles, size: sizeText(group.size) }) : sizeText(group.size) })}</small>
          <div className="two"><Viewer offer={offer} tag={t(offer.tag)} /><Tell material={group.material} /></div>
          <Uses offer={offer} go={go} />
        </details>
      </div>
    </Window>
  )
}
