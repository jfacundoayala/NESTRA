import type { TextKey } from '../i18n/texts'
import { SHEET, type Size } from '../layout/pack'
import { MATERIALS } from './offers'

/**
 * The sheets to plan on. The first is the made-up one of the demo. The others are
 * sizes a shop publishes (docs/business-model.md, "Where each price comes from" and,
 * for aluminium and PVC, "Buying only a part costs more per square metre").
 * The two 18 mm boards are sold in the same size by the same shop, so they are one format.
 * Acrylic and PVC measure the same too, but each one is what another shop publishes.
 */
export const FORMATS: { id: string; name: TextKey; size: Size; shop?: string; /** The materials it is sold in, each with its thickness in millimetres. The one of the demo has none: it is an example for all of them. */ sold?: Record<string, number> }[] = [
  { id: 'demo', name: 'sheetDemo', size: SHEET },
  { id: 'mdf-5', name: 'savingsMdf5', size: { w: 1830, h: 2600 }, shop: 'Sodimac', sold: { mdf: 5.5 } },
  { id: 'board-18', name: 'sheetBoard18', size: { w: 1830, h: 2750 }, shop: 'Sodimac', sold: { mdf: 18, melamine: 18 } },
  { id: 'acrylic', name: 'savingsAcrylic', size: { w: 1220, h: 2440 }, shop: 'Mayorista de Acrílicos', sold: { acrylic: 3 } },
  { id: 'aluminium', name: 'sheetAluminium', size: { w: 1000, h: 2000 }, shop: 'Alumina Argentina', sold: { aluminium: 1 } },
  { id: 'pvc', name: 'sheetPvc', size: { w: 1220, h: 2440 }, shop: 'Polgraf', sold: { pvc: 3 } },
]

/** Any other supplier's sheet, typed by the person. */
export const OTHER = 'other'
/** The shortest and the longest side a sheet may have, in millimetres. */
export const SIDE = { min: 100, max: 5000 }

/** The longest side is at most this many times the shortest. Past that the plan is a line nobody can read. */
export const LONGEST = 6

/** The text that says what is wrong with a sheet, or nothing when it can be planned on. */
export const sheetWrong = ({ w, h }: Size): Extract<TextKey, 'sheetBad' | 'sheetLong'> | undefined =>
  ![w, h].every((n) => Number.isInteger(n) && n >= SIDE.min && n <= SIDE.max) ? 'sheetBad' : Math.max(w, h) > LONGEST * Math.min(w, h) ? 'sheetLong' : undefined
export const sheetRight = (sheet: Size) => !sheetWrong(sheet)
export const sameSheet = (a: Size, b: Size) => a.w === b.w && a.h === b.h

/** The thickness of a material in our list, which is the one of the example sheet and of the open sheets of Explore. */
export const usualOf = (material: string): number | undefined => MATERIALS.find(({ id }) => id === material)?.mm
/** Every thickness we know a material is sold in: the one of our list and the ones of the published sheets. The page offers no other. */
export const thicknessesOf = (material: string): number[] => {
  const usual = usualOf(material)
  return usual === undefined ? [] : [...new Set([usual, ...FORMATS.flatMap(({ sold }) => sold?.[material] ?? [])])].sort((a, b) => a - b)
}
/** The sheets a material of that thickness comes in. */
export const formatsOf = (material: string, mm?: number) => FORMATS.filter(({ sold }) => (sold ? sold[material] === mm : mm === usualOf(material)))
/** The thickness of a sheet of this size. Any size nobody publishes for that material is taken as the usual one. */
export const thicknessOf = (material: string, sheet: Size = SHEET) => FORMATS.find(({ size, sold }) => sold?.[material] !== undefined && sameSheet(size, sheet))?.sold?.[material] ?? usualOf(material)
/** Which of those sheets it is, or another one. */
export const formatOf = (sheet: Size, material: string, mm = thicknessOf(material, sheet)) => formatsOf(material, mm).find(({ size }) => sameSheet(size, sheet))?.id ?? OTHER
