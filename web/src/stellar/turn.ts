import { send, Unsure, type Call, type Signer } from './client'

/**
 * Sends something that starts a purchase. Two people at the same moment can aim at the
 * same purchase number. The network then rejects the second one, and trying again gives
 * it the next. Waiting a different time each keeps a crowd from colliding again and again.
 */
export async function sendInTurn(signer: Signer, call: () => Call | Promise<Call>) {
  for (let tries = 1; ; tries++) {
    try {
      return await send(signer, await call())
    } catch (error) {
      // Without an answer it may be done, and another one would set up a second purchase.
      // Somebody who signs outside is only asked again when the network tried it and it failed, and three times at most.
      const outside = 'life' in signer
      if (tries === (outside ? 3 : 10) || error instanceof Unsure || (outside && (error as Error)?.name !== 'Failed')) throw error
      await new Promise((done) => setTimeout(done, Math.random() * 3000))
    }
  }
}
