# Organizador Universitario

Organizador de asignaturas tipo Excel: horario de clases, criterios de evaluación y pesos, con importación automática desde guías docentes en PDF.

## Estado

- [x] Hito 1 — Grid editable (asignatura, día, horario, profesor, criterio, peso)
- [x] Hito 2 — Importar PDF de guía docente y extraer tabla de evaluación
- [ ] Hito 3 — Vista calendario semanal/mensual
- [ ] Hito 4 — Persistencia (localStorage) y exportar/importar JSON
- [ ] Hito 5 — Instalador de escritorio para Windows (Tauri)

## Uso

```bash
npm install
npm run dev       # http://localhost:5173
```

- Edita las celdas de la tabla haciendo clic sobre ellas.
- **+ Añadir asignatura**: nueva fila vacía.
- **✕**: elimina la fila.
- **Importar PDF**: sube una guía docente; si detecta una tabla de evaluación (criterio + peso %), añade filas al grid automáticamente.

## Stack

React + TypeScript + Vite + Tailwind CSS v4 + TanStack Table v8 + pdfjs-dist.

## Desarrollo

```bash
npm run build   # type-check + build de producción
npm run lint     # oxlint
```

## Windows

Por ahora la app corre como web local (`npm run dev`). Un instalador nativo de Windows (Tauri) está planificado para el Hito 5, una vez cerradas las funciones principales.
