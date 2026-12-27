import { useState } from 'react'
import { frameOf, seenAt, type Block, type Project } from '../data/mixes'
import { useLanguage } from '../i18n'
import { boardText, useShortName } from './boardText'

/** The colours of each material where its picture is not seen: the front, the side, the edge and its mark in the list. */
const TONES: Record<string, [front: string, side: string, edge: string, mark: string]> = {
  eucalyptus: ['#c08a5f', '#94603c', '#8d5a38', '#bd8a61'],
  acrylic: ['url(#assembly-clear)', '#62021c', '#5a0a1c', '#6a1528'],
  leather: ['#693424', '#5b2f1d', '#4f2817', '#784225'],
}
const line = (points: [number, number][]) => points.map((point) => point.map((n) => n.toFixed(1)).join()).join(' ')

/** A thing taken apart, drawn with the size and the thickness of each piece on the table. */
export function Assembly({ project, blocks }: { project: Project; blocks: Block[] }) {
  const { t, pick } = useLanguage()
  const name = useShortName()
  const [apart, setApart] = useState(100)
  const [part, setPart] = useState<number>()
  const { x, y, w, h } = frameOf(blocks)
  const toggle = (one: number) => setPart(one === part ? undefined : one)
  const shown = part === undefined ? undefined : project.parts[part]
  const base = blocks[0]!
  const shadow = [[0, 0], [base.w, 0], [base.w, base.d], [0, base.d]].map(([i, j]) => seenAt(i!, j!, 0))
  return (
    <>
      <div className="assembly">
        {/* The buttons under it say the same, for who does not see it or does not use a mouse. */}
        <svg viewBox={[x, y, w, h].map((n) => n.toFixed(1)).join(' ')} role="img" aria-label={t('inspDrawing', { idea: pick(project.idea.title).toLowerCase() })}>
          <defs>
            <linearGradient id="assembly-clear"><stop stopColor="#640016" stopOpacity=".94" /><stop offset=".48" stopColor="#ad3446" stopOpacity=".8" /><stop offset=".51" stopColor="#871426" stopOpacity=".9" /><stop offset="1" stopColor="#500118" stopOpacity=".96" /></linearGradient>
            <filter id="assembly-shade" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
          </defs>
          <polygon points={line(shadow)} transform="translate(3 8)" fill="#483227" opacity=".28" filter="url(#assembly-shade)" />
          {blocks.map((block, i) => {
            const material = project.parts[block.part]!.from.material
            const [front, side, edge] = TONES[material]!
            const up = (block.lift * apart) / 100
            const at = (i: number, j: number, k: number) => seenAt(block.x + i, block.y + j, block.z + k)
            const [a, b, c, d] = [at(0, 0, block.h), at(block.w, 0, block.h), at(block.w, block.d, block.h), at(0, block.d, block.h)]
            const [bLow, cLow, dLow] = [at(block.w, 0, 0), at(block.w, block.d, 0), at(0, block.d, 0)]
            const picture = material === 'acrylic' ? undefined : `/materials/${material}-top.webp`
            return (
              <g key={i}>
                {/* Where it goes back to: its slot when it goes into the base, and a line from each end. */}
                {block.lift > 0 && block.z < base.h && <polyline points={line([seenAt(block.x, block.y, base.h), seenAt(block.x + block.w, block.y, base.h)])} stroke="#683e28" strokeWidth="2" fill="none" />}
                {block.lift > 0 && [[0, 0], [block.w, 0], ...(block.d > 10 ? [[0, block.d], [block.w, block.d]] : [])].map(([i, j]) => {
                  const [left, top] = seenAt(block.x + i!, block.y + j!, Math.min(block.z, base.h))
                  return <path key={`${i} ${j}`} d={`M${left.toFixed(1)} ${top.toFixed(1)}v${(-up).toFixed(1)}`} stroke="#735e55" strokeWidth=".6" strokeDasharray="2 2" />
                })}
                <g className="block" data-testid="block" transform={`translate(0 ${(-up).toFixed(1)})`} opacity={part === undefined || part === block.part ? 1 : 0.24} onClick={() => toggle(block.part)}>
                  <polygon points={line([b, c, cLow, bLow])} fill={side} stroke={edge} strokeWidth=".55" />
                  <polygon points={line([d, c, cLow, dLow])} fill={front} stroke={edge} strokeWidth=".55" />
                  {picture
                    ? <image href={picture} transform={`matrix(.87 .205 -.58 .41 ${a.map((n) => n.toFixed(2)).join(' ')})`} width={block.w} height={block.d} preserveAspectRatio="xMidYMid slice" />
                    : <polygon points={line([a, b, c, d])} fill="#ee6e77" stroke="#7d1325" strokeWidth=".55" />}
                </g>
              </g>
            )
          })}
        </svg>
        <div className="apart">
          <button onClick={() => setApart(0)}>{t('inspTogether')}</button>
          <input type="range" min={0} max={100} value={apart} aria-label={t('inspSeparation')} onChange={(event) => setApart(+event.target.value)} />
          <button onClick={() => setApart(100)}>{t('inspSeparate')}</button>
        </div>
      </div>
      <div className="parts">
        {project.parts.map(({ from, pieces }, i) => {
          const count = pieces.reduce((sum, one) => sum + one.count, 0)
          return <button key={from.material} aria-pressed={i === part} onClick={() => toggle(i)}><i style={{ background: TONES[from.material]![3] }} />{name(from.material)}{count > 1 && ` × ${count}`}</button>
        })}
      </div>
      <p className="part-told" aria-live="polite">{shown ? <>{pick(shown.role!)} <span className="dims">{boardText({ ...shown.pieces[0]!, mm: shown.from.mm })}</span></> : t('inspTapPart')}</p>
      <small>{t('inspSketch')}</small>
    </>
  )
}
