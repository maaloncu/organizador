import { useRef, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react'
import { emptyCardItem, emptyRow, type CardItem, type Subject, type SubjectCard } from '../types'
import { extractCriterios, extractSessions } from '../lib/pdfParser'
import { calcularNota, ESTADO_COLOR, ESTADO_DOT, type GradeEstado } from '../lib/grade'

interface Props {
  cards: SubjectCard[]
  setCards: Dispatch<SetStateAction<SubjectCard[]>>
  subjects: Subject[]
  setSubjects: Dispatch<SetStateAction<Subject[]>>
}

function siguienteNombreLibre(existentes: string[]): string {
  if (!existentes.includes('Nueva asignatura')) return 'Nueva asignatura'
  let i = 2
  while (existentes.includes(`Nueva asignatura ${i}`)) i++
  return `Nueva asignatura ${i}`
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

  const crearAsignatura = () => {
    const nombre = siguienteNombreLibre(nombres)
    setSubjects((old) => [...old, { ...emptyRow(), nombre }])
    setSelected(nombre)
  }

  // Renombra a la vez la fila del grid y la tarjeta — mantiene el vínculo
  // (que es por nombre) sincronizado en los dos sitios a la vez.
  const renameSubject = (oldNombre: string, newNombre: string) => {
    const nombre = newNombre.trim()
    if (!nombre || nombre === oldNombre) return
    setSubjects((old) => old.map((s) => (s.nombre === oldNombre ? { ...s, nombre } : s)))
    setCards((old) => old.map((c) => (c.nombre === oldNombre ? { ...c, nombre } : c)))
    setSelected(nombre)
  }

  const handleImport = async (e: ChangeEvent<HTMLInputElement>, tipo: CardItem['tipo']) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImporting(tipo === 'entrega' ? 'criterios' : 'sesiones')
    setImportError(null)
    try {
      const nombreArchivo = file.name.replace(/\.pdf$/i, '')
      if (tipo === 'entrega') {
        const { criterios, nombre } = await extractCriterios(file)
        if (criterios.length === 0) {
          setImportError('No se detectaron criterios de evaluación (busca líneas con un %).')
          return
        }
        addOrMergeCard(
          nombre ?? nombreArchivo,
          criterios.map((c) => ({ ...emptyCardItem('entrega' as const), titulo: c.criterio, peso: c.peso })),
        )
      } else {
        const sesiones = await extractSessions(file)
        if (sesiones.length === 0) {
          setImportError('No se detectaron sesiones con fecha en este PDF (calendarios muy irregulares, como tablas de rotación, no se parsean).')
          return
        }
        addOrMergeCard(
          nombreArchivo,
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
          onRename={(n) => renameSubject(selected, n)}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {nombres.map((nombre) => {
            const card = cards.find((c) => c.nombre === nombre)
            const estado = card ? calcularNota(card.items.filter((it) => it.tipo === 'entrega')).estado : null
            return (
              <button
                key={nombre}
                onClick={() => setSelected(nombre)}
                className="relative aspect-square bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-indigo-400 dark:hover:border-indigo-500 flex items-center justify-center p-3 text-center text-sm font-medium text-gray-800 dark:text-gray-100 transition-all"
              >
                {estado && estado !== 'sin-datos' && (
                  <span className={`absolute top-2 right-2 w-2.5 h-2.5 rounded-full ${ESTADO_DOT[estado]}`} title={estado} />
                )}
                {nombre}
              </button>
            )
          })}
          <button
            onClick={crearAsignatura}
            className="aspect-square border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl flex flex-col items-center justify-center gap-1 p-3 text-sm font-medium text-gray-400 dark:text-gray-500 hover:border-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
          >
            <span className="text-2xl">+</span>
            Nueva asignatura
          </button>
        </div>
      )}
    </div>
  )
}

interface DetailProps {
  nombre: string
  onBack: () => void
  onRename: (nuevoNombre: string) => void
  subjects: Subject[]
  cards: SubjectCard[]
  setCards: Dispatch<SetStateAction<SubjectCard[]>>
}

function SubjectDetail({ nombre, onBack, onRename, subjects, cards, setCards }: DetailProps) {
  const [nombreDraft, setNombreDraft] = useState(nombre)
  const horario = subjects.filter((s) => s.nombre === nombre)
  const card = cards.find((c) => c.nombre === nombre)
  const entregas = card?.items.filter((it) => it.tipo === 'entrega') ?? []
  const clases = card?.items.filter((it) => it.tipo === 'clase') ?? []
  const nota = calcularNota(entregas)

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

  const addItem = (tipo: CardItem['tipo']) =>
    setCards((old) => {
      const existing = old.find((c) => c.nombre === nombre)
      if (existing) return old.map((c) => (c === existing ? { ...c, items: [...c.items, emptyCardItem(tipo)] } : c))
      return [...old, { id: crypto.randomUUID(), nombre, items: [emptyCardItem(tipo)] }]
    })

  const inputCls =
    'border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded px-1 py-0.5'

  const itemRow = (item: CardItem) => (
    <tr key={item.id} className="border-t border-gray-100 dark:border-gray-700">
      <td className="py-1 pr-2">
        <input
          value={item.titulo}
          onChange={(e) => updateItem(item.id, { titulo: e.target.value })}
          className={`${inputCls} w-full min-w-40`}
        />
      </td>
      <td className="py-1 pr-2">
        <input type="date" value={item.fecha} onChange={(e) => updateItem(item.id, { fecha: e.target.value })} className={inputCls} />
      </td>
      <td className="py-1 pr-2">
        <input
          value={item.hora}
          onChange={(e) => updateItem(item.id, { hora: e.target.value })}
          placeholder="HH:MM"
          className={`${inputCls} w-20`}
        />
      </td>
      {item.tipo === 'entrega' && (
        <>
          <td className="py-1 pr-2">
            <input
              type="number"
              value={item.peso}
              onChange={(e) => updateItem(item.id, { peso: Number(e.target.value) || 0 })}
              className={`${inputCls} w-16`}
            />
          </td>
          <td className="py-1 pr-2">
            <input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={item.nota}
              onChange={(e) => updateItem(item.id, { nota: e.target.value })}
              placeholder="—"
              className={`${inputCls} w-16`}
            />
          </td>
          <td className="py-1 pr-2">
            <input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={item.notaMinima}
              onChange={(e) => updateItem(item.id, { notaMinima: e.target.value })}
              placeholder="—"
              className={`${inputCls} w-16`}
              title="Nota mínima exigida en este criterio para que cuente la media"
            />
          </td>
        </>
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
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={onBack} className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">
          ‹ Volver
        </button>
        <input
          value={nombreDraft}
          onChange={(e) => setNombreDraft(e.target.value)}
          onBlur={() => onRename(nombreDraft)}
          className="text-lg font-semibold text-gray-800 dark:text-gray-100 bg-transparent border-b border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-indigo-400 outline-none px-0.5"
        />
        {nota.nota !== null && (
          <span className={`text-sm font-semibold px-2 py-1 rounded-full ${ESTADO_COLOR[nota.estado as GradeEstado]}`}>
            Nota: {nota.nota}
            {nota.bajoMinima && ' · no llega a la mínima'}
          </span>
        )}
        <span className="text-sm text-gray-500 dark:text-gray-400 ml-auto">
          Peso calificado: {nota.pesoCalificado}%
        </span>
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

      <section>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">📌 Criterios de evaluación</h3>
        {entregas.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">Sin criterios todavía.</p>
        ) : (
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400">
                <th className="py-1 pr-2">Criterio</th>
                <th className="py-1 pr-2">Fecha</th>
                <th className="py-1 pr-2">Hora</th>
                <th className="py-1 pr-2">Peso (%)</th>
                <th className="py-1 pr-2">Nota</th>
                <th className="py-1 pr-2" title="Nota mínima exigida">
                  Mínima
                </th>
                <th />
              </tr>
            </thead>
            <tbody>{entregas.map(itemRow)}</tbody>
          </table>
        )}
        <button onClick={() => addItem('entrega')} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline mt-1">
          + Añadir criterio
        </button>
      </section>

      <section>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">📖 Sesiones de clase</h3>
        {clases.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500">Sin sesiones todavía.</p>
        ) : (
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
        )}
        <button onClick={() => addItem('clase')} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline mt-1">
          + Añadir sesión
        </button>
      </section>
    </div>
  )
}
