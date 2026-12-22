<p align="center">
  <img src="./docs/banner.svg" alt="Tecnologías Web — Guía Práctica Full-Stack" width="100%" />
</p>

<p align="center">
  <a href="./README.md">English</a> &nbsp;·&nbsp; <strong>Español</strong>
</p>

<p align="center">
  <a href="https://tecnologiasweb.lalolab.dev" target="_blank">
    <img src="https://img.shields.io/badge/Demo_en_Vivo-tecnologiasweb.lalolab.dev-D4E6DC?style=flat-square&labelColor=23272D&logo=cloudflare&logoColor=FAF8F5" alt="Demo en vivo: tecnologiasweb.lalolab.dev" />
  </a>
  <img src="https://img.shields.io/badge/HTML5_y_CSS3-Bootstrap_5-F4E9CA?style=flat-square&labelColor=23272D&logo=html5&logoColor=FAF8F5" alt="HTML5, CSS3 y Bootstrap 5" />
  <img src="https://img.shields.io/badge/Backend-Node.js_18%2B-D4E6DC?style=flat-square&labelColor=23272D&logo=nodedotjs&logoColor=FAF8F5" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/Base_de_Datos-MySQL_%2F_MariaDB-D5E6F3?style=flat-square&labelColor=23272D&logo=mysql&logoColor=FAF8F5" alt="MySQL / MariaDB" />
  <img src="https://img.shields.io/badge/Licencia-MIT-DCDCF4?style=flat-square&labelColor=23272D" alt="Licencia MIT" />
</p>

<p align="center">
  <strong>Tecnologías Web</strong> (<code>Tecnologias</code>) es una guía práctica progresiva pensada para aprender paso a paso desde HTML5, CSS3, Bootstrap 5 y SweetAlert2 hasta la integración real de un servidor <strong>Node.js + MySQL 8</strong>.
</p>

<p align="center">
  <img src="./docs/section-divider.svg" alt="" width="100%" />
</p>

## Ruta recomendada de estudio

1. [00 · Introducción al desarrollo web](./docs/00-introduccion/README.md) — Cómo se conectan cliente, servidor y HTTP.
2. [01 · HTML5 y CSS3](./docs/01-html-css/README.md) — Estructura semántica y diseño visual.
3. [02 · Frameworks Frontend](./docs/02-frontend-frameworks/README.md) — Interfaces responsivas con **Bootstrap 5** y alertas modernas con **SweetAlert2**.
4. [03 · Backend con Node.js](./docs/03-backend-nodejs/README.md) — Servidor de estáticos y endpoints JSON.
5. [04 · Base de datos relacional (`MySQL`)](./docs/04-base-datos/ejemplo_mysql_plataforma_cursos.sql) — Script SQL y pool con `mysql2/promise`.
6. Abre [`frontend/public/index.html`](./frontend/public/index.html) para explorar los accesos directos interactivos.

<p align="center">
  <img src="./docs/section-divider.svg" alt="" width="100%" />
</p>

## Qué incluye la demo

- Servidor Node.js que sirve los archivos de `frontend/public`
- Endpoint JSON en `/api/tecnologias`
- Conexión a MySQL usando pool (`mysql2/promise`) con endpoint de salud `/api/db/health`
- Endpoints de métricas (`/api/db/cursos`) y ranking (`/api/db/estudiantes-top`)
- Guías interactivas de **HTML5**, **Bootstrap 5**, **SweetAlert2** y **MySQL**

<p align="center">
  <img src="./docs/section-divider.svg" alt="" width="100%" />
</p>

## Requisitos e instalación

- **Node.js 18 o superior**
- **MySQL 8 o superior**
- **Git**

```bash
git clone https://github.com/Eduardomqz21/Tecnologias.git
cd Tecnologias
npm install
copy .env.example .env   # Configura PORT, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD y DB_NAME
```

1. Importa la base de datos automáticamente con `npm run db:setup` (o pasando credenciales admin: `DB_ADMIN_USER=root DB_ADMIN_PASSWORD=... npm run db:setup`) — o ejecuta [`docs/04-base-datos/ejemplo_mysql_plataforma_cursos.sql`](./docs/04-base-datos/ejemplo_mysql_plataforma_cursos.sql) en MySQL / MariaDB.
2. Inicia el servidor:
   ```bash
   npm start
   ```
   Abre **`http://localhost:3000`** (o usa otro puerto en PowerShell con `$env:PORT=3001; npm start`).

<p align="center">
  <img src="./docs/section-divider.svg" alt="" width="100%" />
</p>

## Estructura del proyecto

```text
Tecnologias/
├── backend/
│   └── src/
│       └── server.js              # Servidor Node.js y endpoints MySQL
├── frontend/
│   └── public/                    # Guías interactivas HTML5, Bootstrap y SweetAlert2
├── docs/
│   ├── 00-introduccion/
│   ├── 01-html-css/
│   ├── 02-frontend-frameworks/
│   ├── 03-backend-nodejs/
│   ├── 04-base-datos/             # Script de base de datos MySQL
│   ├── banner.svg                 # Banner del proyecto
│   └── section-divider.svg
├── .env.example
├── package.json
└── LICENSE                        # Licencia MIT
```

## Licencia

Distribuido bajo la **Licencia MIT** — consulta [LICENSE](./LICENSE).

---

<p align="center">
  <sub>Creado por <strong>Eduardo Parra Márquez</strong> (<a href="https://github.com/Eduardomqz21">@Eduardomqz21</a>) · <a href="https://www.lalolab.dev">www.lalolab.dev</a> · <a href="https://www.linkedin.com/in/eduardo-isaias-parra-m%C3%A1rquez-532667456">LinkedIn</a> · <a href="mailto:edy21_@outlook.com">edy21_@outlook.com</a></sub>
</p>
