import assert from 'node:assert/strict'
import { parseCriteriosFromLines } from '../src/lib/criterios.ts'

const lines = [
  'Guía docente — Cálculo I',
  'Examen final 40%',
  'Prácticas de laboratorio: 30 %',
  'Trabajo en grupo - 20,5%',
  'Objetivos y competencias',
  '150% descuento en cafetería', // out of range, must be dropped
  '% sin texto previo', // no criterio text, must be dropped
]

const result = parseCriteriosFromLines(lines)

assert.equal(result.length, 3)
assert.deepEqual(result[0], { criterio: 'Examen final', peso: 40 })
assert.deepEqual(result[1], { criterio: 'Prácticas de laboratorio', peso: 30 })
assert.deepEqual(result[2], { criterio: 'Trabajo en grupo', peso: 20.5 })

console.log('pdfParser.selfcheck: OK')
