# Organizador Universitario

Organizador de asignaturas tipo Excel: horario de clases, criterios de evaluación y pesos, con importación automática desde guías docentes en PDF.

## Estado

- [x] Hito 1 — Grid editable (asignatura, día, horario, profesor, criterio, peso)
- [x] Hito 2 — Importar PDF de guía docente y extraer tabla de evaluación
- [x] Hito 3 — Vista calendario semanal/mensual con clases y entregas
- [x] Hito 4 — Persistencia (localStorage) y exportar/importar JSON
- [ ] Hito 5 — Instalador de escritorio para Windows (Tauri)

## Uso

```bash
npm install
npm run dev       # http://localhost:5173
```

- Pestaña **Tabla**: edita las celdas haciendo clic. **+ Añadir asignatura** crea una fila vacía, **✕** la elimina.
- **Importar PDF**: sube una guía docente; si detecta una tabla de evaluación (criterio + peso %), añade filas al grid automáticamente.
- Columna **Entrega**: fecha límite de esa fila (criterio de evaluación); aparece marcada en el calendario.
- Pestaña **Calendario**: vista **Semana** (horario recurrente por día/hora) y **Mes** (clases del día + entregas con 📌, con navegación entre meses).
- Los datos se guardan solos en el navegador (localStorage). **Exportar JSON** descarga una copia; **Importar JSON** la carga (sustituye los datos actuales).

## Stack

React + TypeScript + Vite + Tailwind CSS v4 + TanStack Table v8 + pdfjs-dist.

## Desarrollo

```bash
npm run build   # type-check + build de producción
npm run lint     # oxlint
```

## Windows

Por ahora la app corre como web local (`npm run dev`). Un instalador nativo de Windows (Tauri) está planificado para el Hito 5, una vez cerradas las funciones principales.
