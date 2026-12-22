const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const { pool, testConnection } = require("./db");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.resolve(__dirname, "../../frontend/public");

const mimeTypes = {
  ".html": "text/html; charset=UTF-8",
  ".css": "text/css; charset=UTF-8",
  ".js": "application/javascript; charset=UTF-8",
  ".json": "application/json; charset=UTF-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, data, extraHeaders = {}) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=UTF-8", ...extraHeaders });
  res.end(JSON.stringify(data, null, 2));
}

const SPANISH_COUNTRIES = new Set([
  "MX", "ES", "AR", "CO", "CL", "PE", "VE", "EC", "GT", "CU",
  "BO", "DO", "HN", "PY", "SV", "NI", "CR", "PA", "UY", "PR", "GQ"
]);

function detectRequestLocale(req, url) {
  const queryLang = url && url.searchParams ? url.searchParams.get("lang") : null;
  const rawCountry = req.headers["cf-ipcountry"] || req.headers["x-country-code"] || "";
  const country = String(rawCountry).trim().toUpperCase();
  const validCountry = /^[A-Z]{2}$/.test(country) && country !== "XX" && country !== "T1" ? country : null;

  if (queryLang === "es" || queryLang === "en") {
    return { lang: queryLang, country: validCountry, source: "query" };
  }

  if (validCountry) {
    return {
      lang: SPANISH_COUNTRIES.has(validCountry) ? "es" : "en",
      country: validCountry,
      source: "geo"
    };
  }

  const acceptLang = String(req.headers["accept-language"] || "").toLowerCase();
  if (acceptLang) {
    const primary = acceptLang.split(",")[0].trim();
    if (primary.startsWith("es")) {
      return { lang: "es", country: null, source: "accept-language" };
    }
    if (primary) {
      return { lang: "en", country: null, source: "accept-language" };
    }
  }

  return { lang: "es", country: null, source: "default" };
}

function readJsonBody(req, maxBytes = 16384) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let bytes = 0;

    req.on("data", (chunk) => {
      bytes += chunk.length;
      if (bytes > maxBytes) {
        reject(Object.assign(new Error("Cuerpo JSON demasiado grande"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      raw += chunk.toString("utf8");
    });

    req.on("end", () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error("JSON inválido en la solicitud"), { statusCode: 400 }));
      }
    });

    req.on("error", reject);
  });
}

function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

