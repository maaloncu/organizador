# Organizador Universitario

Organizador de asignaturas tipo Excel: horario de clases, criterios de evaluación y pesos, con importación automática desde guías docentes en PDF.

## Estado

- [x] Hito 1 — Grid editable (asignatura, día, horario, profesor, criterio, peso)
- [x] Hito 2 — Importar PDF de guía docente y extraer tabla de evaluación
- [x] Hito 3 — Vista calendario semanal/mensual con clases y entregas
- [x] Hito 4 — Persistencia (localStorage) y exportar/importar JSON
- [x] Hito 5 — Instalador de escritorio para Windows (Tauri)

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
npm run test    # self-checks de src/lib
npm run lint     # oxlint
```

## Windows

La app se empaqueta como escritorio con [Tauri](https://tauri.app) (`src-tauri/`).

- **Descargar**: cada tag `vX.Y.Z` dispara [`.github/workflows/release-windows.yml`](.github/workflows/release-windows.yml), que compila un instalador `.msi`/`.exe` en un runner de Windows y lo publica como GitHub Release (borrador). También se puede lanzar a mano desde la pestaña Actions ("Run workflow") sin necesidad de tag.
- **Instalar**: descarga el `.exe`/`.msi` de la Release y ejecútalo — no requiere Node ni Rust en la máquina del usuario final.
- **Compilar en local** (requiere [Rust](https://rustup.rs/) instalado, solo para desarrolladores):
  ```bash
  npm install
  npm run tauri build   # genera el instalador en src-tauri/target/release/bundle/
  npm run tauri dev     # ventana de escritorio en modo desarrollo
  ```
