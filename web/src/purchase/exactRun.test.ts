import { expect, test } from 'vitest'
import type { Problem } from '../useRun'
import { inProgress, runStore, unsigned, type Run } from './exactRun'

/** What the browser does when the tab is about to close: true when it would ask first. */
const asksBeforeLeaving = (tab: EventTarget) => !tab.dispatchEvent(new Event('beforeunload', { cancelable: true }))

test('a run is in progress from the deposit until it completes or fails', () => {
  const stages: Run['stage'][] = ['ready', 'running', 'collect', 'checking', 'complete', 'error']
  expect(stages.filter(stage => inProgress({ stage }))).toEqual(['running', 'collect', 'checking'])
})

test('a run that failed starts again with nothing of it left', () => {
  const run = runStore(new EventTarget())
  let told = 0
  run.subscribe(() => { told++ })
  run.update({ stage: 'running' })
  run.update({ id: 7, deposit: 'abc', seconds: 12 })
  run.update({ stage: 'error' })
  expect(run.get()).toEqual({ stage: 'error', id: 7, deposit: 'abc', seconds: 12 })
  run.restart()
  expect(run.get()).toEqual({ stage: 'ready' })
  expect(told).toBe(4)
})

test('only a run that failed can start again', () => {
  for (const stage of ['ready', 'running', 'collect', 'checking', 'complete'] as const) {
    const run = runStore(new EventTarget())
    run.update({ stage, id: 7, expired: stage === 'ready' })
    const before = run.get()
    let told = 0
    run.subscribe(() => { told++ })
    run.restart()
    expect(run.get()).toBe(before)
    expect(told).toBe(0)
  }
})

test('the browser asks before the tab closes only while a run is in progress', () => {
  const tab = new EventTarget()
  const run = runStore(tab)
  expect(asksBeforeLeaving(tab)).toBe(false)
  for (const stage of ['running', 'collect', 'checking'] as const) {
    run.update({ stage })
    run.update({ seconds: 3 })
    expect(asksBeforeLeaving(tab), stage).toBe(true)
  }
  run.update({ stage: 'complete' })
  expect(asksBeforeLeaving(tab)).toBe(false)
})

test('a run that fails, or a price that went out of date, stops the asking', () => {
  const tab = new EventTarget()
  const run = runStore(tab)
  run.update({ stage: 'running' })
  run.update({ stage: 'error' })
  expect(asksBeforeLeaving(tab)).toBe(false)
  run.restart()
  run.update({ stage: 'running' })
  expect(asksBeforeLeaving(tab)).toBe(true)
  run.update({ stage: 'ready', expired: true })
  expect(asksBeforeLeaving(tab)).toBe(false)
})

test('the handler is added once and taken away when the run ends', () => {
  const calls: string[] = []
  const run = runStore({ addEventListener: () => { calls.push('add') }, removeEventListener: () => { calls.push('remove') } })
  run.update({ stage: 'running' })
  run.update({ id: 1 })
  run.update({ stage: 'collect' })
  run.update({ stage: 'checking' })
  expect(calls).toEqual(['add'])
  run.update({ stage: 'complete' })
  expect(calls).toEqual(['add', 'remove'])
})

test('an order that waits for the deposit of a wallet is in progress, and the browser asks before the tab closes', () => {
  expect(inProgress({ stage: 'pay' })).toBe(true)
  const tab = new EventTarget()
  const run = runStore(tab)
  run.update({ stage: 'running' })
  run.update({ stage: 'pay', payBy: 5 })
  expect(asksBeforeLeaving(tab)).toBe(true)
  // The group closed before the deposit: nothing is left to lose.
  run.update({ stage: 'error', late: true })
  expect(asksBeforeLeaving(tab)).toBe(false)
})

test('a run with a wallet starts again with the wallet that was opened and nothing else of the run', () => {
  const run = runStore(new EventTarget())
  const wallet = { address: 'GWALLET', id: 'varial' }
  run.update({ wallet, asks: 3 })
  run.update({ stage: 'running', id: 7, asks: 2 })
  run.update({ stage: 'pay', payBy: 5, doing: { what: 'doingWallet', n: 1, all: 0 } })
  run.update({ stage: 'error', late: true, problem: 'walletSilent', deposit: 'abc', seconds: 3 })
  run.restart()
  expect(run.get()).toEqual({ stage: 'ready', wallet, asks: 2 })
  // Leaving the wallet behind is the person's choice, and then nothing of it is kept.
  run.update({ wallet: undefined, asks: undefined, stage: 'error' })
  run.restart()
  expect(run.get()).toEqual({ stage: 'ready' })
})

test('the same step is asked again only when the wallet signed nothing', () => {
  const all: Record<Problem, boolean> = {
    walletCancelled: true, walletSilent: true, walletFailed: true, walletNetwork: true, walletMissing: true, walletOther: true,
    // Too little XLM is not solved by asking again, and what was not the tapped step is never asked twice.
    walletXlm: false, walletUsdc: false, refused: false,
    // A network that failed may have sent it all the same.
    failed: false, unknown: false, cancelled: false, elsewhere: false,
  }
  for (const [problem, again] of Object.entries(all)) expect(unsigned(problem as Problem), problem).toBe(again)
})

test('a run that stopped with a step to take up again asks nothing of the browser, and starting again leaves no trace of that step', () => {
  const tab = new EventTarget()
  const run = runStore(tab)
  const wallet = { address: 'GWALLET', id: 'varial' }
  run.update({ wallet, asks: 2 })
  run.update({ stage: 'running', id: 7, unsure: 'abc' })
  run.update({ stage: 'error', resume: 'pay', problem: 'failed' })
  expect(inProgress(run.get())).toBe(false)
  expect(asksBeforeLeaving(tab)).toBe(false)
  // Taken up again, it is a run in progress like any other.
  run.update({ stage: 'running', resume: undefined, problem: undefined })
  expect(asksBeforeLeaving(tab)).toBe(true)
  run.update({ stage: 'error', resume: 'collect' })
  run.restart()
  expect(run.get()).toEqual({ stage: 'ready', wallet, asks: 2 })
})