async function handleApiRequest(req, res, url) {
  const { pathname, searchParams } = url;
  const method = (req.method || "GET").toUpperCase();

  if (pathname === "/api/locale" && method === "GET") {
    const locale = detectRequestLocale(req, url);
    sendJson(res, 200, locale, { Vary: "CF-IPCountry, Accept-Language" });
    return true;
  }

  if (pathname === "/api/tecnologias" && method === "GET") {
    const isEn = searchParams.get("lang") === "en";
    if (isEn) {
      sendJson(res, 200, {
        topic: "Full-Stack Sample",
        frontend: ["HTML5", "CSS3", "JavaScript", "Bootstrap 5", "SweetAlert2"],
        backend: ["Node.js", "MySQL / MariaDB"],
        practice: "Connect frontend, backend, and relational database with real SQL queries"
      });
      return true;
    }

    sendJson(res, 200, {
      tema: "Stack de ejemplo",
      frontend: ["HTML5", "CSS3", "JavaScript", "Bootstrap 5", "SweetAlert2"],
      backend: ["Node.js", "MySQL / MariaDB"],
      practica: "Conectar frontend, backend y base de datos con consultas reales"
    });
    return true;
  }

  if (pathname === "/api/db/health" && method === "GET") {
    try {
      await testConnection();
      sendJson(res, 200, {
        status: "ok",
        message: "Conexión a MySQL / MariaDB exitosa",
        database: process.env.DB_NAME || "plataforma_cursos"
      });
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudo conectar a MySQL / MariaDB",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/resumen" && method === "GET") {
    try {
      const [[cursosStats]] = await pool.query(
        `SELECT
           COUNT(*) AS total_cursos,
           SUM(CASE WHEN estado = 'publicado' THEN 1 ELSE 0 END) AS cursos_publicados
         FROM cursos`
      );
      const [[estudiantesStats]] = await pool.query(
        `SELECT COUNT(*) AS total_estudiantes
         FROM usuarios
         WHERE id_rol = 3`
      );
      const [[matriculasStats]] = await pool.query(
        `SELECT
           COUNT(*) AS total_matriculas,
           ROUND(COALESCE(AVG(progreso_porcentaje), 0), 2) AS progreso_promedio
         FROM matriculas`
      );
      const [[pagosStats]] = await pool.query(
        `SELECT
           ROUND(COALESCE(SUM(monto), 0), 2) AS ingresos_aprobados,
           COUNT(*) AS total_pagos_aprobados
         FROM pagos
         WHERE estado = 'aprobado'`
      );

      sendJson(res, 200, {
        total_cursos: Number(cursosStats.total_cursos || 0),
        cursos_publicados: Number(cursosStats.cursos_publicados || 0),
        total_estudiantes: Number(estudiantesStats.total_estudiantes || 0),
        total_matriculas: Number(matriculasStats.total_matriculas || 0),
        progreso_promedio: Number(matriculasStats.progreso_promedio || 0),
        ingresos_aprobados: Number(pagosStats.ingresos_aprobados || 0),
        total_pagos_aprobados: Number(pagosStats.total_pagos_aprobados || 0)
      });
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudo obtener el resumen de la base de datos",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/catalogo" && method === "GET") {
    try {
      const [estudiantes] = await pool.query(
        `SELECT id_usuario, CONCAT(nombre, ' ', apellido) AS nombre_completo, email, estado
         FROM usuarios
         WHERE id_rol = 3
         ORDER BY id_usuario`
      );
      const [cursos] = await pool.query(
        `SELECT id_curso, titulo, nivel, precio, estado
         FROM cursos
         ORDER BY id_curso`
      );
      const [matriculas] = await pool.query(
        `SELECT
           m.id_matricula,
           m.id_usuario,
           CONCAT(u.nombre, ' ', u.apellido) AS estudiante,
           m.id_curso,
           c.titulo AS curso,
           m.estado,
           m.progreso_porcentaje,
           m.fecha_matricula
         FROM matriculas m
         JOIN usuarios u ON u.id_usuario = m.id_usuario
         JOIN cursos c ON c.id_curso = m.id_curso
         ORDER BY m.id_matricula`
      );

      sendJson(res, 200, { estudiantes, cursos, matriculas });
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudo consultar el catálogo relacional",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/curso-detalle" && method === "GET") {
    const idCurso = parsePositiveInt(searchParams.get("id"));
    if (!idCurso) {
      sendJson(res, 400, {
        status: "error",
        message: "Parámetro 'id' de curso inválido"
      });
      return true;
    }

    try {
      const [cursos] = await pool.query(
        `SELECT
           c.id_curso,
           c.titulo,
           c.descripcion,
           c.nivel,
           c.precio,
           c.estado,
           cat.nombre AS categoria,
           CONCAT(u.nombre, ' ', u.apellido) AS instructor
         FROM cursos c
         JOIN categorias cat ON cat.id_categoria = c.id_categoria
         JOIN usuarios u ON u.id_usuario = c.id_instructor
         WHERE c.id_curso = ?`,
        [idCurso]
      );

      if (cursos.length === 0) {
        sendJson(res, 404, {
          status: "error",
          message: `No existe el curso con id ${idCurso}`
        });
        return true;
      }

      const [modulos] = await pool.query(
        `SELECT id_modulo, titulo, orden, descripcion
         FROM modulos
         WHERE id_curso = ?
         ORDER BY orden, id_modulo`,
        [idCurso]
      );

      const [lecciones] = await pool.query(
        `SELECT l.id_leccion, l.id_modulo, l.titulo, l.tipo, l.duracion_minutos, l.orden, l.es_gratis
         FROM lecciones l
         JOIN modulos m ON m.id_modulo = l.id_modulo
         WHERE m.id_curso = ?
         ORDER BY l.id_modulo, l.orden, l.id_leccion`,
        [idCurso]
      );

      const leccionesByModulo = new Map();
      for (const l of lecciones) {
        if (!leccionesByModulo.has(l.id_modulo)) {
          leccionesByModulo.set(l.id_modulo, []);
        }
        leccionesByModulo.get(l.id_modulo).push(l);
      }

      sendJson(res, 200, {
        curso: cursos[0],
        modulos: modulos.map((m) => ({
          ...m,
          lecciones: leccionesByModulo.get(m.id_modulo) || []
        }))
      });
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudo consultar el detalle del curso",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/cursos" && method === "GET") {
    try {
      const [rows] = await pool.query(
        `SELECT
           id_curso,
           titulo,
           nivel,
           precio,
           estado,
           instructor,
           categoria,
           total_matriculas,
           progreso_promedio,
           ingresos_aprobados
         FROM vw_resumen_cursos
         ORDER BY id_curso`
      );

      sendJson(res, 200, rows);
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudieron consultar los cursos",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/estudiantes-top" && method === "GET") {
    try {
      const [rows] = await pool.query(
        `SELECT
           u.id_usuario,
           CONCAT(u.nombre, ' ', u.apellido) AS estudiante,
           c.titulo AS curso,
           m.progreso_porcentaje
         FROM matriculas m
         JOIN usuarios u ON u.id_usuario = m.id_usuario
         JOIN cursos c ON c.id_curso = m.id_curso
         WHERE u.id_rol = 3
         ORDER BY m.progreso_porcentaje DESC`
      );

      sendJson(res, 200, rows);
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudieron consultar los estudiantes",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/ingresos" && method === "GET") {
    try {
      const [rows] = await pool.query(
        `SELECT
           ROUND(COALESCE(SUM(monto), 0), 2) AS ingresos_aprobados,
           COUNT(*) AS total_pagos_aprobados
         FROM pagos
         WHERE estado = 'aprobado'`
      );

      sendJson(res, 200, rows[0]);
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudieron consultar los ingresos",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/matricular" && method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      sendJson(res, error.statusCode || 400, { status: "error", message: error.message });
      return true;
    }

    const idUsuario = parsePositiveInt(body.id_usuario);
    const idCurso = parsePositiveInt(body.id_curso);
    if (!idUsuario || !idCurso) {
      sendJson(res, 400, {
        status: "error",
        message: "Debes enviar id_usuario e id_curso válidos"
      });
      return true;
    }

    try {
      await pool.query("CALL sp_matricular_usuario(?, ?)", [idUsuario, idCurso]);
      const [created] = await pool.query(
        `SELECT
           m.id_matricula,
           m.id_usuario,
           CONCAT(u.nombre, ' ', u.apellido) AS estudiante,
           m.id_curso,
           c.titulo AS curso,
           m.estado,
           m.progreso_porcentaje,
           m.fecha_matricula
         FROM matriculas m
         JOIN usuarios u ON u.id_usuario = m.id_usuario
         JOIN cursos c ON c.id_curso = m.id_curso
         WHERE m.id_usuario = ? AND m.id_curso = ?
         LIMIT 1`,
        [idUsuario, idCurso]
      );

      sendJson(res, 201, {
        status: "ok",
        message: "Matrícula creada mediante sp_matricular_usuario",
        sql: `CALL sp_matricular_usuario(${idUsuario}, ${idCurso});`,
        matricula: created[0] || null
      });
    } catch (error) {
      const isDuplicate = error.code === "ER_DUP_ENTRY" || error.errno === 1062;
      const isSignal = error.sqlState === "45000";
      const status = isDuplicate ? 409 : isSignal ? 400 : 500;
      sendJson(res, status, {
        status: "error",
        code: error.code || error.sqlState || "DB_ERROR",
        message: isDuplicate
          ? "El estudiante ya está matriculado en ese curso (uq_matricula_usuario_curso)."
          : error.sqlMessage || error.message,
        sql: `CALL sp_matricular_usuario(${idUsuario}, ${idCurso});`
      });
    }

    return true;
  }

  if (pathname === "/api/db/progreso" && method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      sendJson(res, error.statusCode || 400, { status: "error", message: error.message });
      return true;
    }

    const idMatricula = parsePositiveInt(body.id_matricula);
    const progreso = Number(body.progreso_porcentaje);

    if (!idMatricula || !Number.isFinite(progreso) || progreso < 0 || progreso > 100) {
      sendJson(res, 400, {
        status: "error",
        message: "Debes enviar id_matricula válido y progreso_porcentaje entre 0 y 100"
      });
      return true;
    }

    const progresoRedondeado = Math.round(progreso * 100) / 100;

    try {
      const [result] = await pool.query(
        `UPDATE matriculas
         SET progreso_porcentaje = ?,
             estado = CASE WHEN ? >= 100 THEN 'finalizada' ELSE 'activa' END
         WHERE id_matricula = ?`,
        [progresoRedondeado, progresoRedondeado, idMatricula]
      );

      if (result.affectedRows === 0) {
        sendJson(res, 404, {
          status: "error",
          message: `No existe la matrícula con id ${idMatricula}`
        });
        return true;
      }

      const [updated] = await pool.query(
        `SELECT
           m.id_matricula,
           CONCAT(u.nombre, ' ', u.apellido) AS estudiante,
           c.titulo AS curso,
           m.estado,
           m.progreso_porcentaje
         FROM matriculas m
         JOIN usuarios u ON u.id_usuario = m.id_usuario
         JOIN cursos c ON c.id_curso = m.id_curso
         WHERE m.id_matricula = ?`,
        [idMatricula]
      );

      sendJson(res, 200, {
        status: "ok",
        message: "Progreso actualizado correctamente",
        matricula: updated[0] || null
      });
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudo actualizar el progreso",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/matricula" && method === "DELETE") {
    const idMatricula = parsePositiveInt(searchParams.get("id"));
    if (!idMatricula) {
      sendJson(res, 400, {
        status: "error",
        message: "Parámetro 'id' de matrícula inválido"
      });
      return true;
    }

    if (idMatricula <= 3) {
      sendJson(res, 403, {
        status: "error",
        message: "Las matrículas iniciales de demostración (ID 1–3) están protegidas."
      });
      return true;
    }

    try {
      const [result] = await pool.query("DELETE FROM matriculas WHERE id_matricula = ?", [idMatricula]);
      if (result.affectedRows === 0) {
        sendJson(res, 404, {
          status: "error",
          message: `No existe la matrícula con id ${idMatricula}`
        });
        return true;
      }

      sendJson(res, 200, {
        status: "ok",
        message: `Matrícula demo #${idMatricula} eliminada correctamente`
      });
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudo eliminar la matrícula",
        detail: error.message
      });
    }

    return true;
  }

  return false;
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === "ENOENT") {
        sendJson(res, 404, { error: "Archivo no encontrado" });
        return;
      }

      sendJson(res, 500, { error: "Error interno al leer el archivo" });
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[extension] || "application/octet-stream";

    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const requestUrl = req.url || "/";
  const url = new URL(requestUrl, `http://${req.headers.host || "localhost"}`);

  if (url.pathname.startsWith("/api/")) {
    const handled = await handleApiRequest(req, res, url);
    if (!handled) {
      sendJson(res, 404, { error: "Endpoint no encontrado" });
    }

    return;
  }

  const safePath = url.pathname === "/" ? "/index.html" : url.pathname;
  const normalizedPath = path.normalize(safePath).replace(/^([.][.][/\\])+/, "");
  const fullPath = path.join(PUBLIC_DIR, normalizedPath);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { error: "Acceso denegado" });
    return;
  }

  serveFile(res, fullPath);
});

server.listen(PORT, () => {
  console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
});
