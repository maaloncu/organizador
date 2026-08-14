import { useState, type Dispatch, type SetStateAction } from 'react'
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
    table.options.meta?.updateData(row.index, column.id, isNumber ? Number(value) || 0 : value)
  }

  return (
    <input
      type={isNumber ? 'number' : isDate ? 'date' : 'text'}
      className="w-full h-full px-2 py-1 bg-transparent outline-none focus:bg-white focus:ring-2 focus:ring-blue-400 rounded"
      value={value as string | number}
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
    />
  )
}

function DiaCell({ getValue, row, column, table }: CellContext<Subject, any>) {
  return (
    <select
      className="w-full h-full px-2 py-1 bg-transparent outline-none focus:bg-white focus:ring-2 focus:ring-blue-400 rounded"
      value={getValue() as string}
      onChange={(e) => table.options.meta?.updateData(row.index, column.id, e.target.value)}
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
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    meta: {
      updateData: (rowIndex: number, columnId: string, value: unknown) => {
        setData((old) =>
          old.map((row, index) => (index === rowIndex ? { ...row, [columnId]: value } : row)),
        )
      },
    },
  })

  const addRow = () => setData((old) => [...old, emptyRow()])
  const deleteRow = (id: string) => setData((old) => old.filter((r) => r.id !== id))

  const totalPeso = data.reduce((sum, r) => sum + (Number(r.peso) || 0), 0)

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-gray-300 rounded-lg bg-white shadow-sm">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-gray-200">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    className="border border-gray-300 px-2 py-2 text-left font-medium text-gray-700"
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
                <th className="border border-gray-300 px-2 py-2 w-10" />
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="even:bg-gray-50 hover:bg-blue-50">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="border border-gray-300 p-0">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
                <td className="border border-gray-300 text-center">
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
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <button
          onClick={addRow}
          className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
        >
          + Añadir asignatura
        </button>
        <span className={`text-sm font-medium ${totalPeso === 100 ? 'text-green-600' : 'text-amber-600'}`}>
          Peso total: {totalPeso}%
        </span>
      </div>
    </div>
  )
}
