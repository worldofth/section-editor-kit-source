import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { listAll, main, purge, selectExpired } from './purge-form-submissions.mjs'

const SITE_ROOT = resolve(import.meta.dirname, '..')
const TOKEN = 'test-token'
const SITE = 'site-1'
const NOW = Date.parse('2026-10-15T12:00:00Z')
const DAY = 24 * 60 * 60 * 1000
const CUTOFF = NOW - 180 * DAY

type Sub = { id: string; created_at: string }
type Call = { method: string; url: string }

const old = (id: string): Sub => ({ id, created_at: new Date(CUTOFF - DAY).toISOString() })
const recent = (id: string): Sub => ({ id, created_at: new Date(CUTOFF + DAY).toISOString() })

interface MockOptions {
  verified?: Sub[][]
  spam?: Sub[][]
  listStatus?: number
  deleteStatus?: number
}

/** A fetch double that serves paged listings and records every call in order. */
function makeFetch({ verified = [], spam = [], listStatus = 200, deleteStatus = 204 }: MockOptions = {}) {
  const calls: Call[] = []
  const impl = async (input: string | URL | Request, init: RequestInit = {}) => {
    const method = init.method ?? 'GET'
    const href = String(input)
    calls.push({ method, url: href })
    const url = new URL(href)
    if (method === 'DELETE') return new Response(null, { status: deleteStatus })
    if (listStatus !== 200) return new Response('nope', { status: listStatus })
    const pages = url.searchParams.get('state') === 'spam' ? spam : verified
    const page = Number(url.searchParams.get('page'))
    return Response.json(pages[page - 1] ?? [])
  }
  return { impl, calls }
}

const deletes = (calls: Call[]) => calls.filter((c) => c.method === 'DELETE').map((c) => c.url.split('/').pop())

afterEach(() => {
  vi.restoreAllMocks()
})

describe('selectExpired', () => {
  it('keeps a submission exactly at the cutoff and drops only strictly older ones', () => {
    const atCutoff = { id: 'at', created_at: new Date(CUTOFF).toISOString() }
    const result = selectExpired([old('a'), atCutoff, recent('b')], CUTOFF)
    expect(result.map((s: Sub) => s.id)).toEqual(['a'])
  })

  it('throws naming the id when created_at is unparseable or missing', () => {
    expect(() => selectExpired([{ id: 'bad-1', created_at: 'not a date' }], CUTOFF)).toThrow(/bad-1/)
    expect(() => selectExpired([{ id: 'bad-2' }], CUTOFF)).toThrow(/bad-2/)
  })
})

describe('listAll', () => {
  it('pages through 3 non-empty pages and a fourth empty page, for each state', async () => {
    const pages = [[recent('1'), recent('2')], [recent('3')], [recent('4')]]
    const { impl, calls } = makeFetch({ verified: pages, spam: pages })

    const verified = await listAll({ fetchImpl: impl, token: TOKEN, siteId: SITE, state: 'verified' })
    expect(verified.map((s: Sub) => s.id)).toEqual(['1', '2', '3', '4'])
    expect(calls).toHaveLength(4)
    for (const c of calls) {
      const url = new URL(c.url)
      expect(url.pathname).toBe(`/api/v1/sites/${SITE}/submissions`)
      expect(url.searchParams.get('per_page')).toBe('100')
      expect(url.searchParams.has('state')).toBe(false)
    }
    expect(calls.map((c) => new URL(c.url).searchParams.get('page'))).toEqual(['1', '2', '3', '4'])

    const spamCalls = makeFetch({ verified: pages, spam: pages })
    const spam = await listAll({ fetchImpl: spamCalls.impl, token: TOKEN, siteId: SITE, state: 'spam' })
    expect(spam).toHaveLength(4)
    expect(spamCalls.calls).toHaveLength(4)
    for (const c of spamCalls.calls) expect(new URL(c.url).searchParams.get('state')).toBe('spam')
  })

  it('throws with the status and page number on a non-2xx list response, without the token', async () => {
    const { impl } = makeFetch({ listStatus: 401 })
    const err = await listAll({ fetchImpl: impl, token: TOKEN, siteId: SITE, state: 'verified' }).catch((e) => e)
    expect(err).toBeInstanceOf(Error)
    expect(err.message).toMatch(/401/)
    expect(err.message).toMatch(/page 1/)
    expect(err.message).not.toContain(TOKEN)
  })
})

