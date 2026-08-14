import { useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  type CellContext,
} from '@tanstack/react-table'
import { DIAS, emptyRow, type Subject } from '../types'

// Editable text/number/date cell, commits on blur.
function EditableCell({ getValue, row, column, table }: CellContext<Subject, any>) {
  const initial = getValue()
  const [value, setValue] = useState(initial)
  const isNumber = column.id === 'peso'
  const isDate = column.id === 'fechaEntrega'

  const commit = () => {
    table.options.meta?.updateData(row.original.id, column.id, isNumber ? Number(value) || 0 : value)
  }

  return (
    <input
      type={isNumber ? 'number' : isDate ? 'date' : 'text'}
      className="w-full h-full px-2 py-1 bg-transparent outline-none focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-indigo-400 rounded text-gray-800 dark:text-gray-100"
      value={value as string | number}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
    />
  )
}

function DiaCell({ getValue, row, column, table }: CellContext<Subject, any>) {
  return (
    <select
      className="w-full h-full px-2 py-1 bg-transparent outline-none focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-indigo-400 rounded text-gray-800 dark:text-gray-100"
      value={getValue() as string}
      onChange={(e) => table.options.meta?.updateData(row.original.id, column.id, e.target.value)}
    >
      {DIAS.map((d) => (
        <option key={d} value={d}>
          {d}
        </option>
      ))}
    </select>
  )
}

const columnHelper = createColumnHelper<Subject>()

const columns = [
  columnHelper.accessor('nombre', { header: 'Asignatura', cell: EditableCell }),
  columnHelper.accessor('dia', { header: 'Día', cell: DiaCell }),
  columnHelper.accessor('horaInicio', { header: 'Hora inicio', cell: EditableCell }),
  columnHelper.accessor('horaFin', { header: 'Hora fin', cell: EditableCell }),
  columnHelper.accessor('profesor', { header: 'Profesor', cell: EditableCell }),
  columnHelper.accessor('criterio', { header: 'Criterio evaluación', cell: EditableCell }),
  columnHelper.accessor('peso', { header: 'Peso (%)', cell: EditableCell }),
  columnHelper.accessor('fechaEntrega', { header: 'Entrega', cell: EditableCell }),
]

interface SubjectGridProps {
  data: Subject[]
  setData: Dispatch<SetStateAction<Subject[]>>
}

export default function SubjectGrid({ data, setData }: SubjectGridProps) {
  const [filter, setFilter] = useState('')
  // Memoizado a propósito: TanStack Table espera una referencia de `data`
  // estable entre renders que no cambien filter/data; sin esto, cada
  // pulsación crea un array nuevo y la tabla re-computa como si todo hubiera
  // cambiado en cada tecla (visto en pruebas: cuelga/crashea el renderer).
  const filtered = useMemo(
    () => (filter ? data.filter((r) => r.nombre.toLowerCase().includes(filter.toLowerCase())) : data),
    [data, filter],
  )

  const table = useReactTable({
    data: filtered,
    columns,
    getCoreRowModel: getCoreRowModel(),
    meta: {
      updateData: (id: string, columnId: string, value: unknown) => {
        setData((old) => old.map((row) => (row.id === id ? { ...row, [columnId]: value } : row)))
      },
    },
  })

  const addRow = () => setData((old) => [...old, emptyRow()])
  const deleteRow = (id: string) => setData((old) => old.filter((r) => r.id !== id))

  const totalPeso = data.reduce((sum, r) => sum + (Number(r.peso) || 0), 0)

  return (
    <div className="space-y-3">
      <input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="🔍 Buscar asignatura…"
        className="w-full sm:w-72 px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 text-sm outline-none focus:ring-2 focus:ring-indigo-400"
      />

      <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 shadow-sm">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-gray-50 dark:bg-gray-900/60">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    className="border-b border-gray-200 dark:border-gray-700 px-2 py-2 text-left font-medium text-gray-600 dark:text-gray-300"
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
                <th className="border-b border-gray-200 dark:border-gray-700 px-2 py-2 w-10" />
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="even:bg-gray-50/60 dark:even:bg-gray-900/30 hover:bg-indigo-50 dark:hover:bg-indigo-950/40">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="border-b border-gray-100 dark:border-gray-700/60 p-0">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
                <td className="border-b border-gray-100 dark:border-gray-700/60 text-center">
                  <button
                    onClick={() => deleteRow(row.original.id)}
                    className="text-red-500 hover:text-red-700 px-2"
                    title="Eliminar fila"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
            {table.getRowModel().rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="text-center text-gray-400 dark:text-gray-500 py-6">
                  Sin resultados para "{filter}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <button
          onClick={addRow}
          className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium shadow-sm transition-colors"
        >
          + Añadir asignatura
        </button>
        <span
          className={`text-sm font-medium ${
            totalPeso === 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
          }`}
        >
          Peso total: {totalPeso}%
        </span>
      </div>
    </div>
  )
}
