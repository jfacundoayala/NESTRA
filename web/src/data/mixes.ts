import { around, pack, type Piece, type Placed } from '../layout/pack'
import type { Making } from '../store'
import { cutByShop, fitIn, pictureFile, type Idea, type Proposal, type Purpose } from './ideas'
import { thingPhoto, type Thing } from './looks'
import { isSoft, sampleOf } from './offers'
import { ready, writeTable, type Asked, type Limits, type OnTable, type Tool } from './table'
import { answer, asksFor, notSafe, type Note } from './wish'

type Both = [string, string]
/** One block of an assembly, in millimetres from the corner of its base. `z` goes up, and `lift` is how far it is moved to see it apart. */
export interface Block { part: number; x: number; y: number; z: number; w: number; d: number; h: number; lift: number }

/** What a mix takes out of each material. `mm` is the thinnest and the thickest that work. */
interface Take extends Piece { material: string; mm: [number, number]; role: Both }
/** Something made with several materials, by Lucía Paz. Each one has a prepared picture. */
interface Mix {
  slug: string; thing: Thing; title: Both; how: Both; steps: [string[], string[]]
  purposes: Purpose[]; words: string; minutes: number; easy?: true; tool: Tool
  takes: Take[]
  /** Only for what we know how to put together with its real sizes. `mm` is the thickness of each part. */
  blocks?: (mm: number[]) => Block[]
}

/** How deep the acrylic goes into the wood. */
const SLOT = 6
const WOOD: [number, number] = [12, 40]
const CLEAR: [number, number] = [2, 6]
const HIDE: [number, number] = [1, 4]
const PEEL: Both = ['Suavizá los bordes del acrílico con lija al agua mojada y sacale el papel protector.', 'Smooth the edges of the acrylic with wet sandpaper and peel off the protective film.']
const LINING: Both = ['Cortá el cuero con trincheta y regla de metal. Pegalo sobre la madera con adhesivo de contacto y la ventana abierta.', 'Cut the leather with a craft knife and a metal ruler. Glue it onto the wood with contact adhesive and the window open.']

