/** What a deployment says about itself in its stellar.toml. */
interface Deployment { passphrase: string; treasury: string; arbiter: string }

const quoted = (text: string) => JSON.stringify(text)

/**
 * The stellar.toml of the site (SEP-1): which network it is on, the accounts NESTRA answers for
 * and where to read about it. It is written from the record of the deployment, so it cannot name other accounts.
 */
export const stellarToml = ({ passphrase, treasury, arbiter }: Deployment, site: string): string => [
  'VERSION = "2.7.0"',
  `NETWORK_PASSPHRASE = ${quoted(passphrase)}`,
  `ACCOUNTS = [${[treasury, arbiter].map(quoted).join(', ')}]`,
  '',
  '[DOCUMENTATION]',
  'ORG_NAME = "NESTRA"',
  `ORG_URL = ${quoted(site)}`,
  'ORG_DESCRIPTION = "People buy a material together and each one pays only their part. Soroban contracts hold the USDC until pickup."',
  'ORG_GITHUB = "jfacundoayala"',
  '',
].join('\n')

/** Any site may read it, as SEP-1 asks, and it is plain text. */
export const TOML_HEADERS = { 'access-control-allow-origin': '*', 'content-type': 'text/plain; charset=utf-8' }
