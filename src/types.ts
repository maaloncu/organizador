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
