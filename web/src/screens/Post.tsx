import type { Go } from '../App'
import { Explore } from './Explore'

/** The address to post a leftover piece: Explore with the three steps open over it. */
export const Post = ({ go }: { go: Go }) => <Explore go={go} over="post" />
