// Pure text-heuristic parser, no pdfjs dependency — kept separate so it's
// testable directly under plain Node (see pdfParser.selfcheck.ts).
export interface Criterio {
  criterio: string
  peso: number
}

// NOTE: heuristic text-line parsing, no real table-grid detection.
// Works for guías with lines like "Examen final ... 40%". Upgrade path:
// pdfjs-dist table/column clustering (x-position grouping) if guides
// with multi-column layouts start failing.
const PESO_RE = /(\d{1,3}(?:[.,]\d+)?)\s?%/

export function parseCriteriosFromLines(lines: string[]): Criterio[] {
  const criterios: Criterio[] = []
  for (const line of lines) {
    const match = line.match(PESO_RE)
    if (!match || match.index === undefined) continue
    const peso = Number(match[1].replace(',', '.'))
    if (peso <= 0 || peso > 100) continue
    const criterio = line.slice(0, match.index).replace(/[.:\-–\s]+$/, '').trim()
    if (!criterio || criterio.length < 3) continue
    criterios.push({ criterio, peso })
  }
  return criterios
}

// ponytail: solo reconoce guías que rotulan el nombre explícitamente
// ("Asignatura: X", "Guía docente de X"). No intenta adivinar "la línea más
// grande de la cabecera" — en muchas guías esa línea es el logo/universidad,
// no la asignatura, y equivocarse en silencio es peor que no detectar nada.
// Si no encuentra nada, el caller cae al nombre del archivo.
const LABEL_RE = /^(?:asignatura|nombre de la asignatura|denominaci[oó]n de la asignatura)\s*:?\s*(.+)/i
const GUIA_RE = /^gu[ií]a docente(?:\s+de(?:\s+la\s+asignatura)?)?\s*[:\-–—]?\s*(.+)/i

export function detectSubjectName(lines: string[]): string | null {
  for (const rawLine of lines.slice(0, 40)) {
    const line = rawLine.trim()
    const m = line.match(LABEL_RE) ?? line.match(GUIA_RE)
    if (!m) continue
    const name = m[1].trim().replace(/[.:\-–\s]+$/, '')
    if (name.length >= 3) return name
  }
  return null
}
