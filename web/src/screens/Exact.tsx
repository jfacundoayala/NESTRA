import { useSyncExternalStore } from 'react'
import type { Go } from '../App'
import { TxLink } from '../components/TxLink'
import { useLanguage } from '../i18n'
import { EMILY_ALONE, EMILY_DEAL } from '../purchase/demo'
import { UNIT } from '../purchase/money'
import { network } from '../stellar/network'
import '../styles/fixed-price.css'

type Receipt = {
  stage: 'ready' | 'running' | 'collect' | 'checking' | 'complete' | 'error'
  id?: number, seconds?: number, deposit?: string, settlement?: string, pickup?: string
}
// Keep one run across in-app navigation. No keys leave this tab.
let current: Receipt = { stage: 'ready' }
let collect: (() => Promise<void>) | undefined
const listeners = new Set<() => void>()
function subscribe(handler: () => void) {
  listeners.add(handler)
  return () => { listeners.delete(handler) }
}
function update(data: Partial<Receipt>) {
  current = { ...current, ...data }
  listeners.forEach(fn => fn())
}
async function proceed() {
  if (network?.network !== 'testnet') return
  try {
    if (current.stage === 'ready') {
      update({ stage: 'running' })
      const { depositExact } = await import('../stellar/exact')
      collect = await depositExact(update)
      update({ stage: 'collect' })
    } else if (current.stage === 'collect' && collect) {
      update({ stage: 'checking' })
      await collect()
      collect = undefined
      update({ stage: 'complete' })
    }
  } catch (error) {
    console.error(error)
    update({ stage: 'error' })
  }
}

export function Exact({ go }: { go: Go }) {
  const { english, t } = useLanguage()
  const say = (en: string, es: string) => english ? en : es
  const { stage, id, seconds, deposit, settlement, pickup } = useSyncExternalStore(subscribe, () => current)
  const money = (value: bigint) => (Number(value) / Number(UNIT)).toLocaleString(english ? 'en-US' : 'es-AR', { maximumFractionDigits: 7 }) + ' USDC'
  const price = money(EMILY_DEAL.cost)
  const live = network?.network === 'testnet'
  return <article className="path">
    <button className="way-back" onClick={() => go('last-spot')}>← {t('back')}</button>
    <section className="fixed-price">
      <small>Stellar Testnet {id != null && '#' + id}</small>
      <h1>{say('Pay exactly what you owe', 'Depositá solo lo que te corresponde')}</h1>
      <p>{say('Two businesses buy four boards. Three people share the fifth. Your piece completes the order and locks in the group price.',
        'Dos negocios compran cuatro tableros en total. Tres personas comparten el quinto. Tu pieza completa el pedido y asegura el precio grupal.')}</p>
      <div className="quote-buyer">
        <h2>{say('The same MDF wood piece', 'La misma pieza de madera MDF')}</h2>
        <dl>
          <div><dt>{say('Buying alone', 'Por tu cuenta')}</dt><dd>{money(EMILY_ALONE)}</dd></div>
          <div className="quote-due"><dt>{say('Together, cutting and fee included', 'En grupo, con corte y comisión')}</dt><dd>{price}</dd></div>
          <div><dt>{say('You save', 'Ahorrás')}</dt><dd>{money(EMILY_ALONE - EMILY_DEAL.cost)}</dd></div>
        </dl>
      </div>
      <p>{say('One fixed price. No change to claim. If the group misses its target, the full deposit is refundable.',
        'Un precio fijo, sin vuelto que reclamar. Si el grupo no llega al mínimo, podés recuperar todo el depósito.')}</p>
      <p>{say('Example prices and simulated participants. Only test funds move. Keep this tab open for about three minutes and confirm the simulated pickup when ready.',
        'Precios de ejemplo y participantes simulados. Solo se usan fondos de prueba. Dejá la pestaña abierta unos tres minutos y confirmá el retiro simulado cuando esté listo.')}</p>
      <div role="status">
        {!live && say('Payments require Stellar Testnet.', 'Los pagos requieren Stellar Testnet.')}
        {stage === 'running' && (settlement ? say('Preparing pickup…', 'Preparando el retiro…') :
          deposit ? say('Deposit confirmed. Closing the group… ', 'Depósito confirmado. Cerrando el grupo… ') + (seconds ? seconds + ' s' : '') :
          id != null ? say('Adding the other buyers…', 'Sumando a los demás compradores…') : say('Preparing test accounts…', 'Preparando cuentas de prueba…'))}
        {stage === 'checking' && say('Verifying all five payments…', 'Verificando los cinco pagos…')}
        {stage === 'complete' && say('All five payments verified. No change due.', 'Cinco pagos verificados. Sin vuelto pendiente.')}
        {stage === 'error' && say('Verification stopped. Check any receipts below before starting a new test in a fresh tab.',
          'La verificación se interrumpió. Revisá los comprobantes disponibles antes de iniciar otra prueba en una pestaña nueva.')}
      </div>
      {live && (stage === 'ready' || stage === 'collect') && <div className="quote-actions">
        <button className="cta" onClick={proceed}>{stage === 'ready' ? say('Deposit ', 'Depositar ') + price : say('Confirm simulated pickup', 'Confirmar retiro simulado')}</button>
      </div>}
      <div className="quote-actions">
        <TxLink hash={deposit}>{say('Deposit', 'Depósito')}</TxLink>
        <TxLink hash={settlement}>{say('Settlement', 'Cierre')}</TxLink>
        <TxLink hash={pickup}>{say('Pickup', 'Retiro')}</TxLink>
        <a href="https://github.com/jfacundoayala/nestra/blob/main/docs/exact-deposit.md">{say('Previous run and refund proof', 'Prueba anterior y devolución')}</a>
      </div>
    </section>
  </article>
}