export const MIXES: Mix[] = [
  {
    slug: 'organizer-set', thing: 'organizer', purposes: ['desk', 'gift', 'study'], minutes: 120, tool: 'shop',
    words: 'organiza organize escritorio oficina office lapic portalapic birome lapicera tarjeta postal desk pencil pen card tidy',
    title: ['Organizador de escritorio', 'Desk organizer'], how: ['Una base de eucalipto con dos divisores de acrílico para tarjetas y un apoyo de cuero para la lapicera.', 'A eucalyptus base with two acrylic dividers for cards and a leather pad for the pen.'],
    steps: [
      ['Pedí en el taller la base con dos ranuras del grosor de tu acrílico. Que las prueben antes con un recorte.', PEEL[0], LINING[0], 'Encastrá los dos divisores en las ranuras.'],
      ['Ask the workshop for the base with two slots as wide as your acrylic is thick. Have them try a scrap first.', PEEL[1], LINING[1], 'Fit the two dividers into the slots.'],
    ],
    takes: [
      { material: 'eucalyptus', mm: WOOD, w: 300, h: 160, count: 1, role: ['Base. Dos ranuras reciben los divisores.', 'Base. Two slots hold the dividers.'] },
      { material: 'acrylic', mm: CLEAR, w: 240, h: 80, count: 2, role: ['Dos divisores.', 'Two dividers.'] },
      { material: 'leather', mm: HIDE, w: 260, h: 65, count: 1, role: ['Apoyo para la lapicera.', 'Pen pad.'] },
    ],
    blocks: ([wood, clear, hide]) => [
      { part: 0, x: 0, y: 0, z: 0, w: 300, d: 160, h: wood!, lift: 0 },
      { part: 1, x: 30, y: 20, z: wood! - SLOT, w: 240, d: clear!, h: 80, lift: 96 },
      { part: 1, x: 30, y: 65, z: wood! - SLOT, w: 240, d: clear!, h: 80, lift: 45 },
      { part: 2, x: 20, y: 85, z: wood!, w: 260, d: 65, h: hide!, lift: 35 },
    ],
  },
  {
    slug: 'photo-stand-set', thing: 'photo-stand', purposes: ['desk', 'gift', 'home'], minutes: 60, tool: 'shop',
    words: 'portarretrato portaretrato portafoto foto retrato recuerdo tarjeta frame photo picture portrait card',
    title: ['Portafotos', 'Photo stand'], how: ['Un bloque de eucalipto sostiene la foto y un respaldo de acrílico.', 'A wood block holds the photo and an acrylic back.'],
    steps: [
      ['Pedí en el taller el bloque con una ranura del grosor de tu acrílico y un poco más ancha para que entre la foto.', PEEL[0], 'Encastrá el respaldo y apoyá la foto adelante.'],
      ['Ask the workshop for the block with one slot as wide as your acrylic and a little more so that the photo goes in.', PEEL[1], 'Fit the back into the slot and put the photo in front.'],
    ],
    takes: [
      { material: 'eucalyptus', mm: WOOD, w: 180, h: 55, count: 1, role: ['Bloque con una ranura.', 'Block with one slot.'] },
      { material: 'acrylic', mm: CLEAR, w: 155, h: 105, count: 1, role: ['Respaldo de la foto.', 'Back of the photo.'] },
    ],
  },
  {
    slug: 'tray-set', thing: 'tray', purposes: ['desk', 'home', 'gift'], minutes: 45, easy: true, tool: 'hand',
    words: 'bandeja escritorio llaves monedas vaciabolsillo desk key coin',
    title: ['Bandeja de escritorio', 'Desk tray'], how: ['Una base de madera y una lámina de cuero para dejar las llaves.', 'A wood base with a leather lining for your keys.'],
    steps: [
      ['Cortá la base y lijá los bordes. Pasale laca al agua y esperá a que seque.', LINING[0], 'Pegale fieltro debajo para que no raye el escritorio.'],
      ['Cut the base and sand the edges. Put on water-based varnish and let it dry.', LINING[1], 'Stick felt underneath so that it does not scratch the desk.'],
    ],
    takes: [
      { material: 'eucalyptus', mm: WOOD, w: 240, h: 140, count: 1, role: ['Base.', 'Base.'] },
      { material: 'leather', mm: HIDE, w: 220, h: 120, count: 1, role: ['Lámina que cubre la base.', 'Lining on top of the base.'] },
    ],
    blocks: ([wood, hide]) => [
      { part: 0, x: 0, y: 0, z: 0, w: 240, d: 140, h: wood!, lift: 0 },
      { part: 1, x: 10, y: 10, z: wood!, w: 220, d: 120, h: hide!, lift: 70 },
    ],
  },
  {
    slug: 'luggage-tag-set', thing: 'luggage-tag', purposes: ['gift', 'study'], minutes: 30, easy: true, tool: 'shop',
    words: 'etiqueta equipaje valija mochila viaje tag label luggage suitcase backpack travel',
    title: ['Etiqueta de equipaje', 'Luggage tag'], how: ['Una tira de cuero sujeta la etiqueta de acrílico.', 'A leather loop holds the acrylic tag.'],
    steps: [
      ['Pedí en el taller la etiqueta de acrílico con las esquinas redondeadas y un agujero. Si agujereás en casa cerca del borde se raja.', 'Cortá la tira de cuero con trincheta y regla de metal.', 'Sacale el papel protector al acrílico, pasá la tira por el agujero y anudala.'],
      ['Ask the workshop for the acrylic tag with round corners and a hole. If you drill near the edge at home it can crack.', 'Cut the leather strip with a craft knife and a metal ruler.', 'Peel the protective film off the acrylic, pass the strip through the hole and knot it.'],
    ],
    takes: [
      { material: 'acrylic', mm: CLEAR, w: 85, h: 50, count: 1, role: ['Etiqueta.', 'Tag.'] },
      { material: 'leather', mm: HIDE, w: 160, h: 12, count: 1, role: ['Tira.', 'Strip.'] },
    ],
  },
]

/** About how many minutes of work each idea takes, and whether it asks for some practice. Our own estimate, without drying times or the workshop. */
export const EFFORT: Record<string, { minutes: number; easy: boolean }> = Object.fromEntries((
  [
    [30, true, 'model-base tags garden-labels stone-coasters plant-base show-base glass-top glass-coasters soap-base cable-wraps desk-mat viewfinder floating-herbarium corner-bookmark'],
    [45, true, 'signs phone-stand tangram key-rack photos house-number tic-tac-toe memo-board glass-frame flower-press pattern-stamp desk-calendar color-fan earring-display drawer-pulls napkin-rings'],
    [45, false, 'door-plate'],
    [60, true, 'coasters panels bookends painted-sign pennants'],
    [60, false, 'frame notebook-cover mini-loom card-pocket'],
    [90, false, 'organizer box crate planter display clock riser terrarium pouch cushion'],
    [120, false, 'relief tool-roll tote laptop-sleeve'],
  ] as const).flatMap(([minutes, easy, slugs]) => slugs.split(' ').map((slug) => [slug, { minutes, easy }])))

