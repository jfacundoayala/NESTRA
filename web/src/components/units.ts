import { useLanguage } from '../i18n'
import type { Size } from '../layout/pack'

/** What the measures of Cut are read and typed in. The plan is always kept in whole millimetres, so changing this changes no size. */
export type Length = 'mm' | 'cm'

export function useLength(unit: Length) {
  const { english } = useLanguage()
  const say = (mm: number) => (unit === 'mm' ? `${mm}` : (mm / 10).toLocaleString(english ? 'en-US' : 'es-AR', { useGrouping: false }))
  return { say, size: ({ w, h }: Size) => `${say(w)} × ${say(h)} ${unit}` }
}
