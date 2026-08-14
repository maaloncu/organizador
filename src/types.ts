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

// Tarjeta creada al importar un PDF (guía docente o calendario académico).
// No toca la Tabla — el usuario la vincula a una asignatura poniéndole el
// mismo nombre (ver SubjectCards.tsx).
export interface CardItem {
  id: string
  tipo: 'entrega' | 'clase'
  titulo: string
  fecha: string // ISO yyyy-mm-dd, puede quedar vacía (el usuario la rellena)
  hora: string // HH:MM, opcional
  peso: number // %, solo relevante si tipo === 'entrega'
  nota: string // 0-10, vacío = sin calificar todavía. Solo entrega.
  notaMinima: string // 0-10, vacío = sin mínima exigida. Solo entrega.
}

export interface SubjectCard {
  id: string
  nombre: string
  items: CardItem[]
}

export const emptyCardItem = (tipo: CardItem['tipo']): CardItem => ({
  id: crypto.randomUUID(),
  tipo,
  titulo: '',
  fecha: '',
  hora: '',
  peso: 0,
  nota: '',
  notaMinima: '',
})
