import assert from 'node:assert/strict'
import { mergeImported } from '../src/lib/storage.ts'

// full row passes through, id kept
const full = mergeImported([
  { id: 'a1', nombre: 'Cálculo', dia: 'Lunes', horaInicio: '09:00', horaFin: '10:00', profesor: 'X', criterio: 'Examen', peso: 40, fechaEntrega: '2026-01-15' },
])
assert.equal(full.length, 1)
assert.equal(full[0].id, 'a1')
assert.equal(full[0].nombre, 'Cálculo')

// partial row gets defaults for missing fields + a generated id
const partial = mergeImported([{ nombre: 'Física', peso: '30' }])
assert.equal(partial[0].nombre, 'Física')
assert.equal(partial[0].peso, 30)
assert.equal(partial[0].dia, 'Lunes')
assert.equal(typeof partial[0].id, 'string')
assert.ok(partial[0].id.length > 0)

// non-array input throws
assert.throws(() => mergeImported({ not: 'an array' }))
assert.throws(() => mergeImported(null))

console.log('storage.selfcheck: OK')
