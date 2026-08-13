import { emptyRow, type Subject } from '../types.ts'

export const STORAGE_KEY = 'organizador:subjects'

export function loadFromStorage(): Subject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return [emptyRow()]
    const parsed = JSON.parse(raw)
    return mergeImported(parsed)
  } catch {
    return [emptyRow()]
  }
}

export function saveToStorage(data: Subject[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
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
