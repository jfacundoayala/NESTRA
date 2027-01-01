import type { Post } from '../store'
import type { TextKey } from '../i18n/texts'
import { PIECES } from '../purchase/demo'
import { afterFee, money, withFee, type Money } from '../purchase/money'
import { GROUPS, type Group } from './groups'
import { cutsNear, mineOf, openSpots, pieceIn, ROWS, SHOPS, type Row, type Shop } from './shops'

/** `also` is what else people call it, for the search. */
export const MATERIALS = [
  { id: 'mdf', mm: 3, name: ['MDF · 3 mm', 'MDF · 3 mm'] },
  { id: 'eucalyptus', mm: 15, name: ['Eucalipto · 15 mm', 'Eucalyptus wood · 15 mm'] },
  { id: 'greyboard', mm: 2, name: ['Cartón gris · 2 mm', 'Gray cardboard · 2 mm'] },
  { id: 'acrylic', mm: 3, name: ['Acrílico · 3 mm', 'Acrylic · 3 mm'] },
  { id: 'ceramic', mm: 8, name: ['Cerámico · 8 mm', 'Ceramic tile · 8 mm'] },
  { id: 'marble', mm: 20, name: ['Mármol · 20 mm', 'Marble · 20 mm'], stone: true },
  { id: 'plywood', mm: 18, name: ['Fenólico · 18 mm', 'Plywood · 18 mm'] },
  { id: 'melamine', mm: 18, name: ['Melamina blanca · 18 mm', 'White melamine board · 18 mm'] },
  { id: 'osb', mm: 9, name: ['OSB · 9 mm', 'OSB · 9 mm'] },
  { id: 'fibercement', mm: 8, name: ['Placa de cemento · 8 mm', 'Fiber cement board · 8 mm'] },
  { id: 'granite', mm: 20, name: ['Granito · 20 mm', 'Granite · 20 mm'], stone: true },
  { id: 'glass', mm: 4, name: ['Vidrio float · 4 mm', 'Float glass · 4 mm'] },
  { id: 'aluminium', mm: 1, name: ['Chapa de aluminio · 1 mm', 'Aluminum panel · 1 mm'], also: 'aluminium' },
  { id: 'pvc', mm: 3, name: ['PVC espumado · 3 mm', 'Foamed PVC board · 3 mm'], also: 'foamex sintra foamboard' },
  { id: 'denim', mm: 1, name: ['Denim · 1 mm', 'Denim · 1 mm'], also: 'tela fabric gabardina algodon jean canvas cotton cloth', soft: true },
  { id: 'fauxleather', mm: 1, name: ['Cuerina · 1 mm', 'Faux leather · 1 mm'], also: 'ecocuero leatherette', soft: true },
  { id: 'tarp', mm: 1, name: ['Lona vinílica · 1 mm', 'Vinyl tarpaulin · 1 mm'], also: 'toldo awning banner', soft: true },
  { id: 'leather', mm: 2, name: ['Cuero vacuno · 2 mm', 'Cow leather · 2 mm'], also: 'hide', soft: true },
] as const
/** What a search finds it by, whatever language the page is in: people look for "foam board" and "aluminium" in Spanish too. */
export const calledBy = (id: string) => MATERIALS.filter((m) => m.id === id).map((m) => [...m.name, 'also' in m ? m.also : ''].join(' ')).join()

/** The picture of a sample of each one, made by scripts/material_samples.py. */
export const sampleOf = (material: string) => `/materials/${material}.webp`
/** The same piece turned all the way round, frame by frame (view.ts). It is heavy, so only the page of one material asks for it. */
export const turnOf = (material: string) => `/materials/${material}-turn.webp`
/** A corner of it seen very close: its surface and its thickness. */
export const closeOf = (material: string) => `/materials/${material}-close.webp`
/** Its surface seen from above, to fill a drawing with it. */
export const topOf = (material: string) => (MATERIALS.some((m) => m.id === material) ? `url(/materials/${material}-top.webp)` : undefined)

export const isMaterial = (id: unknown) => MATERIALS.some((m) => m.id === id)
/** For the AI, that reads English. */
export const nameForAi = (id: string) => MATERIALS.find((m) => m.id === id)!.name[1]

export type Kind = 'spot' | 'row' | 'group' | 'offcut'
export interface Split { pays: Money; owner: Money }
export interface Offer {
  id: string
  kind: Kind
  material: string
  size: { w: number; h: number }
  tag: TextKey
  place?: TextKey
  /** Free text, only for what the person posted. */
  ownPlace?: string
  split?: Split
  /** The shop that opened it. */
  shop?: string
  /** The sheet that people are filling, only in the simulation. */
  row?: Row
  /** The people who order whole units together, only in the simulation. */
  group?: Group
  /** What it looks like when that is not just its material: the name of a picture or a finish (looks.ts). */
  look?: string
  /** What only a leftover piece says of itself. An example has it in both languages, and a post as its person wrote it. */
  about?: About
}
type Told = readonly [string, string]
export interface About {
  finish?: Told; state?: Told; flaws?: Told; city?: string; who?: Told
  handover?: NonNullable<Post['handover']>
  /** Its real thickness, when the person measured one. */
  mm?: number
  /** The pictures the person took, the main one first. */
  photos?: string[]
}

