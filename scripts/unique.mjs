// Searches the public list of entries of Stellar Hacks: Full Orbit for subjects
// close to NESTRA: material that is cut and people who buy together.
// Nothing to install, no key, and it changes nothing.
//
//   node scripts/unique.mjs
//
// It reads names and descriptions, so an unusual wording can escape it.
//
// The list is an index that somebody else keeps of the hackathon's own page.
// When that index cannot read the page it still answers, with `submissions: null`
// and a note that says why.
//
// Exit code 0: the entries were read and the counts are printed.
// Exit code 2: nothing was compared, because the list could not be read in three
// tries or it answered without the entries. That is never a result of zero matches.

const LIST = 'https://stellarlight.xyz/api/hackathons/stellar-hacks-full-orbit'
const PAGE = 'https://stellarlight.xyz/hackathons/stellar-hacks-full-orbit'
/** Where the last search that worked is written down. */
const RECORD = 'docs/technical-overview.md, under "What is new"'

/** Material that is sold whole and cut into pieces, in the languages we could search. */
const MATERIAL = /\b(sheets?|plywood|mdf|acrylic|melamine|planks?|slabs?|off-?cuts?|cut to size|cutting plan|madera|retazos?|chapa|kayu|papan)\b/i
/** People who buy goods together. */
const TOGETHER = /group[- ]?(buy|order|purchas)|bulk (buy|order|discount|purchas)|wholesale|supplier minimum|buy together|minimum order|compra (grupal|conjunta)/i

/** The server answered, and the entries were not in its answer. `note` is what it said about it. */
class NoEntries extends Error {
  constructor(message, note) {
    super(message)
    this.note = note
  }
}

/** Somebody else's words, made safe to print: one line, no control characters and not too long. */
const plain = (text) => String(text ?? '').replace(/[^\x20-\x7E]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400)

async function read() {
  const answer = await fetch(LIST, { signal: AbortSignal.timeout(20_000) })
  if (!answer.ok) throw new Error(`HTTP ${answer.status}`)
  const body = await answer.json().catch(() => { throw new Error('the answer was not JSON') })
  const { submissions, meta } = body ?? {}
  if (!Array.isArray(submissions)) throw new NoEntries(`"submissions" is ${submissions === null ? 'null' : typeof submissions}`, plain(meta?.note))
  if (!submissions.length) throw new NoEntries('"submissions" is an empty list', plain(meta?.note))
  // The search needs the two fields it reads. Without them every count would be a false zero.
  if (!submissions.some((entry) => typeof entry?.name === 'string' && typeof entry?.description === 'string')) {
    throw new NoEntries('no entry has a name and a description, so the format of the list changed', plain(meta?.note))
  }
  // The list can bring the same entry more than once.
  return [...new Map(submissions.map((entry) => [entry.id ?? entry.url ?? entry.name, entry])).values()]
}

async function entries(left = 3) {
  try {
    return await read()
  } catch (error) {
    if (left <= 1) throw error
    await new Promise((resolve) => setTimeout(resolve, 2_000))
    return entries(left - 1)
  }
}

try {
  const all = (await entries()).filter(({ name }) => !/^nestra\b/i.test(name ?? ''))
  const matches = (words) => all.filter(({ name, description }) => words.test(`${name} ${description}`))
  const show = (title, found) => {
    console.log(`\n${title}: ${found.length}`)
    for (const { name, description } of found) console.log(`  ${name}. ${(description ?? '').replace(/\s+/g, ' ').slice(0, 150)}`)
  }
  console.log(`${all.length} other entries read from ${PAGE}`)
  show('They mention material that is sold whole and cut', matches(MATERIAL))
  show('They mention buying goods together', matches(TOGETHER))
  const both = matches(MATERIAL).filter((entry) => TOGETHER.test(`${entry.name} ${entry.description}`))
  show('They mention both, as NESTRA does', both)
} catch (error) {
  if (error instanceof NoEntries) {
    console.error(`NOTHING WAS COMPARED. The list answered without the entries of the hackathon: ${error.message}.`)
    if (error.note) console.error(`What the list says about it: "${error.note}"`)
    console.error('This is not a result of zero matches. Asking again later may work, if the list can read the page of the hackathon again.')
  } else {
    console.error(`NOTHING WAS COMPARED. The list could not be read in three tries (${plain(error.message)}). Try again in a minute.`)
  }
  console.error(`The last search that worked is written in ${RECORD}.`)
  process.exitCode = 2
}
