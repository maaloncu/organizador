import assert from 'node:assert/strict'
import { collectUpcoming, countdownLabel, daysUntil, moodMessage } from '../src/lib/upcoming.ts'
import { emptyRow } from '../src/types.ts'

// daysUntil / countdownLabel around a fixed "today"
const today = new Date('2026-08-14T12:00:00')
assert.equal(daysUntil('2026-08-14', today), 0)
assert.equal(daysUntil('2026-08-15', today), 1)
assert.equal(daysUntil('2026-08-21', today), 7)
assert.equal(daysUntil('2026-08-10', today), -4)

assert.equal(countdownLabel(0), 'hoy')
assert.equal(countdownLabel(1), 'mañana')
assert.equal(countdownLabel(5), 'en 5 días')
assert.equal(countdownLabel(-1), 'hace 1 día')
assert.equal(countdownLabel(-3), 'hace 3 días')

// collectUpcoming: merges subject.fechaEntrega + card items, sorted by fecha+hora
const subjects = [
  { ...emptyRow(), nombre: 'Cálculo', criterio: 'Examen', fechaEntrega: '2026-09-01' },
  { ...emptyRow(), nombre: 'Física', fechaEntrega: '' }, // no fecha, excluded
]
const cards = [
  {
    id: 'c1',
    nombre: 'Cálculo',
    items: [
      { id: 'i1', tipo: 'clase' as const, titulo: 'Clase 1', fecha: '2026-08-20', hora: '09:00', peso: 0 },
      { id: 'i2', tipo: 'entrega' as const, titulo: 'Sin fecha', fecha: '', hora: '', peso: 0 }, // excluded
    ],
  },
]
const merged = collectUpcoming(subjects, cards)
assert.equal(merged.length, 2)
assert.equal(merged[0].fecha, '2026-08-20', 'earlier date sorts first')
assert.equal(merged[0].tipo, 'clase')
assert.equal(merged[1].fecha, '2026-09-01')
assert.equal(merged[1].titulo, 'Examen')

// moodMessage: picks a tone from the closest deadline
assert.ok(moodMessage(null, 0).includes('Nada urgente'))
assert.ok(moodMessage(1, 0).includes('muy pronto'))
assert.ok(moodMessage(5, 2).includes('Esta semana'))
assert.ok(moodMessage(10, 0).includes('bajo control'))

console.log('upcoming.selfcheck: OK')
