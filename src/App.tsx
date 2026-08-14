import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import SubjectGrid from './components/SubjectGrid'
import Calendar from './components/Calendar'
import SubjectCards from './components/SubjectCards'
import type { Subject, SubjectCard } from './types'
import {
  loadFromStorage,
  loadCardsFromStorage,
  mergeImportedBundle,
  saveCardsToStorage,
  saveToStorage,
} from './lib/storage'

type Tab = 'grid' | 'calendario' | 'tarjetas'

const TAB_LABEL: Record<Tab, string> = { grid: 'Tabla', calendario: 'Calendario', tarjetas: 'Tarjetas' }

function App() {
  const [data, setData] = useState<Subject[]>(loadFromStorage)
  const [cards, setCards] = useState<SubjectCard[]>(loadCardsFromStorage)
  const [tab, setTab] = useState<Tab>('grid')
  const [importError, setImportError] = useState<string | null>(null)
  const importRef = useRef<HTMLInputElement>(null)

  useEffect(() => saveToStorage(data), [data])
  useEffect(() => saveCardsToStorage(cards), [cards])

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ subjects: data, cards }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'organizador.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const importJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const bundle = mergeImportedBundle(JSON.parse(await file.text()))
      setData(bundle.subjects)
      setCards(bundle.cards)
      setImportError(null)
    } catch {
      setImportError('JSON inválido: debe ser un export de este organizador.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <h1 className="text-2xl font-semibold text-gray-800">Organizador Universitario</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={exportJson}
            className="px-3 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-sm text-gray-700"
          >
            ↓ Exportar JSON
          </button>
          <button
            onClick={() => importRef.current?.click()}
            className="px-3 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-sm text-gray-700"
          >
            ↑ Importar JSON
          </button>
          <input ref={importRef} type="file" accept="application/json" onChange={importJson} className="hidden" />
        </div>
      </div>
      {importError && <p className="text-sm text-red-600 mb-3">{importError}</p>}

      <div className="flex gap-2 mb-4">
        {(['grid', 'calendario', 'tarjetas'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded text-sm font-medium ${
              tab === t ? 'bg-gray-800 text-white' : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            {TAB_LABEL[t]}
          </button>
        ))}
      </div>

      {tab === 'grid' && <SubjectGrid data={data} setData={setData} />}
      {tab === 'calendario' && <Calendar subjects={data} cards={cards} />}
      {tab === 'tarjetas' && <SubjectCards cards={cards} setCards={setCards} subjects={data} setSubjects={setData} />}
    </div>
  )
}

export default App
