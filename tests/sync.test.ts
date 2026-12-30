import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../server/app'
import { initialState } from '../src/data/plan'
import { merge, same } from '../src/lib/merge'
import { parseState } from '../src/lib/state'
import { createSync } from '../src/lib/sync'
import type { AppState } from '../src/types'

const change = (f: (s: AppState) => void, from = initialState()) => {
  const s = structuredClone(from)
  f(s)
  return s
}
const meal = (s: AppState, id: string) => s.weeks.flatMap((w) => w.days).flatMap((d) => d.meals).find((m) => m.id === id)
const own = (id: string) => ({ id, slot: 'sniadanie' as const, title: id, note: '', done: false })

describe('łączenie planów', () => {
  it('odhaczenie z jednego telefonu i notatkę z drugiego zachowuje w tym samym posiłku', () => {
    const r = merge(initialState(), change((s) => void (meal(s, 'w1d0-mm')!.done = true)), change((s) => void (meal(s, 'w1d0-mm')!.note = 'ok')))
    expect(meal(r, 'w1d0-mm')).toMatchObject({ done: true, note: 'ok' })
  })
  it('dodane posiłki sumuje w kolejności pór dnia, a usunięte zostają usunięte', () => {
    const r = merge(
      initialState(),
      change((s) => void s.weeks[1]!.days[0]!.meals.splice(1, 0, own('m'))),
      change((s) => { s.weeks[1]!.days[0]!.meals.splice(1, 0, own('t')); s.weeks[1]!.days[1]!.meals = s.weeks[1]!.days[1]!.meals.filter((m) => m.id !== 'w1d1-mm') }),
    )
    expect(r.weeks[1]!.days[0]!.meals.slice(0, 3).map((m) => m.id)).toEqual(['w1d0-mm', 't', 'm'])
    expect(meal(r, 'w1d1-mm')).toBeUndefined()
    expect(same(parseState(r), r)).toBe(true)
  })
  it('zakupy i ustawienia łączy polami', () => {
    const r = merge(initialState(), change((s) => { s.shopping.a = 'bought' }), change((s) => { s.shopping.b = 'bought'; s.settings.mode = 'blw' }))
    expect(r.shopping).toEqual({ a: 'bought', b: 'bought' })
    expect(r.settings.mode).toBe('blw')
  })
})

describe('serwer i telefony', () => {
  let dir: string, url: string, server: ReturnType<typeof createApp>
  beforeEach(async () => {
    dir = mkdtempSync(join(tmpdir(), 'dieta-'))
    server = createApp(dir)
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })
  afterEach(async () => {
    server.closeAllConnections()
    await new Promise<void>((r) => server.close(() => r()))
    rmSync(dir, { recursive: true })
  })
  function phone(state = initialState()) {
    const map = new Map<string, string>()
    const p = { state, status: '', online: true, sync: async () => {} }
    p.sync = createSync(
      {
        http: (u, i) => (p.online ? fetch(url + String(u), i) : Promise.reject(new TypeError('offline'))),
        get: () => p.state, set: (s) => { p.state = s },
        store: { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) },
      },
      (s) => { p.status = s },
    )
    return p
  }

  it('dane sprzed synchronizacji z dwóch telefonów trafiają do wspólnego planu', async () => {
    const a = phone(change((s) => { meal(s, 'w1d0-mm')!.done = true }))
    const b = phone(change((s) => { s.readiness.glowa = true }))
    const fresh = phone()
    for (const p of [fresh, a, b, a, fresh]) await p.sync()
    for (const p of [a, b, fresh]) {
      expect(meal(p.state, 'w1d0-mm')!.done).toBe(true)
      expect(p.state.readiness.glowa).toBe(true)
      expect(p.status).toBe('saved')
    }
  })
  it('zmiany bez sieci dochodzą po jej powrocie', async () => {
    const [a, b] = [phone(), phone()]
    b.online = false
    b.state = change((s) => { meal(s, 'w1d0-mm')!.note = 'b' }, b.state)
    await b.sync()
    expect(b.status).toBe('offline')
    a.state = change((s) => { meal(s, 'w1d0-mm')!.done = true }, a.state)
    await a.sync()
    b.online = true
    await b.sync()
    await a.sync()
    expect(meal(a.state, 'w1d0-mm')).toMatchObject({ note: 'b', done: true })
  })
  it('równoczesne zapisy niczego nie gubią', async () => {
    const phones = Array.from({ length: 4 }, (_, i) => phone(change((s) => { s.shopping[`p${i}`] = 'bought' })))
    await Promise.all(phones.map((p) => p.sync()))
    await Promise.all(phones.map((p) => p.sync()))
    for (const p of phones) expect(Object.keys(p.state.shopping).sort()).toEqual(['p0', 'p1', 'p2', 'p3'])
  })
  it('przywrócenie planu startowego zostawia kopię', async () => {
    const a = phone(change((s) => s.weeks[1]!.days.forEach((d) => d.meals.forEach((m) => { m.done = true }))))
    await a.sync()
    a.state = initialState()
    await a.sync()
    expect(readdirSync(join(dir, 'kopie'))).toHaveLength(1)
  })
})
