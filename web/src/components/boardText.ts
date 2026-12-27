import { useLanguage } from '../i18n'
import { useMaterialName } from './Basics'

/** What people call these two when they are not reading a list of prices. */
const SHORT: Record<string, [string, string]> = { eucalyptus: ['Eucalipto', 'Eucalyptus'], leather: ['Cuero', 'Leather'] }

/** The material without its thickness, which goes with the other two measures. */
export function useShortName() {
  const { pick } = useLanguage()
  const name = useMaterialName()
  return (material: string) => (SHORT[material] ? pick(SHORT[material]) : name(material).split(' · ')[0]!)
}

/** The three measures of a piece. */
export const boardText = ({ w, h, mm }: { w: number; h: number; mm: number }) => `${w || '…'} × ${h || '…'} × ${mm || '…'}\u00a0mm`
