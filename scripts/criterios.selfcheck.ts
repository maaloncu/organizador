import assert from 'node:assert/strict'
import { parseCriteriosFromLines, detectSubjectName } from '../src/lib/criterios.ts'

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

// detectSubjectName: labeled patterns
assert.equal(detectSubjectName(['Universidad X', 'Guía docente — Cálculo I', 'Curso 2026-27']), 'Cálculo I')
assert.equal(detectSubjectName(['Asignatura: Física General']), 'Física General')
assert.equal(detectSubjectName(['NOMBRE DE LA ASIGNATURA: Química Orgánica']), 'Química Orgánica')
assert.equal(detectSubjectName(['Guía docente de la asignatura Bioquímica']), 'Bioquímica')
// nothing labeled -> null, caller falls back to filename
assert.equal(detectSubjectName(['Universidad Politécnica', 'Curso 2026-27', 'Índice']), null)

console.log('pdfParser.selfcheck: OK')
