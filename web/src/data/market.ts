import { withFee, type Money } from '../purchase/money'
import { orderDeal, unitPrice } from '../purchase/prices'
import { ENOUGH, type Group } from './groups'
import { calledBy, type Offer } from './offers'
import { SHOPS } from './shops'
import { plain } from './wish'

/** The most units one person asks for in a group. */
export const MAX_MINE = 5
export const SORTS = ['featured', 'closest', 'price'] as const
export type Sort = (typeof SORTS)[number]

/** The ones seen first, in this order. The rest follow as they come. */
const FEATURED = [
  'design-fair', 'trophies', 'theater-set', 'tile-mural', 'craft-fair', 'plant-boxes',
  // Of the sheets, each one of another material.
  'last-spot', 'wood-four', 'marble-four', 'leather-four', 'glass-four', 'plywood-four', 'tiles-four', 'denim-four', 'acrylic-four',
]
const place = ({ id }: Offer) => (FEATURED.includes(id) ? FEATURED.indexOf(id) : FEATURED.length)

/** What each unit costs in a group that reaches its goal, with the service fee. */
export const groupPrice = ({ tiers }: Group): Money => withFee(tiers.at(-1)!.price)

/** What these units cost with the group and without it. `goods` and `service` add up to `total`. */
export function quote({ alone, tiers }: Group, units: number) {
  const last = tiers.at(-1)!
  const price = unitPrice(tiers, last.minUnits)!
  const { cost: total } = orderDeal(price, units)
  const [goods, without] = [price * BigInt(units), alone * BigInt(units)]
  return { without, goods, service: total - goods, total, saved: without - total }
}

/** What the group lowers the price, in percent and with the fee inside. It is the same for every group. */
export const lessInGroup = (group: Group) => (1 - Number(groupPrice(group)) / Number(group.alone)) * 100

/** The units a group has. `mine` are the ones asked for in this browser. */
export const gathered = ({ joined }: Group, mine = 0) => ({ total: joined + mine, missing: Math.max(ENOUGH - joined - mine, 0) })

/** What was searched, in either language and without minding the accents, in the order asked for. */
export function arrange(offers: Offer[], { words, sort, mine = {} }: { words: string; sort: Sort; mine?: Record<string, number> }): Offer[] {
  const wanted = plain(words).split(/\s+/).filter(Boolean)
  const found = offers.filter(({ material, group, shop }) => {
    const said = plain([calledBy(material), ...(group ? [...group.title, ...group.who] : []), SHOPS.find(({ id }) => id === (group?.shop ?? shop))?.name].join(' '))
    return wanted.every((word) => said.includes(word))
  })
  const rank = {
    featured: (a: Offer, b: Offer) => place(a) - place(b),
    closest: (a: Offer, b: Offer) => (a.group && b.group ? gathered(a.group, mine[a.id]).missing - gathered(b.group, mine[b.id]).missing : 0),
    price: (a: Offer, b: Offer) => (a.group && b.group ? Number(groupPrice(a.group) - groupPrice(b.group)) : 0),
  }[sort]
  return found.sort((a, b) => rank(a, b) || place(a) - place(b))
}
