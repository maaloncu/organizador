import { useState } from 'react'
import SubjectGrid, { emptyRow } from './components/SubjectGrid'
import Calendar from './components/Calendar'
import type { Subject } from './types'

type Tab = 'grid' | 'calendario'

function App() {
  const [data, setData] = useState<Subject[]>([emptyRow()])
  const [tab, setTab] = useState<Tab>('grid')

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-semibold mb-4 text-gray-800">Organizador Universitario</h1>

      <div className="flex gap-2 mb-4">
        {(['grid', 'calendario'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded text-sm font-medium ${
              tab === t ? 'bg-gray-800 text-white' : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            {t === 'grid' ? 'Tabla' : 'Calendario'}
          </button>
        ))}
      </div>

      {tab === 'grid' ? <SubjectGrid data={data} setData={setData} /> : <Calendar subjects={data} />}
    </div>
  )
}

export default App
