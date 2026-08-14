import { collectUpcoming, countdownLabel, daysUntil, moodMessage, urgencyClasses } from '../lib/upcoming'
import type { Subject, SubjectCard } from '../types'

function StatTile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm">
      <div className="text-2xl font-semibold text-gray-800 dark:text-gray-100">{value}</div>
      <div className="text-sm text-gray-500 dark:text-gray-400">{label}</div>
      {sub && <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 truncate">{sub}</div>}
    </div>
  )
}

export default function Dashboard({ subjects, cards }: { subjects: Subject[]; cards: SubjectCard[] }) {
  const upcoming = collectUpcoming(subjects, cards).filter((it) => daysUntil(it.fecha) >= 0)
  const asignaturas = new Set(subjects.map((s) => s.nombre).filter(Boolean)).size
  const proxima = upcoming[0]
  const estaSemana = upcoming.filter((it) => it.tipo === 'entrega' && daysUntil(it.fecha) <= 7).length
  const mood = moodMessage(proxima ? daysUntil(proxima.fecha) : null, estaSemana)

  return (
    <div className="space-y-4">
      <p className="text-gray-600 dark:text-gray-300">{mood}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatTile label="Asignaturas" value={String(asignaturas)} />
        <StatTile
          label="Próxima entrega/clase"
          value={proxima ? countdownLabel(daysUntil(proxima.fecha)) : '—'}
          sub={proxima ? `${proxima.nombre}: ${proxima.titulo}` : 'Nada a la vista'}
        />
        <StatTile label="Entregas en 7 días" value={String(estaSemana)} />
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm">
        <h2 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-3">Próximas entregas y clases</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Nada por ahora. Añade fechas de entrega o importa una guía/calendario en PDF.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-700">
            {upcoming.slice(0, 8).map((it, i) => (
              <li key={i} className="flex items-center gap-3 py-2 px-2 -mx-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900/40 transition-colors">
                <span className="text-lg">{it.tipo === 'entrega' ? '📌' : '📖'}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                    {it.nombre}: {it.titulo}
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">
                    {it.fecha}
                    {it.hora && ` · ${it.hora}`}
                  </div>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap ${urgencyClasses(daysUntil(it.fecha))}`}>
                  {countdownLabel(daysUntil(it.fecha))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
