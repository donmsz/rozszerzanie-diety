/** Daty kalendarzowe jako 'RRRR-MM-DD'; arytmetyka w UTC, żeby zmiana czasu nie przesuwała dni. */
const DAY = 86_400_000
const toMs = (s: string) => Date.parse(`${s}T00:00:00Z`)
const toStr = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export function isDate(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toMs(s)) && toStr(toMs(s)) === s
}

export function today(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`
}

export const addDays = (s: string, n: number) => toStr(toMs(s) + n * DAY)
export const diffDays = (from: string, to: string) => Math.round((toMs(to) - toMs(from)) / DAY)

export function addMonths(s: string, n: number): string {
  const [y, m, d] = s.split('-').map(Number) as [number, number, number]
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate()
  return toStr(Date.UTC(y, m - 1 + n, Math.min(d, last)))
}

export function age(birth: string, on: string) {
  const totalDays = diffDays(birth, on)
  let months = 0
  while (totalDays >= 0 && addMonths(birth, months + 1) <= on) months++
  return { totalDays, weeks: Math.floor(totalDays / 7), months, days: diffDays(addMonths(birth, months), on) }
}

/** Okno PTGHiŻDz: po ukończeniu 17. tygodnia, przed ukończeniem 26. tygodnia. */
export function startWindow(birth: string) {
  return { from: addDays(birth, 17 * 7), to: addDays(birth, 26 * 7), sixMonths: addMonths(birth, 6) }
}

/** Domyślny start: ostatni poniedziałek mieszczący się w oknie. */
export function defaultStart(birth: string): string {
  const { to } = startWindow(birth)
  const weekday = (new Date(toMs(to)).getUTCDay() + 6) % 7
  return addDays(to, -weekday)
}

const f = (o: Intl.DateTimeFormatOptions) => {
  const x = new Intl.DateTimeFormat('pl-PL', { timeZone: 'UTC', ...o })
  return (s: string) => x.format(toMs(s))
}
export const fmtLong = f({ day: 'numeric', month: 'long', year: 'numeric' })
export const fmtShort = f({ day: 'numeric', month: 'short' })
export const fmtWeekday = f({ weekday: 'long' })
export const fmtWeekdayShort = f({ weekday: 'short' })

export function plural(n: number, one: string, few: string, many: string): string {
  const t = n % 10
  const h = n % 100
  const form = n === 1 ? one : t >= 2 && t <= 4 && (h < 12 || h > 14) ? few : many
  return `${n} ${form}`
}