/** Lucía's photos of the same thing in the same material. The rest have our 3D picture. */
const PHOTOS: Record<string, Thing> = {
  'key-rack-eucalyptus': 'hooks', 'coasters-eucalyptus': 'coasters-wood', 'model-base-eucalyptus': 'model-base',
  'clock-acrylic': 'clock', 'coasters-acrylic': 'coasters-acrylic', 'tags-acrylic': 'tags',
  'tool-roll-leather': 'tool-roll', 'cable-wraps-leather': 'cable-ties', 'notebook-cover-leather': 'cover',
}

/** What comes out of one piece of the table. Without `pieces` it is used whole. */
export interface Part { from: OnTable; pieces: Piece[]; placed: Placed[]; role?: Both }
/** One thing to make with what is on the table. */
export interface Project {
  id: string; idea: Idea; parts: Part[]
  /** Its picture, and what it is: one prepared as an example, a 3D one of ours, or one of something alike. */
  picture?: { src: string; is: 'prepared' | 'render' | 'alike' }
  /** Nothing for an idea of the AI: nobody measured it. */
  minutes?: number; easy?: boolean; tool: Tool
  /** To see it taken apart. */
  blocks?: Block[]
}

const toolOf = (material: string): Tool => (cutByShop(material) ? 'shop' : isSoft(material) ? 'sew' : 'hand')
const inAddress = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** One idea for one piece. */
export function single({ idea, pieces, placed }: Proposal, from: OnTable): Project {
  const { slug, ai, title } = idea
  const photo = !ai && slug ? PHOTOS[`${slug}-${from.material}`] : undefined
  const file = pictureFile(idea, from.material)
  const picture = photo ? { src: thingPhoto(photo), is: 'prepared' as const } : file ? { src: file, is: ai ? 'alike' as const : 'render' as const } : undefined
  return { id: ai ? `ai-${inAddress(title[1])}` : `${slug}-${from.material}`, idea, parts: [{ from, pieces, placed }], picture, tool: toolOf(from.material), ...(!ai && slug && EFFORT[slug]) }
}

/** A mix, only when each of its parts really comes out of a piece on the table and is as thick as it needs. */
export function mixed({ slug, thing, title, how, steps, takes, blocks, minutes, easy, tool }: Mix, table: OnTable[]): Project | undefined {
  const parts = takes.flatMap(({ material, mm: [thin, thick], w, h, count, role }): Part[] => {
    const pieces = [{ w, h, count }]
    for (const from of table) {
      const placed = from.material === material && from.mm >= thin && from.mm <= thick && pack(pieces, true, from)
      if (placed) return [{ from, pieces, placed, role }]
    }
    return []
  })
  if (parts.length < takes.length) return
  return { id: slug, idea: { title, how, steps, versions: [] }, parts, picture: { src: thingPhoto(thing), is: 'prepared' }, minutes, easy: !!easy, tool, blocks: blocks?.(parts.map(({ from }) => from.mm)) }
}

/** One of each piece and then the next of each, so no material takes the whole list. */
const inTurns = <T,>(lists: T[][]) => Array.from({ length: Math.max(0, ...lists.map((list) => list.length)) }, (_, i) => lists.flatMap((list) => list.slice(i, i + 1))).flat()

export interface Found {
  /** What answers them, and then everything else that can be made. */
  first: Project[]; rest: Project[]
  /** Why they do not get what they asked for, and the piece it is said about. */
  note?: Note; about?: OnTable
}

/**
 * What to make with the chosen pieces. The ideas of the AI go first, then what mixes several materials and then what comes out of each one.
 * What is not safe with one of them is refused for all.
 */
