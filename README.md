# 🎓 No Puc Mès

**No Puc Mès** ("no puedo más", en catalán) es un organizador para estudiantes: horario, criterios de evaluación, entregas y calendario, todo en un sitio — con importación automática desde guías docentes y calendarios académicos en PDF, para que no tengas que teclearlo todo a mano.

Funciona en el navegador y también como app de escritorio para Windows.

---

## 📥 Instalación

### Windows (recomendado si no eres desarrollador)

1. Ve a la pestaña **[Releases](../../releases)** del repositorio.
2. Descarga el instalador `.msi` o `.exe` de la última versión.
3. Ejecútalo — no necesitas instalar Node, Rust ni nada más.

> Si no ves ninguna Release todavía, alguien tiene que publicar una: en el repositorio, pestaña **Actions** → workflow **"Release Windows installer"** → **Run workflow**. Tarda unos minutos en compilar.

### Desde el navegador (cualquier sistema operativo)

Solo necesitas [Node.js](https://nodejs.org) instalado.

```bash
git clone <url-del-repositorio>
cd no-puc-mes
npm install
npm run dev
```

Abre `http://localhost:5173` en el navegador. Tus datos se guardan solos en ese navegador (no hace falta cuenta ni internet).

---

## 📖 Guía de uso

### 🏠 Inicio

La pantalla de bienvenida: cuántas asignaturas tienes, cuándo es tu próxima entrega o clase, y una lista de lo que se te viene encima ordenada por fecha, con un aviso de color (🔴 urgente, 🟡 esta semana, ⚪ más adelante).

### 📋 Tabla

El horario y los criterios de evaluación, como un Excel. Haz clic en cualquier celda para editarla.

- **+ Añadir asignatura**: fila nueva vacía.
- **✕**: elimina la fila.
- **🔍 Buscar**: filtra por nombre de asignatura si tienes muchas.
- Columna **Entrega**: la fecha límite de ese criterio — aparece marcada en el Calendario automáticamente.

### 📅 Calendario

- **Semana**: tu horario de clases recurrente, día y hora.
- **Mes**: un calendario real, con navegación entre meses (y un botón "hoy" para volver rápido). Muestra las clases del día, las entregas (📌) y las sesiones importadas de un PDF (📖).

### 🗂️ Tarjetas

Una ficha por asignatura — solo el nombre, a modo de acceso rápido. Haz clic en una para ver (y editar) todo su detalle: horario, criterios de evaluación y sesiones de clase.

**Importar PDF** (botones arriba de esta pestaña):

- **📄 Importar guía docente**: sube el PDF de la guía docente de una asignatura. Si detecta una tabla de evaluación (criterio + peso %), la añade automáticamente.
- **📅 Importar calendario**: sube un PDF con fechas de clases/sesiones (listados de lecciones, programas de clases teóricas...). Las sesiones detectadas van directas al Calendario.

En ambos casos, la asignatura se identifica por el nombre del archivo — si no existe todavía en la Tabla, se crea sola. No hace falta vincular nada a mano.

> Los PDFs muy irregulares (por ejemplo, calendarios de rotación con códigos en vez de texto) no se detectan bien — en esos casos, mejor rellenar la Tabla o la Tarjeta a mano.

### Exportar / Importar

Arriba a la derecha: **↓ Exportar** descarga una copia de todos tus datos en un archivo JSON (por si cambias de ordenador o quieres tener una copia de seguridad). **↑ Importar** carga un archivo así — sustituye los datos actuales.

### 🌙 Modo oscuro

El botón de sol/luna arriba a la derecha cambia el tema. Se recuerda para la próxima vez que abras la app.

---

## 🛠️ Para desarrolladores

### Stack

React + TypeScript + Vite + Tailwind CSS v4 + TanStack Table v8 + pdfjs-dist. Escritorio con [Tauri](https://tauri.app) v2.

### Comandos

```bash
npm run dev     # servidor local
npm run build   # type-check + build de producción
npm run test    # self-checks de src/lib
npm run lint    # oxlint
```

### Compilar el instalador de Windows en local

Requiere [Rust](https://rustup.rs/) instalado.

```bash
npm run tauri build   # genera el instalador en src-tauri/target/release/bundle/
npm run tauri dev     # ventana de escritorio en modo desarrollo
```

En GitHub, cada tag `vX.Y.Z` (o un lanzamiento manual desde Actions) dispara [`.github/workflows/release-windows.yml`](.github/workflows/release-windows.yml), que compila el instalador en un runner de Windows y lo publica como Release en borrador.

### Estado del proyecto

- [x] Grid editable de asignaturas (horario, criterio, peso)
- [x] Importar PDF de guía docente → tabla de evaluación
- [x] Calendario semanal/mensual con clases y entregas
- [x] Persistencia (localStorage) y exportar/importar JSON
- [x] Instalador de escritorio para Windows (Tauri)
- [x] Tarjetas por asignatura + import de guías/calendarios PDF directo al Calendario
- [x] Rediseño visual, modo oscuro, buscador, panel de Inicio con próximas entregas
