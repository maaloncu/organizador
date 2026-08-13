export interface Subject {
  id: string
  nombre: string
  dia: string
  horaInicio: string
  horaFin: string
  profesor: string
  criterio: string
  peso: number // %
}

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const
