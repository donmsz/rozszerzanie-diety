import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { join } from 'node:path'
import { parseState } from '../src/lib/state'
import type { AppState } from '../src/types'

const MAX_BODY = 5 * 1024 * 1024
const KEEP = 60

interface Saved { rev: number; state: AppState | null }

/** Ile własnych danych jest w planie: odhaczenia, notatki, reakcje i zakupy. */
const size = (s: AppState) =>
  s.log.length + s.customItems.length + s.weeks.length +
  s.weeks.flatMap((w) => w.days).reduce((n, d) => n + (d.note ? 1 : 0) + d.meals.reduce((k, m) => k + 1 + (m.done ? 1 : 0) + (m.note ? 1 : 0), 0), 0)

/** Jeden plan w pliku JSON. Numer wersji pilnuje, żeby telefony nie nadpisały sobie zmian. */
export function createApp(dir: string) {
  const file = join(dir, 'plan.json')
  const backups = join(dir, 'kopie')
  mkdirSync(backups, { recursive: true })
  // Uszkodzony plik ma zatrzymać start, a nie zostać po cichu zastąpiony pustym.
  let saved: Saved = { rev: 0, state: null }
  if (existsSync(file)) {
    const raw = JSON.parse(readFileSync(file, 'utf8')) as { rev: number; state: unknown }
    saved = { rev: raw.rev, state: parseState(raw.state) }
  }

  /** Kopia raz dziennie i dodatkowo przed zmianą, która usuwa wiele wpisów lub odhaczeń. */
  function backup(next: AppState) {
    if (!saved.state) return
    const now = new Date().toISOString()
    const daily = join(backups, `${now.slice(0, 10)}.json`)
    const lost = size(saved.state) - size(next)
    if (!existsSync(daily)) copyFileSync(file, daily)
    else if (lost >= 3) copyFileSync(file, join(backups, `${now.replace(/[:.]/g, '-')}.json`))
    for (const old of readdirSync(backups).sort().slice(0, -KEEP)) rmSync(join(backups, old))
  }

  function write(state: AppState) {
    backup(state)
    const next = { rev: saved.rev + 1, state }
    writeFileSync(`${file}.tmp`, JSON.stringify(next), { flush: true })
    renameSync(`${file}.tmp`, file)
    saved = next
  }

  const send = (res: ServerResponse, code: number, body?: unknown) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(body === undefined ? undefined : JSON.stringify(body))
  }

  async function body(req: IncomingMessage): Promise<string | null> {
    const parts: Buffer[] = []
    let size = 0
    for await (const c of req as AsyncIterable<Buffer>) {
      size += c.length
      if (size > MAX_BODY) return null
      parts.push(c)
    }
    return Buffer.concat(parts).toString('utf8')
  }

  return createServer((req, res) => {
    void (async () => {
      const url = new URL(req.url ?? '/', 'http://x')
      if (url.pathname !== '/api/state') return send(res, 404)
      if (req.method === 'GET') return url.searchParams.get('rev') === String(saved.rev) ? send(res, 204) : send(res, 200, saved)
      if (req.method !== 'PUT') return send(res, 405)
      // Typ JSON z obcej strony wymaga zgody CORS, której nie dajemy.
      if (!req.headers['content-type']?.startsWith('application/json')) return send(res, 415)
      const text = await body(req)
      if (text === null) return send(res, 413)
      let rev: unknown, state: AppState
      try {
        const input = JSON.parse(text) as { rev: unknown; state: unknown }
        rev = input.rev
        state = parseState(input.state)
      } catch (e) {
        return send(res, 400, { error: (e as Error).message })
      }
      if (rev !== saved.rev) return send(res, 409, { rev: saved.rev })
      write(state)
      return send(res, 200, { rev: saved.rev })
    })().catch((e: unknown) => {
      console.error(e)
      if (!res.headersSent) send(res, 500)
    })
  })
}
