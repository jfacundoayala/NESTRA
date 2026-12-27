import type { Go } from '../App'
import { Explore } from './Explore'

/** The address of one leftover piece: Explore with that piece open over it. */
export const OfferDetail = ({ id, go }: { id: string; go: Go }) => <Explore go={go} over={`offer/${id}`} />
