import assert from 'node:assert/strict'
import { parseSessionsFromLines } from '../src/lib/calendarSessions.ts'

// numbered-prose format (programa de clases teóricas), entry wraps a line
const prose = [
  'PROGRAMA DE CLASES TEÓRICAS DE NEUMOLOGÍA (Mn)',
  'CURSO 2026/2027',
  '1. 03/09/2026. 08 a 09 horas: Introducción a la Neumología. Aproximación al paciente',
  'respiratorio. Tos crónica. Dr. Granda.',
  '2. 07/09/2026 13:30 a 14:30 hs. La radiología en la patología respiratoria. Dr. Sergio Alonso.',
]
const proseResult = parseSessionsFromLines(prose)
assert.equal(proseResult.length, 2)
assert.equal(proseResult[0].fecha, '2026-09-03')
assert.equal(proseResult[0].hora, '', '"08 a 09 horas" has no h:m-shaped token, hora stays blank')
assert.ok(proseResult[0].titulo.includes('Introducción a la Neumología'))
assert.ok(proseResult[0].titulo.includes('Tos crónica'), 'wrapped continuation line must merge in')
assert.equal(proseResult[1].fecha, '2026-09-07')
assert.equal(proseResult[1].hora, '13:30')

// short date without year (listado tipo Excel), needs the academic-year line to date it
const table = [
  'CURSO ACADÉMICO 2026-2027',
  '3-sept 9:00 1 Concepto de Obstetricia y Ginecología. Presentación del curso Galindo',
  '15-ene 11:30 25 Alteraciones del crecimiento fetal Herraiz', // Jan → second year
]
const tableResult = parseSessionsFromLines(table)
assert.equal(tableResult.length, 2)
assert.equal(tableResult[0].fecha, '2026-09-03')
assert.equal(tableResult[0].hora, '09:00')
assert.equal(tableResult[1].fecha, '2027-01-15', 'january must roll to the second academic year')

// no date tokens at all (e.g. the hospital-rotation matrix) → nothing extracted, no crash
assert.deepEqual(parseSessionsFromLines(['9 L', 'CM CM CG CQ', '<> Mc A G']), [])

console.log('calendarSessions.selfcheck: OK')
