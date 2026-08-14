import assert from 'node:assert/strict'
import { mergeImported, mergeImportedCards, mergeImportedBundle } from '../src/lib/storage.ts'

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

// cards: partial item gets defaults, unknown tipo falls back to 'entrega'
const cards = mergeImportedCards([
  { nombre: 'Cálculo', items: [{ titulo: 'Examen', peso: '40', tipo: 'clase' }, { titulo: 'Prácticas' }] },
])
assert.equal(cards.length, 1)
assert.equal(cards[0].nombre, 'Cálculo')
assert.equal(cards[0].items.length, 2)
assert.equal(cards[0].items[0].tipo, 'clase')
assert.equal(cards[0].items[0].peso, 40)
assert.equal(cards[0].items[1].tipo, 'entrega', 'missing/unknown tipo defaults to entrega')
assert.throws(() => mergeImportedCards('nope'))

// bundle: new {subjects, cards} shape and legacy bare-array shape both work
const bundle = mergeImportedBundle({ subjects: [{ nombre: 'X' }], cards: [{ nombre: 'Y', items: [] }] })
assert.equal(bundle.subjects.length, 1)
assert.equal(bundle.cards.length, 1)
const legacyBundle = mergeImportedBundle([{ nombre: 'Legacy' }])
assert.equal(legacyBundle.subjects[0].nombre, 'Legacy')
assert.deepEqual(legacyBundle.cards, [])

console.log('storage.selfcheck: OK')
