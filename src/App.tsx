import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import SubjectGrid from './components/SubjectGrid'
import Calendar from './components/Calendar'
import SubjectCards from './components/SubjectCards'
import Dashboard from './components/Dashboard'
import type { Subject, SubjectCard } from './types'
import {
  loadFromStorage,
  loadCardsFromStorage,
  mergeImportedBundle,
  saveCardsToStorage,
  saveToStorage,
} from './lib/storage'

type Tab = 'inicio' | 'grid' | 'calendario' | 'tarjetas'

const TAB_LABEL: Record<Tab, string> = {
  inicio: '🏠 Inicio',
  grid: '📋 Tabla',
  calendario: '📅 Calendario',
  tarjetas: '🗂️ Tarjetas',
}

const THEME_KEY = 'organizador:theme'

function useDarkMode() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
  }, [dark])

  return [dark, setDark] as const
}

function App() {
  const [data, setData] = useState<Subject[]>(loadFromStorage)
  const [cards, setCards] = useState<SubjectCard[]>(loadCardsFromStorage)
  const [tab, setTab] = useState<Tab>('inicio')
  const [importError, setImportError] = useState<string | null>(null)
  const importRef = useRef<HTMLInputElement>(null)
  const [dark, setDark] = useDarkMode()

  useEffect(() => saveToStorage(data), [data])
  useEffect(() => saveCardsToStorage(cards), [cards])

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ subjects: data, cards }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'no-puc-mes.json'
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      <header className="bg-linear-to-r from-indigo-600 to-violet-600 text-white">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">🎓 No Puc Mès</h1>
            <p className="text-indigo-100 text-sm">Organiza tu caos académico antes de que él te organice a ti.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDark(!dark)}
              title={dark ? 'Modo claro' : 'Modo oscuro'}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 hover:scale-105 transition-all"
            >
              {dark ? '☀️' : '🌙'}
            </button>
            <button
              onClick={exportJson}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 hover:scale-105 rounded-lg text-sm font-medium transition-all"
            >
              ↓ Exportar
            </button>
            <button
              onClick={() => importRef.current?.click()}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 hover:scale-105 rounded-lg text-sm font-medium transition-all"
            >
              ↑ Importar
            </button>
            <input ref={importRef} type="file" accept="application/json" onChange={importJson} className="hidden" />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6">
        {importError && <p className="text-sm text-red-600 dark:text-red-400 mb-3">{importError}</p>}

        <div className="inline-flex gap-1 mb-5 p-1 bg-gray-100 dark:bg-gray-900 rounded-xl">
          {(['inicio', 'grid', 'calendario', 'tarjetas'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t
                  ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm scale-105'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </div>

        {tab === 'inicio' && <Dashboard subjects={data} cards={cards} />}
        {tab === 'grid' && <SubjectGrid data={data} setData={setData} />}
        {tab === 'calendario' && <Calendar subjects={data} cards={cards} />}
        {tab === 'tarjetas' && <SubjectCards cards={cards} setCards={setCards} subjects={data} setSubjects={setData} />}
      </main>
    </div>
  )
}

export default App