/** Whoever picks up something passed on contributes 2.00. All of it is for NESTRA, for connecting the two people and arranging the handover. */
export const HAND_OVER: Split = { pays: money('2'), owner: 0n }
export const sale = (base: Money): Split => ({ pays: withFee(base), owner: afterFee(base) })

const [ANA, JUAN, MARIA]: Told[] = [['Ana', 'Anna'], ['Juan', 'John'], ['María', 'Mary']]
/** Made-up examples, always shown with the "Example" or "Simulated" notice. */
const EXAMPLES: Offer[] = [
  { id: 'eucalyptus-sale', kind: 'offcut', material: 'eucalyptus', size: { w: 400, h: 250 }, tag: 'forSale', place: 'lightMarks', split: sale(money('10')), about: { finish: ['Natural', 'Natural'], state: ['Con marcas leves', 'Small marks'], flaws: ['Tiene una marca corta en una cara.', 'It has one short mark on one side.'], city: 'Resistencia', who: ANA, handover: 'pickup' } },
  { id: 'leather', kind: 'offcut', material: 'leather', size: { w: 500, h: 360 }, tag: 'forSale', split: sale(money('8')), about: { finish: ['Graso', 'Oiled'], state: ['Sin uso', 'Unused'], flaws: ['El borde es irregular. Las medidas son de la parte útil.', 'The edge is uneven. The size is that of the useful part.'], city: 'Corrientes', who: JUAN, handover: 'both' } },
  { id: 'last-spot', kind: 'spot', material: 'mdf', size: { w: 460, h: 304 }, tag: 'lastSpot', place: 'northWorkshop', shop: 'taller-norte' },
  { id: 'acrylic', kind: 'offcut', material: 'acrylic', size: { w: 320, h: 210 }, tag: 'surplus', place: 'clear', split: sale(money('6')), about: { finish: ['Transparente', 'Transparent'], state: ['Sin uso', 'Unused'], city: 'Barranqueras', who: MARIA, handover: 'pickup' } },
  { id: 'floral', kind: 'offcut', material: 'denim', look: 'floral', size: { w: 800, h: 500 }, tag: 'forSale', split: sale(money('3.5')), about: { finish: ['Estampado', 'Printed'], state: ['Sin uso', 'Unused'], city: 'Resistencia', who: ANA, handover: 'delivery' } },
  { id: 'denim', kind: 'offcut', material: 'denim', size: { w: 850, h: 600 }, tag: 'forSale', split: sale(money('4.5')), about: { finish: ['Azul oscuro', 'Dark blue'], state: ['Sin uso', 'Unused'], flaws: ['Un borde está deshilachado.', 'One edge is frayed.'], city: 'Corrientes', who: MARIA, handover: 'both' } },
  { id: 'aluminium', kind: 'offcut', material: 'aluminium', size: { w: 400, h: 300 }, tag: 'forSale', place: 'filedEdges', split: sale(money('5')), about: { finish: ['Cepillado', 'Brushed'], state: ['Bordes limados', 'Filed edges'], city: 'Barranqueras', who: JUAN, handover: 'pickup' } },
  { id: 'eucalyptus', kind: 'offcut', material: 'eucalyptus', size: { w: 300, h: 200 }, tag: 'contribution', place: 'unused', split: HAND_OVER, about: { finish: ['Natural', 'Natural'], state: ['Sin uso', 'Unused'], city: 'Resistencia', who: JUAN, handover: 'pickup' } },
  { id: 'pvc', kind: 'offcut', material: 'pvc', size: { w: 500, h: 350 }, tag: 'contribution', place: 'whiteUnused', split: HAND_OVER, about: { finish: ['Blanco', 'White'], state: ['Sin uso', 'Unused'], city: 'Resistencia', who: MARIA, handover: 'pickup' } },
  { id: 'glass', kind: 'offcut', material: 'glass', size: { w: 400, h: 300 }, tag: 'forSale', split: sale(money('6.5')), about: { finish: ['Transparente', 'Transparent'], state: ['Bordes pulidos', 'Polished edges'], city: 'Corrientes', who: ANA, handover: 'pickup' } },
  { id: 'melamine', kind: 'offcut', material: 'melamine', size: { w: 500, h: 380 }, tag: 'forSale', split: sale(money('9')), about: { finish: ['Blanca', 'White'], state: ['Con marcas leves', 'Small marks'], flaws: ['Falta tapacanto en un lado.', 'One side has no edge banding.'], city: 'Barranqueras', who: JUAN, handover: 'delivery' } },
]

