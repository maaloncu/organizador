import { emptyRow, type Subject, type SubjectCard, type CardItem } from '../types.ts'

export const STORAGE_KEY = 'organizador:subjects'
export const CARDS_STORAGE_KEY = 'organizador:cards'

export function loadFromStorage(): Subject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [emptyRow()]
    return mergeImported(JSON.parse(raw))
  } catch {
    return [emptyRow()]
  }
}

export function saveToStorage(data: Subject[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function loadCardsFromStorage(): SubjectCard[] {
  try {
    const raw = localStorage.getItem(CARDS_STORAGE_KEY)
    if (!raw) return []
    return mergeImportedCards(JSON.parse(raw))
  } catch {
    return []
  }
}

export function saveCardsToStorage(cards: SubjectCard[]) {
  localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards))
}

// Fills missing fields with defaults and ensures a valid id — guards against
// hand-edited or partial JSON files (trust boundary: user-supplied import).
export function mergeImported(parsed: unknown): Subject[] {
  if (!Array.isArray(parsed)) throw new Error('El JSON debe ser una lista de asignaturas.')
  return parsed.map((row) => {
    const r = typeof row === 'object' && row !== null ? (row as Record<string, unknown>) : {}
    return {
      ...emptyRow(),
      ...r,
      id: typeof r.id === 'string' && r.id ? r.id : crypto.randomUUID(),
      peso: Number(r.peso) || 0,
    }
  })
}

export function mergeImportedCards(parsed: unknown): SubjectCard[] {
  if (!Array.isArray(parsed)) throw new Error('El JSON de tarjetas debe ser una lista.')
  return parsed.map((card) => {
    const c = typeof card === 'object' && card !== null ? (card as Record<string, unknown>) : {}
    const items = Array.isArray(c.items) ? c.items : []
    return {
      id: typeof c.id === 'string' && c.id ? c.id : crypto.randomUUID(),
      nombre: typeof c.nombre === 'string' ? c.nombre : '',
      items: items.map((item) => {
        const it = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {}
        return {
          id: typeof it.id === 'string' && it.id ? it.id : crypto.randomUUID(),
          tipo: it.tipo === 'clase' ? 'clase' : 'entrega',
          titulo: typeof it.titulo === 'string' ? it.titulo : '',
          fecha: typeof it.fecha === 'string' ? it.fecha : '',
          hora: typeof it.hora === 'string' ? it.hora : '',
          peso: Number(it.peso) || 0,
          nota: typeof it.nota === 'string' ? it.nota : '',
          notaMinima: typeof it.notaMinima === 'string' ? it.notaMinima : '',
        } satisfies CardItem
      }),
    } satisfies SubjectCard
  })
}

// Export/import bundle: { subjects, cards }. Acepta también el formato viejo
// (array a secas de Subject) para no romper JSONs exportados antes de que
// existieran las tarjetas.
export interface ExportBundle {
  subjects: Subject[]
  cards: SubjectCard[]
}

export function mergeImportedBundle(parsed: unknown): ExportBundle {
  if (Array.isArray(parsed)) return { subjects: mergeImported(parsed), cards: [] }
  const p = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {}
  return {
    subjects: mergeImported(p.subjects ?? []),
    cards: mergeImportedCards(p.cards ?? []),
  }
}
