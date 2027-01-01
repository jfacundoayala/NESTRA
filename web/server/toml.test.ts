import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { stellarToml, TOML_HEADERS } from './toml'

const testnet = JSON.parse(readFileSync(new URL('../../deployments/testnet.json', import.meta.url), 'utf8'))

test('the stellar.toml names the network and the two accounts of the deployment, and nothing secret', () => {
  const toml = stellarToml(testnet, 'https://nestramarket.vercel.app')
  expect(toml).toContain('NETWORK_PASSPHRASE = "Test SDF Network ; September 2015"')
  expect(toml).toContain(`ACCOUNTS = ["${testnet.treasury}", "${testnet.arbiter}"]`)
  expect(toml).toContain('ORG_URL = "https://nestramarket.vercel.app"')
  // Public addresses start with G. A secret key starts with S and has 56 characters.
  expect(toml).not.toMatch(/\bS[A-Z2-7]{55}\b/)
})

test('every line outside a table header is a key with a value', () => {
  for (const line of stellarToml(testnet, 'https://example.test').split('\n').filter(Boolean)) {
    expect(line).toMatch(/^(\[[A-Z]+\]|[A-Z_]+ = ("[^"]*"|\[.*\]))$/)
  }
})

test('any site may read it', () => {
  expect(TOML_HEADERS['access-control-allow-origin']).toBe('*')
})
