import assert from 'node:assert/strict'
import { calcularNota } from '../src/lib/grade.ts'

// nothing graded yet
assert.deepEqual(calcularNota([{ peso: 40, nota: '', notaMinima: '' }]), {
  nota: null,
  pesoCalificado: 0,
  bajoMinima: false,
  estado: 'sin-datos',
})

// simple weighted average, all graded
const r1 = calcularNota([
  { peso: 40, nota: '8', notaMinima: '' },
  { peso: 60, nota: '6', notaMinima: '' },
])
assert.equal(r1.nota, 6.8) // (8*40 + 6*60) / 100
assert.equal(r1.estado, 'aprobado') // 6.8 < 7
assert.equal(r1.bajoMinima, false)

// below 5 overall -> suspenso
const r2 = calcularNota([{ peso: 100, nota: '3', notaMinima: '' }])
assert.equal(r2.estado, 'suspenso')

// mid range -> aprobado
const r3 = calcularNota([{ peso: 100, nota: '6', notaMinima: '' }])
assert.equal(r3.estado, 'aprobado')

// good average but fails a required minimum -> forced suspenso
const r4 = calcularNota([
  { peso: 60, nota: '9', notaMinima: '' },
  { peso: 40, nota: '3', notaMinima: '5' }, // needed a 5, got a 3
])
assert.ok(r4.nota! > 5, 'weighted average alone would pass')
assert.equal(r4.bajoMinima, true)
assert.equal(r4.estado, 'suspenso', 'minima not met must override the average')

// partial grading: pesoCalificado only counts what has a nota
const r5 = calcularNota([
  { peso: 50, nota: '7', notaMinima: '' },
  { peso: 50, nota: '', notaMinima: '' },
])
assert.equal(r5.pesoCalificado, 50)
assert.equal(r5.nota, 7)

console.log('grade.selfcheck: OK')
