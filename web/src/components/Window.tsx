import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useLanguage } from '../i18n'

/** A window over the screen. It closes with its button, with Escape and with a tap outside, and the keyboard goes back to what opened it. */
export function Window({ title, narrow, onClose, children }: { title: string; narrow?: boolean; onClose: () => void; children: ReactNode }) {
  const { t } = useLanguage()
  const id = useId()
  const box = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const window = box.current
    const from = document.activeElement
    if (window && !window.open) window.showModal()
    return () => { window?.close(); if (from instanceof HTMLElement) from.focus({ preventScroll: true }) }
  }, [])
  return (
    <dialog
      ref={box} className={`window ${narrow ? 'narrow' : ''}`} aria-labelledby={id}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onPointerDown={(event) => { if (event.target === event.currentTarget && event.button === 0) { const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect(); if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose() } }}
    >
      <div className="window-top"><h2 id={id}>{title}</h2><button aria-label={t('closeWindow')} onClick={onClose}>×</button></div>
      <div className="window-in">{children}</div>
    </dialog>
  )
}
