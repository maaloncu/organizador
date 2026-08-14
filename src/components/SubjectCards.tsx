import { useRef, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react'
import { emptyCardItem, type CardItem, type Subject, type SubjectCard } from '../types'
import { extractCriterios, extractSessions } from '../lib/pdfParser'

interface Props {
  cards: SubjectCard[]
  setCards: Dispatch<SetStateAction<SubjectCard[]>>
  subjects: Subject[]
}

export default function SubjectCards({ cards, setCards, subjects }: Props) {
  const nombresAsignaturas = [...new Set(subjects.map((s) => s.nombre).filter(Boolean))]

  const criterioInputRef = useRef<HTMLInputElement>(null)
  const sesionesInputRef = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState<'criterios' | 'sesiones' | null>(null)
  const [importError, setImportError] = useState<string | null>(null)

  const updateCard = (id: string, patch: Partial<SubjectCard>) =>
    setCards((old) => old.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const updateItem = (cardId: string, itemId: string, patch: Partial<CardItem>) =>
    setCards((old) =>
      old.map((c) =>
        c.id !== cardId
          ? c
          : { ...c, items: c.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)) },
      ),
    )

  const deleteItem = (cardId: string, itemId: string) =>
    setCards((old) =>
      old.map((c) => (c.id !== cardId ? c : { ...c, items: c.items.filter((it) => it.id !== itemId) })),
    )

  const addItem = (cardId: string, tipo: CardItem['tipo']) =>
    setCards((old) =>
      old.map((c) => (c.id !== cardId ? c : { ...c, items: [...c.items, emptyCardItem(tipo)] })),
    )

  const deleteCard = (id: string) => setCards((old) => old.filter((c) => c.id !== id))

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
        const items = criterios.map((c) => ({ ...emptyCardItem('entrega' as const), titulo: c.criterio, peso: c.peso }))
        setCards((old) => [...old, { id: crypto.randomUUID(), nombre, items }])
      } else {
        const sesiones = await extractSessions(file)
        if (sesiones.length === 0) {
          setImportError('No se detectaron sesiones con fecha en este PDF (calendarios muy irregulares, como tablas de rotación, no se parsean).')
          return
        }
        const items = sesiones.map((s) => ({
          ...emptyCardItem('clase' as const),
          titulo: s.titulo,
          fecha: s.fecha,
          hora: s.hora,
        }))
        setCards((old) => [...old, { id: crypto.randomUUID(), nombre, items }])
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
          className="px-3 py-1.5 bg-gray-700 text-white rounded hover:bg-gray-800 text-sm disabled:opacity-50"
        >
          {importing === 'criterios' ? 'Leyendo PDF…' : '📄 Importar guía docente (PDF)'}
        </button>
        <button
          onClick={() => sesionesInputRef.current?.click()}
          disabled={importing !== null}
          className="px-3 py-1.5 bg-gray-700 text-white rounded hover:bg-gray-800 text-sm disabled:opacity-50"
        >
          {importing === 'sesiones' ? 'Leyendo PDF…' : '📅 Importar calendario (PDF)'}
        </button>
        <input ref={criterioInputRef} type="file" accept="application/pdf" onChange={(e) => handleImport(e, 'entrega')} className="hidden" />
        <input ref={sesionesInputRef} type="file" accept="application/pdf" onChange={(e) => handleImport(e, 'clase')} className="hidden" />
        {importError && <span className="text-sm text-red-600">{importError}</span>}
      </div>

      {cards.length === 0 && (
        <p className="text-sm text-gray-500">
          Sin tarjetas todavía. Importa una guía docente o un calendario para crear una.
        </p>
      )}

      {cards.map((card) => (
        <div key={card.id} className="bg-white border border-gray-300 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <input
              value={card.nombre}
              onChange={(e) => updateCard(card.id, { nombre: e.target.value })}
              placeholder="Nombre de la asignatura"
              className="font-medium px-2 py-1 border border-gray-300 rounded flex-1 min-w-40"
            />
            <label className="text-sm text-gray-600">
              Vincular a:{' '}
              <select
                value={nombresAsignaturas.includes(card.nombre) ? card.nombre : ''}
                onChange={(e) => e.target.value && updateCard(card.id, { nombre: e.target.value })}
                className="border border-gray-300 rounded px-2 py-1"
              >
                <option value="">— elegir asignatura —</option>
                {nombresAsignaturas.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => deleteCard(card.id)} className="text-red-500 hover:text-red-700 px-2" title="Eliminar tarjeta">
              ✕
            </button>
          </div>

          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-gray-500">
                <th className="py-1 pr-2">Tipo</th>
                <th className="py-1 pr-2">Título</th>
                <th className="py-1 pr-2">Fecha</th>
                <th className="py-1 pr-2">Hora</th>
                <th className="py-1 pr-2">Peso (%)</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {card.items.map((item) => (
                <tr key={item.id} className="border-t border-gray-100">
                  <td className="py-1 pr-2">
                    <select
                      value={item.tipo}
                      onChange={(e) => updateItem(card.id, item.id, { tipo: e.target.value as CardItem['tipo'] })}
                      className="border border-gray-300 rounded px-1 py-0.5"
                    >
                      <option value="entrega">📌 Entrega</option>
                      <option value="clase">📖 Clase</option>
                    </select>
                  </td>
                  <td className="py-1 pr-2">
                    <input
                      value={item.titulo}
                      onChange={(e) => updateItem(card.id, item.id, { titulo: e.target.value })}
                      className="border border-gray-300 rounded px-1 py-0.5 w-full min-w-40"
                    />
                  </td>
                  <td className="py-1 pr-2">
                    <input
                      type="date"
                      value={item.fecha}
                      onChange={(e) => updateItem(card.id, item.id, { fecha: e.target.value })}
                      className="border border-gray-300 rounded px-1 py-0.5"
                    />
                  </td>
                  <td className="py-1 pr-2">
                    <input
                      value={item.hora}
                      onChange={(e) => updateItem(card.id, item.id, { hora: e.target.value })}
                      placeholder="HH:MM"
                      className="border border-gray-300 rounded px-1 py-0.5 w-20"
                    />
                  </td>
                  <td className="py-1 pr-2">
                    <input
                      type="number"
                      value={item.peso}
                      onChange={(e) => updateItem(card.id, item.id, { peso: Number(e.target.value) || 0 })}
                      className="border border-gray-300 rounded px-1 py-0.5 w-16"
                    />
                  </td>
                  <td>
                    <button onClick={() => deleteItem(card.id, item.id)} className="text-red-500 hover:text-red-700 px-1" title="Eliminar">
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={() => addItem(card.id, 'entrega')} className="text-sm text-blue-600 hover:text-blue-800">
            + Añadir fila
          </button>
        </div>
      ))}
    </div>
  )
}
