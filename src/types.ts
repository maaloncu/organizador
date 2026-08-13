export interface Subject {
  id: string
  nombre: string
  dia: string
  horaInicio: string
  horaFin: string
  profesor: string
  criterio: string
  peso: number // %
  fechaEntrega: string // ISO yyyy-mm-dd, opcional
}

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const

export const emptyRow = (): Subject => ({
  id: crypto.randomUUID(),
  nombre: '',
  dia: DIAS[0],
  horaInicio: '',
  horaFin: '',
  profesor: '',
  criterio: '',
  peso: 0,
  fechaEntrega: '',
})
