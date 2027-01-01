import { expect, test } from 'vitest'
import { inProgress, runStore, type Run } from './exactRun'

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
