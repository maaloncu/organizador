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