describe('purge', () => {
  it('collects every id of both states before the first DELETE, then deletes only expired ones', async () => {
    const { impl, calls } = makeFetch({
      verified: [[old('v-old-1'), recent('v-new-1')], [old('v-old-2')], [recent('v-new-2')]],
      spam: [[old('s-old-1')], [recent('s-new-1')], [old('s-old-2')]],
    })
    const summary = await purge({ fetchImpl: impl, token: TOKEN, siteId: SITE, days: 180, dryRun: false, now: NOW })

    expect(summary).toEqual({ listed: { verified: 4, spam: 3 }, expired: 4, deleted: 4, dryRun: false })
    expect(deletes(calls)).toEqual(['v-old-1', 'v-old-2', 's-old-1', 's-old-2'])
    const firstDelete = calls.findIndex((c) => c.method === 'DELETE')
    const lastGet = calls.map((c) => c.method).lastIndexOf('GET')
    expect(firstDelete).toBeGreaterThan(lastGet)
    expect(calls.slice(0, firstDelete)).toHaveLength(8)
    expect(calls.filter((c) => c.method === 'DELETE').every((c) => c.url.startsWith('https://api.netlify.com/api/v1/submissions/'))).toBe(true)
  })

  it('lists spam with state=spam and deletes its expired ids too', async () => {
    const { impl, calls } = makeFetch({ verified: [[recent('v')]], spam: [[old('s-old')]] })
    await purge({ fetchImpl: impl, token: TOKEN, siteId: SITE, days: 180, dryRun: false, now: NOW })
    expect(calls.some((c) => c.method === 'GET' && c.url.includes('state=spam'))).toBe(true)
    expect(deletes(calls)).toEqual(['s-old'])
  })

  it('keeps a submission exactly at the cutoff and deletes only the older one', async () => {
    const atCutoff = { id: 'at-cutoff', created_at: new Date(CUTOFF).toISOString() }
    const justOlder = { id: 'just-older', created_at: new Date(CUTOFF - 1).toISOString() }
    const { impl, calls } = makeFetch({ verified: [[atCutoff, justOlder, recent('new')]] })
    const summary = await purge({ fetchImpl: impl, token: TOKEN, siteId: SITE, days: 180, dryRun: false, now: NOW })
    expect(summary.expired).toBe(1)
    expect(deletes(calls)).toEqual(['just-older'])
  })

  it('issues no DELETE on a dry run and reports what it would delete', async () => {
    const { impl, calls } = makeFetch({ verified: [[old('a'), recent('b')]], spam: [[old('c')]] })
    const summary = await purge({ fetchImpl: impl, token: TOKEN, siteId: SITE, days: 180, dryRun: true, now: NOW })
    expect(calls.some((c) => c.method === 'DELETE')).toBe(false)
    expect(summary).toEqual({ listed: { verified: 2, spam: 1 }, expired: 2, deleted: 0, dryRun: true })
  })

  it('throws naming the id when a DELETE does not return 204', async () => {
    const { impl } = makeFetch({ verified: [[old('stuck-id')]], deleteStatus: 500 })
    await expect(
      purge({ fetchImpl: impl, token: TOKEN, siteId: SITE, days: 180, dryRun: false, now: NOW }),
    ).rejects.toThrow(/stuck-id/)
  })

  it('throws with the status when a list response is not 2xx', async () => {
    const { impl } = makeFetch({ listStatus: 503 })
    await expect(
      purge({ fetchImpl: impl, token: TOKEN, siteId: SITE, days: 180, dryRun: false, now: NOW }),
    ).rejects.toThrow(/503/)
  })

  it('throws naming the id when created_at is unparseable, before any DELETE', async () => {
    const { impl, calls } = makeFetch({ verified: [[old('fine'), { id: 'broken', created_at: 'garbage' }]] })
    await expect(
      purge({ fetchImpl: impl, token: TOKEN, siteId: SITE, days: 180, dryRun: false, now: NOW }),
    ).rejects.toThrow(/broken/)
    expect(calls.some((c) => c.method === 'DELETE')).toBe(false)
  })
})

