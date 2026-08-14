import type { Subject, SubjectCard } from '../types.ts'

export interface UpcomingItem {
  nombre: string
  titulo: string
  fecha: string
  hora: string
  tipo: 'entrega' | 'clase'
}

// Junta las fechas de entrega propias del grid con los items de todas las
// tarjetas, ordenadas cronológicamente.
export function collectUpcoming(subjects: Subject[], cards: SubjectCard[]): UpcomingItem[] {
  const items: UpcomingItem[] = []
  for (const s of subjects) {
    if (s.fechaEntrega) {
      items.push({ nombre: s.nombre || 'Sin nombre', titulo: s.criterio || 'Entrega', fecha: s.fechaEntrega, hora: '', tipo: 'entrega' })
    }
  }
  for (const c of cards) {
    for (const it of c.items) {
      if (it.fecha) {
        items.push({
          nombre: c.nombre || 'Sin nombre',
          titulo: it.titulo || (it.tipo === 'entrega' ? 'Entrega' : 'Clase'),
          fecha: it.fecha,
          hora: it.hora,
          tipo: it.tipo,
        })
      }
    }
  }
  return items.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
}

export function daysUntil(iso: string, today = new Date()): number {
  const t = new Date(today)
  t.setHours(0, 0, 0, 0)
  const target = new Date(`${iso}T00:00:00`)
  return Math.round((target.getTime() - t.getTime()) / 86_400_000)
}

export function countdownLabel(days: number): string {
  if (days < 0) return `hace ${-days} día${-days === 1 ? '' : 's'}`
  if (days === 0) return 'hoy'
  if (days === 1) return 'mañana'
  return `en ${days} días`
}

// Una frase corta para el Dashboard — no un panel más, solo el tono.
export function moodMessage(nextDays: number | null, estaSemana: number): string {
  if (nextDays === null) return '🌤️ Nada urgente por ahora. Buen momento para adelantar algo.'
  if (nextDays <= 1) return '🔥 Tienes algo muy pronto — no lo dejes para última hora.'
  if (estaSemana > 0) return '👀 Esta semana tienes movidas, pero vas con tiempo.'
  return '✅ Todo bajo control.'
}

export function urgencyClasses(days: number): string {
  if (days <= 1) return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
  if (days <= 3) return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
  if (days <= 7) return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300'
  return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
}
