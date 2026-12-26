/** Pictures of the redesign by Lucía Paz. They show what a material looks like and are not the stock of any shop. */
const photo = (name: string) => `/photos/${name}.webp`

/**
 * Finishes that a material of the list comes in. A finish changes the picture and its name.
 * The rules of its material (how it is cut, its thickness, what it is for) stay the same.
 */
export const FINISHES = [
  { id: 'acrylic-red', material: 'acrylic', name: ['Acrílico bordó', 'Burgundy acrylic'] },
  { id: 'floral', material: 'denim', name: ['Tela floral', 'Floral fabric'] },
] as const
export type Finish = (typeof FINISHES)[number]['id']
export const isFinish = (id: unknown): id is Finish => FINISHES.some((one) => one.id === id)

/** Photographed on a white table, for a row of materials. */
const SAMPLES = ['acrylic-red', 'eucalyptus', 'mdf', 'ceramic', 'leather', 'plywood', 'denim', 'glass']
/** Seen from above, large enough to fill a whole sheet. */
const SURFACES = ['eucalyptus', 'mdf', 'acrylic-red', 'leather', 'floral']
/** A leftover piece where somebody would photograph it. */
const OFFCUTS = ['eucalyptus', 'leather', 'acrylic', 'floral', 'denim', 'aluminium']
const OFFCUT_CLOSE = ['eucalyptus', 'leather', 'acrylic']

const of = (list: string[], kind: string, end = '') => (look: string) => (list.includes(look) ? photo(`${kind}-${look}${end}`) : undefined)
/** Each one takes a material or a finish, and says nothing when there is no picture of it. */
export const samplePhoto = of(SAMPLES, 'sample')
export const surfacePhoto = of(SURFACES, 'surface')
export const offcutPhoto = of(OFFCUTS, 'offcut')
export const offcutClosePhoto = of(OFFCUT_CLOSE, 'offcut', '-close')

/** Finished things, for the prepared examples. */
export const THINGS = ['hooks', 'coasters-wood', 'model-base', 'clock', 'coasters-acrylic', 'tags', 'tool-roll', 'cable-ties', 'cover', 'organizer', 'photo-stand', 'tray', 'luggage-tag'] as const
export type Thing = (typeof THINGS)[number]
export const thingPhoto = (thing: Thing) => photo(`idea-${thing}`)
