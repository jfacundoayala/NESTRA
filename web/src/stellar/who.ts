import { Keypair } from '@stellar/stellar-sdk'
import type { Visit } from '../store'

/** Who acts in a visit. The key of the browser pays the network fees, also when there is a NESTRA account. */

export const newKey = () => Keypair.random().secret()
export const addressOf = (secret: string) => Keypair.fromSecret(secret).publicKey()
export const payerOf = (visit: Visit) => addressOf(visit.secret)
/** Who the person is in the contract: their NESTRA account or, without one, the browser's key. */
export const buyerOf = (visit: Visit) => visit.account?.address ?? payerOf(visit)
/** The wallet that acts in the demo's purchase. The account made with a fingerprint comes first. */
export const walletOf = (visit: Visit) => (visit.account ? undefined : visit.wallet)
/** Who has the last spot of the demo. Only that purchase knows about a wallet. */
export const emilyOf = (visit: Visit) => walletOf(visit)?.address ?? buyerOf(visit)
