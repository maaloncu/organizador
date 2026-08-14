import { useState } from 'react'
import { DIAS, type Subject, type SubjectCard } from '../types'

const HOURS = Array.from({ length: 14 }, (_, i) => 8 + i) // 08:00–21:00
const DIA_SHORT = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']

function startHour(hhmm: string): number | null {
  const m = hhmm.match(/^(\d{1,2}):\d{2}$/)
  return m ? Number(m[1]) : null
}

function WeekView({ subjects }: { subjects: Subject[] }) {
  const classes = subjects.filter((s) => s.dia && s.horaInicio && s.horaFin)

  return (
    <div className="overflow-x-auto border border-gray-300 rounded-lg bg-white">
      <div className="grid min-w-[640px]" style={{ gridTemplateColumns: `4rem repeat(${DIAS.length}, 1fr)` }}>
        <div className="border-b border-r border-gray-200 bg-gray-50" />
        {DIAS.map((d) => (
          <div key={d} className="border-b border-r border-gray-200 bg-gray-50 px-2 py-2 text-center text-sm font-medium text-gray-700">
            {d}
          </div>
        ))}
        {HOURS.flatMap((h) => [
          <div key={`t-${h}`} className="border-r border-b border-gray-200 px-2 py-3 text-xs text-gray-500 text-right">
            {String(h).padStart(2, '0')}:00
          </div>,
          ...DIAS.map((d) => {
            const block = classes.find((c) => c.dia === d && startHour(c.horaInicio) === h)
            return (
              <div key={`${d}-${h}`} className="border-r border-b border-gray-200 min-h-12 p-1">
                {block && (
                  <div className="bg-blue-100 text-blue-800 text-xs rounded px-1.5 py-1 h-full">
                    <div className="font-medium truncate">{block.nombre || 'Sin nombre'}</div>
                    <div className="truncate">
                      {block.horaInicio}–{block.horaFin}
                    </div>
                  </div>
                )}
              </div>
            )
          }),
        ])}
      </div>
    </div>
  )
}

function toIsoDate(d: Date): string {
  return d.toLocaleDateString('sv-SE') // yyyy-mm-dd in local time
}

function MonthView({ subjects, cards }: { subjects: Subject[]; cards: SubjectCard[] }) {
  const [cursor, setCursor] = useState(() => new Date())
  const year = cursor.getFullYear()
  const month = cursor.getMonth()

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7 // 0=Lunes
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const monthLabel = cursor.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-3">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          className="px-2 py-1 rounded hover:bg-gray-100 text-gray-600"
        >
          ‹
        </button>
        <span className="font-medium capitalize text-gray-800">{monthLabel}</span>
        <button
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          className="px-2 py-1 rounded hover:bg-gray-100 text-gray-600"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-px bg-gray-200 text-xs">
        {DIA_SHORT.map((d) => (
          <div key={d} className="bg-gray-100 text-center py-1 font-medium text-gray-600">
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} className="bg-white min-h-20" />
          const date = new Date(year, month, day)
          const iso = toIsoDate(date)
          const dayName = DIAS[(date.getDay() + 6) % 7] // undefined on Sunday, no classes match
          const todaysClasses = subjects.filter((s) => s.dia === dayName && s.nombre)
          const todaysEntregas = subjects.filter((s) => s.fechaEntrega === iso)
          const todaysCardItems = cards.flatMap((card) =>
            card.items.filter((item) => item.fecha === iso).map((item) => ({ card, item })),
          )
          return (
            <div key={iso} className="bg-white min-h-20 p-1 space-y-0.5 overflow-hidden">
              <div className="text-gray-500">{day}</div>
              {todaysClasses.map((c) => (
                <div key={c.id} className="bg-blue-50 text-blue-700 rounded px-1 truncate">
                  {c.nombre}
                </div>
              ))}
              {todaysEntregas.map((c) => (
                <div key={`e-${c.id}`} className="bg-red-50 text-red-700 rounded px-1 truncate">
                  📌 {c.criterio || c.nombre || 'Entrega'}
                </div>
              ))}
              {todaysCardItems.map(({ card, item }) =>
                item.tipo === 'clase' ? (
                  <div key={item.id} className="bg-emerald-50 text-emerald-700 rounded px-1 truncate">
                    📖 {card.nombre}: {item.titulo}
                  </div>
                ) : (
                  <div key={item.id} className="bg-red-50 text-red-700 rounded px-1 truncate">
                    📌 {card.nombre}: {item.titulo}
                  </div>
                ),
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function Calendar({ subjects, cards }: { subjects: Subject[]; cards: SubjectCard[] }) {
  const [view, setView] = useState<'semana' | 'mes'>('semana')

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {(['semana', 'mes'] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`px-3 py-1.5 rounded text-sm font-medium ${
              view === v ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            {v === 'semana' ? 'Semana' : 'Mes'}
          </button>
        ))}
      </div>
      {view === 'semana' ? <WeekView subjects={subjects} /> : <MonthView subjects={subjects} cards={cards} />}
    </div>
  )
}
