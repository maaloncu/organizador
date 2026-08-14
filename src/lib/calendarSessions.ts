// Pure text-heuristic parser for academic calendar PDFs (lecture lists,
// activity schedules with dates) — no pdfjs dependency, testable with plain
// Node (see calendarSessions.selfcheck.ts).
//
// ponytail: handles two shapes — "N. dd/mm/yyyy hh:mm ... Título" numbered
// prose (e.g. programas de clases teóricas) and "dd-mes hh:mm Título" short
// table rows without a year (e.g. listados de lecciones tipo Excel). Doesn't
// understand cross-referenced weekly grids (guía-wide "actividades por
// semana" tables) or compressed rotation matrices — those need per-format
// table-column parsing, not a line heuristic. Upgrade path: pdfjs x-position
// column clustering, same ceiling as criterios.ts.
export interface Sesion {
  titulo: string
  fecha: string // ISO yyyy-mm-dd, puede quedar vacía si no se encontró fecha fiable
  hora: string // HH:MM, opcional
}

const MESES: Record<string, number> = {
  ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7,
  ago: 8, sep: 9, sept: 9, oct: 10, nov: 11, dic: 12,
}

const FULL_DATE_RE = /\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/
const SHORT_DATE_RE = /\b(\d{1,2})-(ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic)\b/i
const TIME_RE = /\b(\d{1,2})[:.,](\d{2})\b/
const NUMBERED_RE = /^\d{1,3}\.\s/

// Busca "CURSO ACADÉMICO 2026-2027" o similar para poder fechar los formatos
// "dd-mes" (sin año): meses ago-dic caen en el primer año, ene-jul en el segundo.
function academicYearStart(lines: string[]): number {
  for (const line of lines) {
    const m = line.match(/\b(20\d{2})[/-](\d{2,4})\b/)
    if (m) return Number(m[1])
  }
  return new Date().getFullYear()
}

export function parseSessionsFromLines(lines: string[]): Sesion[] {
  const yearStart = academicYearStart(lines)

  // Los programas numerados envuelven a la línea siguiente cuando el título
  // es largo; se pegan a la entrada anterior mientras no traigan su propia fecha.
  const blocks: string[] = []
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const startsNewEntry = NUMBERED_RE.test(line) || FULL_DATE_RE.test(line) || SHORT_DATE_RE.test(line)
    if (!startsNewEntry && blocks.length > 0) {
      blocks[blocks.length - 1] += ' ' + line
    } else {
      blocks.push(line)
    }
  }

  const sesiones: Sesion[] = []
  for (const block of blocks) {
    const fullMatch = block.match(FULL_DATE_RE)
    const shortMatch = !fullMatch ? block.match(SHORT_DATE_RE) : null
    if (!fullMatch && !shortMatch) continue

    let fecha = ''
    if (fullMatch) {
      const [, d, m, y] = fullMatch
      const year = y.length === 2 ? 2000 + Number(y) : Number(y)
      fecha = `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
    } else if (shortMatch) {
      const [, d, mesStr] = shortMatch
      const mes = MESES[mesStr.toLowerCase()]
      const year = mes >= 8 ? yearStart : yearStart + 1
      fecha = `${year}-${String(mes).padStart(2, '0')}-${d.padStart(2, '0')}`
    }

    const timeMatch = block.match(TIME_RE)
    const hora = timeMatch ? `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}` : ''

    const titulo = block
      .replace(NUMBERED_RE, '')
      .replace(FULL_DATE_RE, '')
      .replace(SHORT_DATE_RE, '')
      .replace(TIME_RE, '')
      .replace(/\b(horas?|hs\.?)\b/gi, ' ') // not "a": too common a word to strip blindly
      .replace(/[.:\-–\s]+/g, ' ')
      .trim()
      .slice(0, 140)

    if (titulo.length < 3) continue
    sesiones.push({ titulo, fecha, hora })
  }
  return sesiones
}
