import { useSyncExternalStore } from 'react'
import { initialState } from '../data/plan'
import type { AppState } from '../types'
import { merge, same } from './merge'
import { getState, parseState, setState, subscribe } from './state'

const META = 'rozszerzanie-diety-sync'
const PERIOD = 15_000
/** Notatki zapisują się co literę, więc wysyłka czeka na przerwę w pisaniu. */
const DELAY = 700

export type SyncStatus = 'connecting' | 'saved' | 'offline' | 'login' | 'error'
/** Ostatnia wersja wspólna z serwerem. */
interface Meta { rev: number; base: AppState }
export interface Deps {
  http: typeof fetch
  get(): AppState
  set(s: AppState): void
  store: Pick<Storage, 'getItem' | 'setItem'>
}

class LoginNeeded extends Error {}

export function createSync({ http, get, set, store }: Deps, onStatus: (s: SyncStatus) => void = () => {}) {
  let running = false
  let again = false

  // Bez wspólnej wersji punktem odniesienia jest plan startowy, więc zmiany sprzed synchronizacji nie giną.
  const readMeta = (): Meta => {
    try {
      const m = JSON.parse(store.getItem(META) ?? '') as { rev: number; base: unknown }
      return { rev: m.rev, base: parseState(m.base) }
    } catch {
      return { rev: -1, base: initialState() }
    }
  }
  const saveMeta = (m: Meta) => store.setItem(META, JSON.stringify(m))

  async function call(path: string, init?: RequestInit): Promise<Response> {
    const res = await http(path, { ...init, redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(15_000) })
    // Cloudflare Access odsyła do logowania, gdy sesja wygasła.
    if (res.type === 'opaqueredirect' || res.status === 401 || res.status === 403) throw new LoginNeeded()
    if (res.status >= 502) throw new TypeError('Serwer niedostępny')
    if (!res.ok && res.status !== 409) throw new Error(`Serwer: ${res.status}`)
    return res
  }

  /** Zwraca false, gdy inne urządzenie zapisało w międzyczasie i trzeba powtórzyć. */
  async function round(): Promise<boolean> {
    const res = await call(`/api/state?rev=${readMeta().rev}`)
    if (res.status !== 204) {
      const body = (await res.json()) as { rev: number; state: unknown }
      const theirs = body.state === null ? initialState() : parseState(body.state)
      // Dalej nie ma await, więc kliknięcie nie wejdzie między odczyt a zapis.
      const mine = get()
      const next = merge(readMeta().base, mine, theirs)
      saveMeta({ rev: body.rev, base: theirs })
      if (!same(next, mine)) set(next)
    }
    const meta = readMeta()
    const mine = get()
    if (same(mine, meta.base)) return true
    const put = await call('/api/state', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rev: meta.rev, state: mine }),
    })
    if (put.status === 409) return false
    saveMeta({ rev: ((await put.json()) as { rev: number }).rev, base: mine })
    return true
  }

  return async function sync(): Promise<void> {
    if (running) { again = true; return }
    running = true
    try {
      for (let i = 0; i < 6; i++) {
        again = false
        if ((await round()) && !again) break
      }
      onStatus('saved')
    } catch (e) {
      onStatus(e instanceof LoginNeeded ? 'login' : e instanceof TypeError || e instanceof DOMException ? 'offline' : 'error')
    } finally {
      running = false
    }
  }
}

let status: SyncStatus = 'connecting'
const watchers = new Set<() => void>()

export function startSync() {
  const sync = createSync({ http: (...a) => fetch(...a), get: getState, set: setState, store: localStorage }, (s) => {
    if (s === status) return
    status = s
    watchers.forEach((w) => w())
  })
  let timer: ReturnType<typeof setTimeout> | undefined
  subscribe(() => {
    clearTimeout(timer)
    timer = setTimeout(() => void sync(), DELAY)
  })
  const tick = () => { if (document.visibilityState === 'visible') void sync() }
  setInterval(tick, PERIOD)
  // Także przy chowaniu karty, żeby ostatnia zmiana nie czekała na powrót.
  document.addEventListener('visibilitychange', () => void sync())
  window.addEventListener('online', tick)
  tick()
}

const watch = (w: () => void) => {
  watchers.add(w)
  return () => void watchers.delete(w)
}
export const useSync = () => useSyncExternalStore(watch, () => status)
