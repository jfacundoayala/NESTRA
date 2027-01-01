import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

/** Everything that arrives with a file: its imports, and theirs. `import()` is not followed, because that is what arrives later. */
function arrivesWith(file: string, found = new Set<string>()): Set<string> {
  if (found.has(file)) return found
  found.add(file)
  const code = readFileSync(new URL(file, import.meta.url), 'utf8')
  for (const [, from, alone] of code.matchAll(/^(?:(?:import|export)\s(?!type\b)[^'"]*?from\s+'([^']+)'|import\s+'([^']+)')/gm)) {
    const name = (from ?? alone)!
    if (!name.startsWith('.')) { found.add(name); continue }
    const path = new URL(name, new URL(file, import.meta.url))
    const real = ['', '.ts', '.tsx', '/index.tsx'].map((end) => path.href + end).find((one) => /\.\w+$/.test(one) && existsSync(new URL(one)))
    if (real && /\.tsx?$/.test(real)) arrivesWith(real, found)
  }
  return found
}
const visit = [...arrivesWith('./visit.ts')].map((one) => one.replace(/.*\/src\//, ''))

test('a visit without a wallet never loads the library of the wallets', () => {
  // So that this says something: these do come with a visit.
  expect(visit).toEqual(expect.arrayContaining(['stellar/asWallet.ts', 'stellar/walletErrors.ts', 'stellar/guard.ts', '@stellar/stellar-sdk']))
  expect(visit.filter((one) => /@creit\.tech|stellar-wallets-kit|stellar\/wallet\.ts$/.test(one))).toEqual([])
})

test('the library of the wallets is reached from one place, and only when somebody opens a wallet', () => {
  const code = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8')
  expect(code('./asWallet.ts')).toMatch(/^const kit = \(\) => import\('\.\/wallet'\)$/m)
  // Nobody else in the page names the library or that file, in a test or out of one.
  const src = new URL('..', import.meta.url)
  const files = (readdirSync(src, { recursive: true }) as string[]).map((one) => one.replace(/\\/g, '/')).filter((one) => /\.tsx?$/.test(one) && !/\.test\.tsx?$/.test(one))
  expect(files.length).toBeGreaterThan(100)
  const naming = (what: RegExp) => files.filter((one) => what.test(readFileSync(new URL(one, src), 'utf8')))
  expect(naming(/@creit\.tech/)).toEqual(['stellar/wallet.ts'])
  expect(naming(/from '\.\/wallet'|from '\.\.?\/stellar\/wallet'|import\('[^']*\/wallet'\)/)).toEqual(['stellar/asWallet.ts'])
})
