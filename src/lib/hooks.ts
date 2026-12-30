import { useEffect, useState, useSyncExternalStore } from 'react'
import { today } from './date'
import { getSaveFailed, getState, subscribe } from './state'

export const useAppState = () => useSyncExternalStore(subscribe, getState)
export const useSaveFailed = () => useSyncExternalStore(subscribe, getSaveFailed)

/** Dzisiejsza data; odświeża się po powrocie do karty zostawionej na noc. */
export function useToday() {
  const [date, setDate] = useState(() => today())
  useEffect(() => {
    const check = () => setDate(today())
    document.addEventListener('visibilitychange', check)
    const t = setInterval(check, 60_000)
    return () => {
      document.removeEventListener('visibilitychange', check)
      clearInterval(t)
    }
  }, [])
  return date
}

const subHash = (l: () => void) => {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}
export const useHash = () => useSyncExternalStore(subHash, () => location.hash.slice(1))