export function projectsFor(table: OnTable[], { purpose, question, noCuts }: Asked, { minutes: most, easy, tool }: Limits = {}, ofAi: Project[] = []): Found {
  const pieces = table.filter(ready)
  const each = pieces.map((from) => {
    const { proposals, best, note } = answer(from.material, from, noCuts, { purpose, question })
    const all = proposals.map((one) => single(one, from))
    return { from, note, first: note ? [] : all.slice(0, best), rest: note ? all : all.slice(best) }
  })
  const refused = each.find(({ note }) => notSafe(note))
  const mixes = noCuts ? [] : MIXES.flatMap((mix) => {
    const made = mixed(mix, pieces)
    const wanted = !refused && (question ? asksFor(question, mix.words) : !purpose || mix.purposes.includes(purpose))
    return made ? [{ made, wanted }] : []
  })
  const seen = new Set<string>()
  const right = (one: Project) => {
    const within = one.idea.ai || ((!most || (one.minutes ?? 0) <= most) && (!easy || one.easy) && (!tool || one.tool === tool))
    return within && !seen.has(one.id) && !!seen.add(one.id)
  }
  const answers = refused ? [] : [...ofAi, ...mixes.filter(({ wanted }) => wanted).map(({ made }) => made), ...inTurns(each.map((one) => one.first))]
  const others = [...mixes.filter(({ wanted }) => !wanted).map(({ made }) => made), ...(refused ? inTurns(each.map((one) => one.first)) : []), ...inTurns(each.map((one) => one.rest))]
  const told = refused ?? (answers.length ? undefined : each.find(({ note }) => note))
  return { first: answers.filter(right), rest: others.filter(right), note: told?.note, about: told?.from }
}

export const countOf = ({ parts }: Project) => parts.reduce((sum, { pieces }) => sum + pieces.reduce((n, { count }) => n + count, 0), 0)
/** How much of the piece it takes, in percent. */
export const usedOf = ({ from, placed }: Part) => Math.round((placed.reduce((sum, { w, h }) => sum + w * h, 0) / (from.w * from.h)) * 100)

/** How an idea is kept in My Projects: its pieces, its picture and the address that opens it again on the same table. */
export function makingOf({ id, idea, parts, picture }: Project, table: OnTable[], language: 0 | 1, at = Date.now()): Making {
  const link = writeTable(table.filter(ready), id)
  return {
    // By the pieces it takes, so changing another one of the table does not make it a new idea.
    id: `idea-${writeTable(parts.map(({ from }) => from), id)}`, name: idea.title[language], state: 'idea', note: idea.how[language], idea: link, at,
    // One of the AI shows the material: nobody has seen it finished.
    picture: idea.ai ? sampleOf(parts[0]!.from.material) : picture?.src,
    materials: parts.flatMap(({ from: { material, w, h, mm }, pieces }) => (pieces.length ? pieces.map((piece) => ({ material, w: piece.w, h: piece.h, mm, count: piece.count })) : [{ material, w, h, mm, count: 1 }])),
  }
}

/** An idea of the AI that somebody saved. It is not on our list, so it is read from what they saved, and checked again. */
export function savedAi(making: Making | undefined, table: OnTable[]): Project | undefined {
  const from = table.find(({ material }) => material === making?.materials[0]?.material)
  if (!making || !from) return
  const pieces = making.materials.map(({ w = 0, h = 0, count = 1 }) => ({ w, h, count }))
  const whole = pieces.length === 1 && pieces[0]!.w === from.w && pieces[0]!.h === from.h
  const found = fitIn({ ai: true, title: [making.name, making.name], how: [making.note ?? '', making.note ?? ''], versions: whole ? [] : [pieces] }, from, false)
  const id = making.idea?.split('/')[1]
  return found && id ? { ...single(found, from), id } : undefined
}

/** Seen from a corner above. The numbers are how much of each direction goes across and down. */
export const seenAt = (x: number, y: number, z: number): [number, number] => [0.87 * x - 0.58 * y, 0.205 * x + 0.41 * y - 0.86 * z]
/** The frame that holds the whole drawing with its parts at their furthest, so nothing moves around it while they come apart. There is more room under it, for its shadow. */
export function frameOf(blocks: Block[], room = 14) {
  const points = blocks.flatMap(({ x, y, z, w, d, h, lift }) => [0, w].flatMap((i) => [0, d].flatMap((j) => [0, h].flatMap((k) => [0, lift].map((up) => {
    const [left, top] = seenAt(x + i, y + j, z + k)
    return { x: left, y: top - up, w: 0, h: 0 }
  })))))
  const { x, y, w, h } = around(points)
  return { x: x - room, y: y - room, w: w + 2 * room, h: h + 3 * room }
}
