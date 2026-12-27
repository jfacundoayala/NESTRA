import { EMILY_DEAL } from '../purchase/demo'
import { withFee, type Money } from '../purchase/money'
import { offcutClosePhoto, offcutPhoto, samplePhoto, surfacePhoto } from './looks'
import { closeOf, sampleOf, type Offer } from './offers'
import { costOf, mineOf } from './shops'

type Both = [string, string]

/** The categories of Explore. Every material of the list is in one of them, and only in one. */
export const CATEGORIES: { id: string; name: Both; photo: string; of: string[] }[] = [
  { id: 'wood', name: ['Maderas', 'Wood'], photo: samplePhoto('eucalyptus')!, of: ['eucalyptus', 'plywood'] },
  { id: 'leather', name: ['Cuero', 'Leather'], photo: samplePhoto('leather')!, of: ['leather'] },
  { id: 'acrylic', name: ['Acrílico', 'Acrylic'], photo: samplePhoto('acrylic-red')!, of: ['acrylic'] },
  { id: 'boards', name: ['Tableros', 'Boards'], photo: samplePhoto('mdf')!, of: ['mdf', 'melamine', 'osb', 'pvc', 'greyboard', 'fibercement'] },
  { id: 'textiles', name: ['Textiles', 'Fabric'], photo: samplePhoto('denim')!, of: ['denim', 'fauxleather', 'tarp'] },
  { id: 'metals', name: ['Metales', 'Metal'], photo: '/photos/sample-aluminium.webp', of: ['aluminium'] },
  { id: 'glass', name: ['Vidrio', 'Glass'], photo: samplePhoto('glass')!, of: ['glass'] },
  { id: 'stone', name: ['Piedra', 'Stone'], photo: samplePhoto('ceramic')!, of: ['marble', 'granite', 'ceramic'] },
]
export const inCategory = (id: string | undefined, material: string) => !id || !!CATEGORIES.find((one) => one.id === id)?.of.includes(material)

/** What somebody can see of a piece they do not know the material of, and what it may be. It never reads a photo. */
export const TRAITS: { name: Both; of: string[] }[] = [
  { name: ['Tiene vetas', 'It has grain'], of: ['eucalyptus', 'plywood'] },
  { name: ['Placa lisa y opaca', 'Smooth solid board'], of: ['mdf', 'melamine', 'pvc', 'greyboard'] },
  { name: ['Astillas o fibras a la vista', 'Visible strands or fibers'], of: ['osb', 'fibercement'] },
  { name: ['Se ve a través', 'You can see through it'], of: ['acrylic', 'glass'] },
  { name: ['Se dobla como una tela', 'It folds like fabric'], of: ['denim', 'leather', 'fauxleather', 'tarp'] },
  { name: ['Fría y pesada', 'Cold and heavy'], of: ['marble', 'granite', 'ceramic', 'aluminium'] },
]

export type Show = 'all' | 'offcut' | 'open' | 'favourites'
/** A sheet to share, the order on Stellar and a group order are all open orders. */
export const shows = (show: Show, offer: Offer, favourites: string[]) =>
  show === 'all' || (show === 'favourites' ? favourites.includes(offer.id) : (offer.kind === 'offcut') === (show === 'offcut'))

/** `turn` also takes a piece that is big enough lying the other way. */
export const bigEnough = ({ size }: Offer, min: { w: number; h: number }, turn: boolean) =>
  (min.w <= size.w && min.h <= size.h) || (turn && min.w <= size.h && min.h <= size.w)

/** What one person pays for it: their piece, their part of a sheet, or one unit of a group order at its best price. */
export const priceOf = (offer: Offer, arrived: Record<string, number[]> = {}): Money =>
  offer.row ? costOf(offer.row, mineOf(offer.row, arrived[offer.id])) : offer.group ? withFee(offer.group.tiers.at(-1)!.price) : offer.split?.pays ?? EMILY_DEAL.cost

export type Sort = 'featured' | 'price' | 'area'
/**
 * Featured is what the person posted, then the order of the list (the one Compare uses), with a group order after every two sheets.
 * The other two sort that same list, so what costs or measures the same keeps its place.
 */
export function inOrder(offers: Offer[], sort: Sort, arrived?: Record<string, number[]>): Offer[] {
  const own = offers.filter((one) => one.ownPlace !== undefined).reverse()
  const [groups, rows] = [offers.filter(({ group }) => group), offers.filter(({ row }) => row)]
  const mixed = rows.flatMap((row, i) => (i % 2 ? [row, ...groups.slice((i - 1) / 2, (i + 1) / 2)] : [row]))
  const featured = [...own, ...offers.filter((one) => !one.row && !one.group && one.ownPlace === undefined), ...mixed, ...groups.slice(Math.floor(rows.length / 2))]
  if (sort === 'price') return featured.sort((a, b) => Number(priceOf(a, arrived) - priceOf(b, arrived)))
  if (sort === 'area') return featured.sort((a, b) => b.size.w * b.size.h - a.size.w * a.size.h)
  return featured
}

/**
 * The picture of an offer. Of a post, the one its person took, and without one the sample of its material: never a photo of another piece.
 * Sheets of the same material take turns between our two pictures of it.
 */
export function photoOf({ about, look, material, kind, row, ownPlace, tag }: Offer): string {
  if (about?.photos?.length) return about.photos[0]!
  if (ownPlace !== undefined) return sampleOf(material)
  if (kind === 'offcut') return (tag === 'contribution' ? samplePhoto(material) : offcutPhoto(look ?? material)) ?? sampleOf(material)
  return (row && row.spots.length % 2 === 0 && samplePhoto(material)) || sampleOf(material)
}
/** Its texture seen from close, for the example pieces. */
export const closePhotoOf = ({ look, material }: Offer) => offcutClosePhoto(look ?? material) ?? (look && surfacePhoto(look)) ?? closeOf(material)
