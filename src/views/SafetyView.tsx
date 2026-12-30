import { useAppState } from '../lib/hooks'
import { SAFETY } from '../data/safety'

export function SafetyView() {
  const { feeding } = useAppState().settings
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Karta bezpieczeństwa</h1>
      <p className="max-w-prose text-mute">Krótka ściąga do kuchni. Nie zastępuje porady lekarza ani kursu pierwszej pomocy.</p>
      {feeding !== 'breast' && (
        <p className="max-w-prose rounded-lg bg-new-bg p-3 text-new">Wskazówki o mleku, żelazie i witaminie D dotyczą karmienia piersią. Mleko modyfikowane zawiera już żelazo i witaminę D, więc dawki ustal z pediatrą.</p>
      )}
      <div className="gap-4 lg:columns-2">
        {SAFETY.map((s) => (
          <section key={s.title} className={`mb-4 break-inside-avoid rounded-[10px] border p-4 ${s.tone ? 'border-bad bg-bad-bg' : 'border-line bg-card'}`}>
            <h2 className={`text-lg font-semibold ${s.tone ? 'text-bad' : ''}`}>{s.title}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {s.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