describe('main', () => {
  it('returns 1 with no fetch call when the token and site id are missing', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetchImpl = vi.fn()
    expect(await main({}, fetchImpl)).toBe(1)
    expect(fetchImpl).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalledTimes(1)
    expect(String(error.mock.calls[0][0])).toMatch(/^\[purge-form-submissions\] FAILED: /)
  })

  it('returns 1 with no fetch call when the site id is missing', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetchImpl = vi.fn()
    expect(await main({ NETLIFY_PURGE_TOKEN: TOKEN }, fetchImpl)).toBe(1)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('returns 1 with no fetch call when PURGE_DAYS is not a positive integer', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    for (const bad of ['abc', '0', '-5', '1.5']) {
      const fetchImpl = vi.fn()
      const env = { NETLIFY_PURGE_TOKEN: TOKEN, NETLIFY_SITE_ID: SITE, PURGE_DAYS: bad }
      expect(await main(env, fetchImpl)).toBe(1)
      expect(fetchImpl).not.toHaveBeenCalled()
    }
  })

  it('treats DRY_RUN other than "true" as a real run and "true" as a dry run', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const base = { NETLIFY_PURGE_TOKEN: TOKEN, NETLIFY_SITE_ID: SITE }
    const oldSub = { id: 'x', created_at: '2000-01-01T00:00:00Z' }

    const real = makeFetch({ verified: [[oldSub]] })
    expect(await main({ ...base, DRY_RUN: 'false' }, real.impl)).toBe(0)
    expect(deletes(real.calls)).toEqual(['x'])

    const dry = makeFetch({ verified: [[oldSub]] })
    expect(await main({ ...base, DRY_RUN: 'true' }, dry.impl)).toBe(0)
    expect(deletes(dry.calls)).toEqual([])
  })

  it('returns 1 with one FAILED line when the API fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { impl } = makeFetch({ listStatus: 500 })
    expect(await main({ NETLIFY_PURGE_TOKEN: TOKEN, NETLIFY_SITE_ID: SITE }, impl)).toBe(1)
    expect(error).toHaveBeenCalledTimes(1)
    expect(String(error.mock.calls[0][0])).toMatch(/^\[purge-form-submissions\] FAILED: .*500/)
  })

  it('never logs the token, on success or failure', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const env = { NETLIFY_PURGE_TOKEN: TOKEN, NETLIFY_SITE_ID: SITE }

    const ok = makeFetch({ verified: [[{ id: 'x', created_at: '2000-01-01T00:00:00Z' }]] })
    expect(await main(env, ok.impl)).toBe(0)
    expect(await main(env, makeFetch({ listStatus: 401 }).impl)).toBe(1)
    expect(await main(env, makeFetch({ verified: [[{ id: 'y', created_at: '2000-01-01T00:00:00Z' }]], deleteStatus: 500 }).impl)).toBe(1)

    const output = [...log.mock.calls, ...error.mock.calls].flat().map(String).join('\n')
    expect(output.length).toBeGreaterThan(0)
    expect(output).not.toContain(TOKEN)
  })

  it('exits 1 with a FAILED line as a subprocess when the env is empty, without any network call', () => {
    let status: number | null = null
    let output = ''
    try {
      execFileSync('node', ['scripts/purge-form-submissions.mjs'], {
        cwd: SITE_ROOT,
        env: { PATH: process.env.PATH },
        stdio: 'pipe',
      })
    } catch (err) {
      const e = err as { status: number; stdout: Buffer; stderr: Buffer }
      status = e.status
      output = `${e.stdout}${e.stderr}`
    }
    expect(status).toBe(1)
    expect(output).toMatch(/\[purge-form-submissions\] FAILED: /)
  })
})
