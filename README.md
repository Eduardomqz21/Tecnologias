<p align="center">
  <img src="./docs/banner.svg" alt="Web Technologies — Hands-on Full-Stack Curriculum" width="100%" />
</p>

<p align="center">
  <strong>English</strong> &nbsp;·&nbsp; <a href="./README.es.md">Español</a>
</p>

<p align="center">
  <a href="https://tecnologiasweb.lalolab.dev" target="_blank">
    <img src="https://img.shields.io/badge/Live_Demo-tecnologiasweb.lalolab.dev-D4E6DC?style=flat-square&labelColor=23272D&logo=cloudflare&logoColor=FAF8F5" alt="Live Demo: tecnologiasweb.lalolab.dev" />
  </a>
  <img src="https://img.shields.io/badge/HTML5_%26_CSS3-Bootstrap_5-F4E9CA?style=flat-square&labelColor=23272D&logo=html5&logoColor=FAF8F5" alt="HTML5, CSS3 & Bootstrap 5" />
  <img src="https://img.shields.io/badge/Backend-Node.js_18%2B-D4E6DC?style=flat-square&labelColor=23272D&logo=nodedotjs&logoColor=FAF8F5" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/Database-MySQL_%2F_MariaDB-D5E6F3?style=flat-square&labelColor=23272D&logo=mysql&logoColor=FAF8F5" alt="MySQL / MariaDB" />
  <img src="https://img.shields.io/badge/License-MIT-DCDCF4?style=flat-square&labelColor=23272D" alt="MIT License" />
</p>

<p align="center">
  <strong>Web Technologies</strong> (<code>Tecnologias</code>) is a progressive, beginner-friendly hands-on guide walking step by step from HTML5, CSS3, Bootstrap 5, and SweetAlert2 to a real <strong>Node.js + MySQL 8</strong> backend integration.
</p>

<p align="center">
  <img src="./docs/section-divider.svg" alt="" width="100%" />
</p>

## Learning Path

1. [00 · Introduction to Web Development](./docs/00-introduccion/README.md) — How client, server, and HTTP work together.
2. [01 · HTML5 & CSS3](./docs/01-html-css/README.md) — Semantic structure and visual layout fundamentals.
3. [02 · Frontend Frameworks](./docs/02-frontend-frameworks/README.md) — Responsive interfaces with **Bootstrap 5** and modern alerts with **SweetAlert2**.
4. [03 · Backend with Node.js](./docs/03-backend-nodejs/README.md) — Serving static assets and building JSON endpoints.
5. [04 · Relational Databases (`MySQL`)](./docs/04-base-datos/ejemplo_mysql_plataforma_cursos.sql) — Schema script and `mysql2/promise` connection pool.
6. Launch [`frontend/public/index.html`](./frontend/public/index.html) to explore the interactive demos.

<p align="center">
  <img src="./docs/section-divider.svg" alt="" width="100%" />
</p>

## Included Demo Capabilities

- Node.js HTTP server serving `frontend/public`
- JSON endpoint at `/api/tecnologias`
- Pooled MySQL connection (`mysql2/promise`) with `/api/db/health` check
- Course metrics endpoint (`/api/db/cursos`) and student ranking (`/api/db/estudiantes-top`)
- Interactive guides for **HTML5**, **Bootstrap 5**, **SweetAlert2**, and **MySQL**

<p align="center">
  <img src="./docs/section-divider.svg" alt="" width="100%" />
</p>

## Prerequisites & Setup

- **Node.js 18+**
- **MySQL 8+**
- **Git**

```bash
git clone https://github.com/Eduardomqz21/Tecnologias.git
cd Tecnologias
npm install
cp .env.example .env    # Configure PORT, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
```

1. Import the database automatically with `npm run db:setup` (or pass admin credentials: `DB_ADMIN_USER=root DB_ADMIN_PASSWORD=... npm run db:setup`) — or run [`docs/04-base-datos/ejemplo_mysql_plataforma_cursos.sql`](./docs/04-base-datos/ejemplo_mysql_plataforma_cursos.sql) directly in MySQL / MariaDB.
2. Start the server:
   ```bash
   npm start
   ```
   Open **`http://localhost:3000`** (or override port in PowerShell via `$env:PORT=3001; npm start`).

<p align="center">
  <img src="./docs/section-divider.svg" alt="" width="100%" />
</p>

## Project Structure

```text
Tecnologias/
├── backend/
│   └── src/
│       └── server.js              # Node.js server & MySQL API endpoints
├── frontend/
│   └── public/                    # Interactive HTML5, Bootstrap & SweetAlert2 pages
├── docs/
│   ├── 00-introduccion/
│   ├── 01-html-css/
│   ├── 02-frontend-frameworks/
│   ├── 03-backend-nodejs/
│   ├── 04-base-datos/             # MySQL schema script
│   ├── banner.svg                 # Project banner
│   └── section-divider.svg
├── .env.example
├── package.json
└── LICENSE                        # MIT License
```

## License

Distributed under the **MIT License** — see [LICENSE](./LICENSE).

---

<p align="center">
  <sub>Created by <strong>Eduardo Parra Márquez</strong> (<a href="https://github.com/Eduardomqz21">@Eduardomqz21</a>) · <a href="https://www.lalolab.dev">www.lalolab.dev</a> · <a href="https://www.linkedin.com/in/eduardo-isaias-parra-m%C3%A1rquez-532667456">LinkedIn</a> · <a href="mailto:edy21_@outlook.com">edy21_@outlook.com</a></sub>
</p>