/** In English these are sold as slabs and not as sheets. */
export const isStone = (id: string) => MATERIALS.some((m) => m.id === id && 'stone' in m)
/** Sewn and not sawn. Three of them come in rolls, and leather is a hide. */
export const isSoft = (id: string) => MATERIALS.some((m) => m.id === id && 'soft' in m)
/** What people share of a material: a sheet, a slab of stone, a length cut from a roll, or the straight part of a hide. */
export type Unit = 'sheet' | 'slab' | 'length' | 'hide'
export const unitOf = (id: string): Unit => (isStone(id) ? 'slab' : id === 'leather' ? 'hide' : isSoft(id) ? 'length' : 'sheet')
const OPEN = { sheet: 'openSheet', slab: 'openSlab', length: 'openLength', hide: 'openHide' } as const satisfies Record<Unit, TextKey>

const fromRow = (row: Row): Offer => ({ id: row.id, kind: 'row', material: row.material, size: pieceIn(row, mineOf(row)).size, tag: row.box ? 'openBox' : OPEN[unitOf(row.material)], shop: row.shop, row })

const fromGroup = (group: Group): Offer => ({ id: group.id, kind: 'group', material: group.material, size: group.size, tag: 'openGroup', group })

const fromPost = (post: Post): Offer => ({
  id: post.id, kind: 'offcut', material: post.material, size: { w: post.w, h: post.h },
  tag: post.sale ? 'forSale' : 'contribution', ownPlace: post.place,
  split: post.sale ? sale(money(post.price)) : HAND_OVER,
  about: { ...asWritten(post), city: post.city, handover: post.handover, mm: post.mm, photos: picturesOf(post.photos) },
})
/** Only pictures of this browser or of this page: what was saved may have been changed by hand. */
const picturesOf = (saved: unknown) => (Array.isArray(saved) ? saved.filter((one): one is string => typeof one === 'string' && /^(data:image\/|\/photos\/)/.test(one)) : undefined)
const asWritten = ({ finish, state, flaws }: Post): About => {
  const same = (text?: string): Told | undefined => (text ? [text, text] : undefined)
  const known = STATES.find(({ id }) => id === state)
  return { finish: same(finish), state: known ? known.name : same(state), flaws: same(flaws) }
}
/** The ways a leftover piece can be, to choose from. */
export const STATES = [
  { id: 'unused', name: ['Sin uso', 'Unused'] },
  { id: 'marks', name: ['Con marcas leves', 'Small marks'] },
  { id: 'worn', name: ['Con uso', 'Used'] },
  { id: 'repair', name: ['Para arreglar', 'Needs repair'] },
] as const

/** Only what a shop with its cutting close by offers. What a person posts has no shop and stays. */
export const listed = (offers: Offer[], shops: Pick<Shop, 'id' | 'cut'>[] = SHOPS) => offers.filter(({ shop }) => !shop || shops.some((one) => one.id === shop && cutsNear(one)))
export const allOffers = (posts: Post[]): Offer[] => listed([...EXAMPLES, ...GROUPS.map(fromGroup), ...ROWS.map(fromRow), ...posts.map(fromPost)])

/** What is open of one material: how many shared orders, and how many of their spots somebody already took. */
export interface OpenOf { material: string; orders: number; taken: number; spots: number }
/** A shared order somebody can still get into: a sheet with an open spot, or the order on Stellar while it waits for its last person. */
export const hasOpenSpot = ({ kind, row }: Offer, arrived: Record<string, number[]>, lastSpotOpen: boolean) =>
  row ? openSpots(row, arrived[row.id]).length > 0 : kind === 'spot' && lastSpotOpen

/**
 * Every material with a shared order that still has an open spot, in the order of the shops.
 * `arrived` are the spots taken in this browser. `lastSpotOpen` says whether the order on Stellar still waits for its last person.
 */
export function openByMaterial(arrived: Record<string, number[]>, lastSpotOpen: boolean): OpenOf[] {
  const found = new Map<string, OpenOf>()
  const count = (material: string, taken: number, spots: number) => {
    const so = found.get(material) ?? { material, orders: 0, taken: 0, spots: 0 }
    found.set(material, { material, orders: so.orders + 1, taken: so.taken + taken, spots: so.spots + spots })
  }
  for (const offer of allOffers([])) {
    if (!hasOpenSpot(offer, arrived, lastSpotOpen)) continue
    const { material, row } = offer
    if (row) count(material, row.spots.length - openSpots(row, arrived[row.id]).length, row.spots.length)
    else count(material, PIECES.length - 1, PIECES.length)
  }
  return [...found.values()]
}

/** The piece somebody would work with. */
export const pieceOf = (offer: Offer) => offer.size
/** Where each one is seen and bought. */
export const pageOf = ({ kind, id }: Offer) => (kind === 'spot' ? 'last-spot' : kind === 'group' ? `bulk/${id}` : kind === 'row' ? `sheet/${id}` : `offer/${id}`) as 'last-spot' | `bulk/${string}` | `sheet/${string}` | `offer/${string}`
