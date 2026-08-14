import { useRef, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react'
import { emptyCardItem, emptyRow, type CardItem, type Subject, type SubjectCard } from '../types'
import { extractCriterios, extractSessions } from '../lib/pdfParser'

interface Props {
  cards: SubjectCard[]
  setCards: Dispatch<SetStateAction<SubjectCard[]>>
  subjects: Subject[]
  setSubjects: Dispatch<SetStateAction<Subject[]>>
}

export default function SubjectCards({ cards, setCards, subjects, setSubjects }: Props) {
  const criterioInputRef = useRef<HTMLInputElement>(null)
  const sesionesInputRef = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState<'criterios' | 'sesiones' | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)

  // Une nombres de la Tabla y de las tarjetas: una ficha por asignatura conocida.
  const nombres = [...new Set([...subjects.map((s) => s.nombre), ...cards.map((c) => c.nombre)])].filter(Boolean)

  // Se llama tras cada importación de PDF: la tarjeta se asocia por nombre sin
  // paso manual, y si esa asignatura no existe todavía en la Tabla se crea vacía.
  const addOrMergeCard = (nombre: string, items: CardItem[]) => {
    setCards((old) => {
      const existing = old.find((c) => c.nombre === nombre)
      if (existing) return old.map((c) => (c === existing ? { ...c, items: [...c.items, ...items] } : c))
      return [...old, { id: crypto.randomUUID(), nombre, items }]
    })
    setSubjects((old) => (old.some((s) => s.nombre === nombre) ? old : [...old, { ...emptyRow(), nombre }]))
    setSelected(nombre)
  }

  const handleImport = async (e: ChangeEvent<HTMLInputElement>, tipo: CardItem['tipo']) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImporting(tipo === 'entrega' ? 'criterios' : 'sesiones')
    setImportError(null)
    try {
      const nombre = file.name.replace(/\.pdf$/i, '')
      if (tipo === 'entrega') {
        const criterios = await extractCriterios(file)
        if (criterios.length === 0) {
          setImportError('No se detectaron criterios de evaluación (busca líneas con un %).')
          return
        }
        addOrMergeCard(
          nombre,
          criterios.map((c) => ({ ...emptyCardItem('entrega' as const), titulo: c.criterio, peso: c.peso })),
        )
      } else {
        const sesiones = await extractSessions(file)
        if (sesiones.length === 0) {
          setImportError('No se detectaron sesiones con fecha en este PDF (calendarios muy irregulares, como tablas de rotación, no se parsean).')
          return
        }
        addOrMergeCard(
          nombre,
          sesiones.map((s) => ({ ...emptyCardItem('clase' as const), titulo: s.titulo, fecha: s.fecha, hora: s.hora })),
        )
      }
    } catch {
      setImportError('No se pudo leer el PDF.')
    } finally {
      setImporting(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => criterioInputRef.current?.click()}
          disabled={importing !== null}
          className="px-3 py-1.5 bg-gray-700 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 text-sm disabled:opacity-50 transition-colors"
        >
          {importing === 'criterios' ? 'Leyendo PDF…' : '📄 Importar guía docente (PDF)'}
        </button>
        <button
          onClick={() => sesionesInputRef.current?.click()}
          disabled={importing !== null}
          className="px-3 py-1.5 bg-gray-700 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 text-sm disabled:opacity-50 transition-colors"
        >
          {importing === 'sesiones' ? 'Leyendo PDF…' : '📅 Importar calendario (PDF)'}
        </button>
        <input ref={criterioInputRef} type="file" accept="application/pdf" onChange={(e) => handleImport(e, 'entrega')} className="hidden" />
        <input ref={sesionesInputRef} type="file" accept="application/pdf" onChange={(e) => handleImport(e, 'clase')} className="hidden" />
        {importError && <span className="text-sm text-red-600 dark:text-red-400">{importError}</span>}
      </div>

      {selected ? (
        <SubjectDetail
          nombre={selected}
          onBack={() => setSelected(null)}
          subjects={subjects}
          cards={cards}
          setCards={setCards}
        />
      ) : nombres.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Sin asignaturas todavía. Añade una en la Tabla o importa una guía/calendario.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {nombres.map((nombre) => (
            <button
              key={nombre}
              onClick={() => setSelected(nombre)}
              className="aspect-square bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md hover:border-indigo-400 dark:hover:border-indigo-500 flex items-center justify-center p-3 text-center text-sm font-medium text-gray-800 dark:text-gray-100 transition-all"
            >
              {nombre}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

interface DetailProps {
  nombre: string
  onBack: () => void
  subjects: Subject[]
  cards: SubjectCard[]
  setCards: Dispatch<SetStateAction<SubjectCard[]>>
}

function SubjectDetail({ nombre, onBack, subjects, cards, setCards }: DetailProps) {
  const horario = subjects.filter((s) => s.nombre === nombre)
  const card = cards.find((c) => c.nombre === nombre)
  const entregas = card?.items.filter((it) => it.tipo === 'entrega') ?? []
  const clases = card?.items.filter((it) => it.tipo === 'clase') ?? []
  const pesoPropio = horario.reduce((sum, s) => sum + (Number(s.peso) || 0), 0)
  const pesoTarjetas = entregas.reduce((sum, it) => sum + (Number(it.peso) || 0), 0)

  const updateItem = (itemId: string, patch: Partial<CardItem>) =>
    setCards((old) =>
      old.map((c) =>
        c.nombre !== nombre ? c : { ...c, items: c.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)) },
      ),
    )

  const deleteItem = (itemId: string) =>
    setCards((old) =>
      old.map((c) => (c.nombre !== nombre ? c : { ...c, items: c.items.filter((it) => it.id !== itemId) })),
    )

  const itemRow = (item: CardItem) => (
    <tr key={item.id} className="border-t border-gray-100 dark:border-gray-700">
      <td className="py-1 pr-2">
        <input
          value={item.titulo}
          onChange={(e) => updateItem(item.id, { titulo: e.target.value })}
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded px-1 py-0.5 w-full min-w-40"
        />
      </td>
      <td className="py-1 pr-2">
        <input
          type="date"
          value={item.fecha}
          onChange={(e) => updateItem(item.id, { fecha: e.target.value })}
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded px-1 py-0.5"
        />
      </td>
      <td className="py-1 pr-2">
        <input
          value={item.hora}
          onChange={(e) => updateItem(item.id, { hora: e.target.value })}
          placeholder="HH:MM"
          className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded px-1 py-0.5 w-20"
        />
      </td>
      {item.tipo === 'entrega' && (
        <td className="py-1 pr-2">
          <input
            type="number"
            value={item.peso}
            onChange={(e) => updateItem(item.id, { peso: Number(e.target.value) || 0 })}
            className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded px-1 py-0.5 w-16"
          />
        </td>
      )}
      <td>
        <button onClick={() => deleteItem(item.id)} className="text-red-500 hover:text-red-700 px-1" title="Eliminar">
          ✕
        </button>
      </td>
    </tr>
  )

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-4 shadow-sm">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">
          ‹ Volver
        </button>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{nombre}</h2>
        <span className="text-sm text-gray-500 dark:text-gray-400 ml-auto">Peso total: {pesoPropio + pesoTarjetas}%</span>
      </div>

      <section>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Horario</h3>
        {horario.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">Sin horario en la Tabla.</p>
        ) : (
          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-0.5">
            {horario.map((s) => (
              <li key={s.id}>
                {s.dia} {s.horaInicio}–{s.horaFin} {s.profesor && `· ${s.profesor}`}
              </li>
            ))}
          </ul>
        )}
      </section>

      {(entregas.length > 0 || horario.some((s) => s.criterio)) && (
        <section>
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">📌 Criterios de evaluación</h3>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="py-1 pr-2">Criterio</th>
                <th className="py-1 pr-2">Fecha</th>
                <th className="py-1 pr-2">Hora</th>
                <th className="py-1 pr-2">Peso (%)</th>
                <th />
              </tr>
            </thead>
            <tbody>{entregas.map(itemRow)}</tbody>
          </table>
        </section>
      )}

      {clases.length > 0 && (
        <section>
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">📖 Sesiones de clase</h3>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="py-1 pr-2">Título</th>
                <th className="py-1 pr-2">Fecha</th>
                <th className="py-1 pr-2">Hora</th>
                <th />
              </tr>
            </thead>
            <tbody>{clases.map(itemRow)}</tbody>
          </table>
        </section>
      )}
    </div>
  )
}
