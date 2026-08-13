import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { parseCriteriosFromLines, type Criterio } from './criterios'

GlobalWorkerOptions.workerSrc = pdfWorkerUrl

export type { Criterio }

export async function extractCriterios(file: File): Promise<Criterio[]> {
  const buffer = await file.arrayBuffer()
  const pdf = await getDocument({ data: buffer }).promise

  const lines: string[] = []
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const content = await page.getTextContent()
    // group text items by row (rounded y position)
    const rows = new Map<number, string[]>()
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue
      const y = Math.round(item.transform[5])
      if (!rows.has(y)) rows.set(y, [])
      rows.get(y)!.push(item.str)
    }
    for (const [, parts] of [...rows.entries()].sort((a, b) => b[0] - a[0])) {
      lines.push(parts.join(' ').replace(/\s+/g, ' ').trim())
    }
  }

  return parseCriteriosFromLines(lines)
}
