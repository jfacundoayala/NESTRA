import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const src = new URL('..', import.meta.url)
/** Each file is read once, however many others lead to it. */
const texts = new Map<string, string>()
function read(file: string | URL): string {
  const { href } = new URL(file, src)
  if (!texts.has(href)) texts.set(href, readFileSync(new URL(href), 'utf8'))
  return texts.get(href)!
}
/** Every file of the page that is not a test. */
const FILES = (readdirSync(src, { recursive: true }) as string[]).map((one) => one.replace(/\\/g, '/')).filter((one) => /\.tsx?$/.test(one) && !/\.test\.tsx?$/.test(one))

/** What a file brings at once, with either kind of quotes: `from '…'` of an import or an export that is not only types, and a bare `import '…'`. */
const AT_ONCE = /^(?:(?:import|export)\s(?!type\b)[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"])/gm
/** The file of the page that a name leads to, with or without its ending. */
const files = new Map<string, string | undefined>()
function fileOf(name: string, from: URL): URL | undefined {
  const path = new URL(name, from)
  if (!files.has(path.href)) files.set(path.href, ['', '.ts', '.tsx', '/index.tsx'].map((end) => path.href + end).find((one) => /\.tsx?$/.test(one) && existsSync(new URL(one))))
  const real = files.get(path.href)
  return real ? new URL(real) : undefined
}
const short = (file: URL) => file.href.replace(/.*\/src\//, '')

/** Everything that arrives with a file: its imports, and theirs. `import()` is not followed, because that is what arrives later. */
function arrivesWith(file: URL, found = new Set<string>()): Set<string> {
  if (found.has(short(file))) return found
  found.add(short(file))
  for (const [, from, alone] of read(file).matchAll(AT_ONCE)) {
    const name = (from ?? alone)!
    if (!name.startsWith('.')) { found.add(name); continue }
    const real = fileOf(name, file)
    if (real) arrivesWith(real, found)
  }
  return found
}
const LIBRARY = /@creit\.tech|stellar-wallets-kit|^stellar\/wallet\.ts$/

test('a visit without a wallet never loads the library of the wallets', () => {
  const visit = [...arrivesWith(new URL('stellar/visit.ts', src))]
  // So that this says something: these do come with a visit.
  expect(visit).toEqual(expect.arrayContaining(['stellar/asWallet.ts', 'stellar/walletErrors.ts', 'stellar/guard.ts', '@stellar/stellar-sdk']))
  expect(visit.filter((one) => LIBRARY.test(one))).toEqual([])
})

test('no file of the page brings the library of the wallets at once, whichever screen loads it and however the import is written', () => {
  expect(FILES.length).toBeGreaterThan(100)
  // Each file is a place to start from, so a screen that arrives late is looked at as well.
  const bringing = FILES.filter((one) => one !== 'stellar/wallet.ts' && [...arrivesWith(new URL(one, src))].some((name) => name !== one && LIBRARY.test(name)))
  expect(bringing).toEqual([])
  // The walk does see both kinds of quotes, a name with its ending and an import with nothing taken from it.
  const seen = (code: string) => [...code.matchAll(AT_ONCE)].map(([, from, alone]) => from ?? alone)
  expect(seen(`import { connect } from "./wallet"\nimport '../stellar/wallet.ts'\nimport "./wallet"\nexport * from "./wallet"\nimport type { Wallet } from './wallet'\nimport {\n  a,\n} from './b'`)).toEqual(['./wallet', '../stellar/wallet.ts', './wallet', './wallet', './b'])
  expect(short(fileOf('../stellar/wallet.ts', new URL('components/EnterWallet.tsx', src))!)).toBe('stellar/wallet.ts')
  expect(short(fileOf('./wallet', new URL('stellar/visit.ts', src))!)).toBe('stellar/wallet.ts')
})

test('the library of the wallets is reached from one place, and only when somebody opens a wallet', () => {
  // Nobody else in the page names the library.
  const naming = (what: RegExp) => FILES.filter((one) => what.test(read(one)))
  expect(naming(/@creit\.tech/)).toEqual(['stellar/wallet.ts'])
  // Nor that file, in any way of writing its name: at once, with `import()` or with its ending.
  const names = (one: string) => [...read(one).matchAll(/['"`](\.[^'"`\n]*)['"`]/g)].some(([, name]) => /\/wallet(\.ts)?$/.test(name!) && short(fileOf(name!, new URL(one, src)) ?? new URL(one, src)) === 'stellar/wallet.ts')
  expect(FILES.filter(names)).toEqual(['stellar/asWallet.ts'])

  const code = read('stellar/asWallet.ts')
  // One `import()` in that file, and it is not run when the file arrives.
  expect(code.match(/\bimport\(/g)).toHaveLength(1)
  expect(code).toMatch(/^const kit = \(\) => import\('\.\/wallet'\)$/m)
  // It is only called inside the three things that a tap starts: bringing it ahead, opening a wallet and signing with it.
  const calls = code.split('\n').filter((line) => /\bkit\(\)/.test(line))
  expect(calls.map((line) => line.trim())).toEqual([
    'await kit()',
    'return { address: await (await kit()).connect(id, net.passphrase), id }',
    'const signed = TransactionBuilder.fromXDR(await (await kit()).signXdr(wallet, transaction.toXDR(), net.passphrase, LIFE), net.passphrase)',
  ])
  for (const line of calls) expect(line, line).toMatch(/^\s+\S/)
  expect(code).toMatch(/^export async function warmWallet\(\): Promise<void> \{\n {2}await kit\(\)\n\}$/m)
  // No other name for it either.
  expect(code.match(/\bkit\b(?!\(\))/g)).toHaveLength(1)
})
