import '@tanstack/react-table'

declare module '@tanstack/react-table' {
  interface TableMeta<TData> {
    updateData: (id: string, columnId: string, value: unknown) => void
  }
}
