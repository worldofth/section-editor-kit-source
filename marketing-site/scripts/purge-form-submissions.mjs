// marketing-site: Netlify form-submission purge.
//
// Deletes the site's Netlify form submissions (verified AND spam) that are older
// than the retention window, 180 days by default. This makes the privacy notice's
// promise ("Submissions are deleted from Netlify after 180 days", spec D13) true
// by automation: Netlify keeps submissions until they are deleted and has no
// retention setting of its own. Run daily by
// .github/workflows/purge-form-submissions.yml (plan decision P6).
//
// API calls (https://api.netlify.com/api/v1, `Authorization: Bearer <token>`):
//   GET    /sites/{site_id}/submissions?per_page=100&page=N              verified
//   GET    /sites/{site_id}/submissions?state=spam&per_page=100&page=N   spam
//   DELETE /submissions/{id}                                             204
// Each state is paged (page=1, 2, ...) until a page comes back empty. Every
// submission of both states is collected BEFORE the first delete, so deleting
// never shifts the pages under the listing.
//
// Environment contract (read by main(), never from a file):
//   NETLIFY_PURGE_TOKEN  required  Netlify personal access token
//   NETLIFY_SITE_ID      required  the marketing site's Netlify site id
//   PURGE_DAYS           optional  positive integer, default 180
//   DRY_RUN              optional  'true' lists what would be deleted and deletes
//                                  nothing; any other value, or unset, is a real run
//
// Exit codes: 0 = finished (or dry run finished); 1 = bad configuration (no
// network call is made) or any API failure. A submission exactly at the cutoff is
// kept; only strictly older ones are deleted.
//
// The token is only ever placed in the Authorization header. It is never logged,
// never put in an error message, and never written anywhere.
//
// Run by hand: NETLIFY_PURGE_TOKEN=... NETLIFY_SITE_ID=... DRY_RUN=true \
//   node scripts/purge-form-submissions.mjs
import { pathToFileURL } from 'node:url'

const API_BASE = 'https://api.netlify.com/api/v1'
const PER_PAGE = 100
const DEFAULT_DAYS = 180
const MS_PER_DAY = 24 * 60 * 60 * 1000
// Safety stop so a misbehaving API that never returns an empty page cannot loop forever.
const MAX_PAGES = 1000
const LOG_PREFIX = '[purge-form-submissions]'

function headers(token) {
  return { Authorization: `Bearer ${token}`, Accept: 'application/json' }
}

/**
 * Returns the submissions whose created_at is strictly before cutoffMs. A missing
 * or unparseable created_at throws, naming the id: it is never silently kept or
 * deleted.
 */
export function selectExpired(submissions, cutoffMs) {
  return submissions.filter((submission) => {
    const createdAt = submission.created_at
    const time = typeof createdAt === 'string' ? Date.parse(createdAt) : Number.NaN
    if (Number.isNaN(time)) {
      throw new Error(`submission ${submission.id} has a missing or unparseable created_at`)
    }
    return time < cutoffMs
  })
}

/**
 * Lists every submission of one state. `state` is 'verified' (the default listing,
 * no state parameter) or 'spam' (state=spam).
 */
export async function listAll({ fetchImpl, token, siteId, state }) {
  if (state !== 'verified' && state !== 'spam') {
    throw new Error(`unknown submission state: ${state}`)
  }
  const all = []
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const params = new URLSearchParams()
    if (state === 'spam') params.set('state', 'spam')
    params.set('per_page', String(PER_PAGE))
    params.set('page', String(page))
    const url = `${API_BASE}/sites/${encodeURIComponent(siteId)}/submissions?${params.toString()}`
    const response = await fetchImpl(url, { method: 'GET', headers: headers(token) })
    if (!response.ok) {
      throw new Error(`listing ${state} submissions failed at page ${page}: HTTP ${response.status}`)
    }
    const batch = await response.json()
    if (!Array.isArray(batch)) {
      throw new Error(`listing ${state} submissions returned a non-array body at page ${page}`)
    }
    if (batch.length === 0) return all
    all.push(...batch)
  }
  throw new Error(`listing ${state} submissions did not end within ${MAX_PAGES} pages`)
}

/**
 * Lists both states in full, selects the expired submissions, then (unless dryRun)
 * deletes each one. Returns { listed: { verified, spam }, expired, deleted, dryRun }.
 */
export async function purge({ fetchImpl, token, siteId, days, dryRun, now = Date.now() }) {
  const cutoffMs = now - days * MS_PER_DAY
  const verified = await listAll({ fetchImpl, token, siteId, state: 'verified' })
  const spam = await listAll({ fetchImpl, token, siteId, state: 'spam' })
  const expired = selectExpired([...verified, ...spam], cutoffMs)

  let deleted = 0
  if (!dryRun) {
    for (const submission of expired) {
      const response = await fetchImpl(`${API_BASE}/submissions/${encodeURIComponent(submission.id)}`, {
        method: 'DELETE',
        headers: headers(token),
      })
      if (response.status !== 204) {
        throw new Error(`deleting submission ${submission.id} failed: HTTP ${response.status}`)
      }
      deleted += 1
    }
  }

  return {
    listed: { verified: verified.length, spam: spam.length },
    expired: expired.length,
    deleted,
    dryRun: Boolean(dryRun),
  }
}

/** Reads the env contract, runs the purge, prints one summary line. Returns the exit code. */
export async function main(env, fetchImpl = fetch) {
  const token = env.NETLIFY_PURGE_TOKEN
  const siteId = env.NETLIFY_SITE_ID
  if (!token) return fail('NETLIFY_PURGE_TOKEN is not set')
  if (!siteId) return fail('NETLIFY_SITE_ID is not set')

  const rawDays = env.PURGE_DAYS === undefined || env.PURGE_DAYS === '' ? String(DEFAULT_DAYS) : env.PURGE_DAYS
  if (!/^[0-9]+$/.test(rawDays) || Number(rawDays) < 1) {
    return fail('PURGE_DAYS must be a positive integer')
  }
  const days = Number(rawDays)
  const dryRun = env.DRY_RUN === 'true'

  try {
    const summary = await purge({ fetchImpl, token, siteId, days, dryRun })
    console.log(
      `${LOG_PREFIX} ${summary.dryRun ? 'DRY RUN' : 'DONE'}: listed ${summary.listed.verified} verified and ` +
        `${summary.listed.spam} spam, ${summary.expired} older than ${days} days, ${summary.deleted} deleted`,
    )
    return 0
  } catch (err) {
    return fail(err instanceof Error ? err.message : 'unknown error')
  }
}

function fail(reason) {
  console.error(`${LOG_PREFIX} FAILED: ${reason}`)
  return 1
}

const isMainModule = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url
if (isMainModule) {
  process.exitCode = await main(process.env)
}
