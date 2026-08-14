export interface GradeableItem {
  peso: number
  nota: string
  notaMinima: string
}

export type GradeEstado = 'sin-datos' | 'suspenso' | 'aprobado' | 'notable'

export interface GradeResult {
  nota: number | null // media ponderada de lo calificado, null si nada tiene nota aún
  pesoCalificado: number // % del peso total que ya tiene nota puesta
  bajoMinima: boolean // algún criterio con mínima exigida no la alcanza
  estado: GradeEstado
}

// Media ponderada por peso de los criterios ya calificados. Si ninguno tiene
// peso puesto, cae a media simple. Un criterio por debajo de su nota mínima
// fuerza "suspenso" aunque la media dé más de 5 (regla típica: "si no llegas
// al mínimo del examen, no aprueba la media").
export function calcularNota(items: GradeableItem[]): GradeResult {
  const calificados = items.filter((it) => it.nota.trim() !== '' && !Number.isNaN(Number(it.nota)))
  const pesoTotal = items.reduce((s, it) => s + (Number(it.peso) || 0), 0)
  const pesoCalificado = calificados.reduce((s, it) => s + (Number(it.peso) || 0), 0)
  const bajoMinima = items.some((it) => {
    if (it.nota.trim() === '' || it.notaMinima.trim() === '') return false
    return Number(it.nota) < Number(it.notaMinima)
  })

  if (calificados.length === 0) {
    return { nota: null, pesoCalificado: 0, bajoMinima, estado: bajoMinima ? 'suspenso' : 'sin-datos' }
  }

  const pesoCalificadoSum = calificados.reduce((s, it) => s + (Number(it.peso) || 0), 0)
  const media =
    pesoTotal > 0 && pesoCalificadoSum > 0
      ? calificados.reduce((s, it) => s + Number(it.nota) * (Number(it.peso) || 0), 0) / pesoCalificadoSum
      : calificados.reduce((s, it) => s + Number(it.nota), 0) / calificados.length
  const nota = Math.round(media * 100) / 100

  const estado: GradeEstado = bajoMinima || nota < 5 ? 'suspenso' : nota < 7 ? 'aprobado' : 'notable'
  return { nota, pesoCalificado, bajoMinima, estado }
}

export const ESTADO_COLOR: Record<GradeEstado, string> = {
  'sin-datos': 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400',
  suspenso: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  aprobado: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  notable: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
}

export const ESTADO_DOT: Record<GradeEstado, string> = {
  'sin-datos': 'bg-gray-300 dark:bg-gray-600',
  suspenso: 'bg-red-500',
  aprobado: 'bg-amber-500',
  notable: 'bg-emerald-500',
}
