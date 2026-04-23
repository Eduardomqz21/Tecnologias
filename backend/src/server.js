const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
require("dotenv").config();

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
  ".svg": "image/svg+xml"
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=UTF-8" });
  res.end(JSON.stringify(data, null, 2));
}

async function handleApiRequest(req, res, pathname) {
  if (pathname === "/api/tecnologias") {
    sendJson(res, 200, {
      tema: "Stack de ejemplo",
      frontend: ["HTML", "CSS", "JavaScript", "Bootstrap"],
      backend: ["Node.js", "MySQL"],
      practica: "Conectar frontend, backend y base de datos con consultas reales"
    });
    return true;
  }

  if (pathname === "/api/db/health") {
    try {
      await testConnection();
      sendJson(res, 200, {
        status: "ok",
        message: "Conexion a MySQL exitosa"
      });
    } catch (error) {
      sendJson(res, 500, {
        status: "error",
        message: "No se pudo conectar a MySQL",
        detail: error.message
      });
    }

    return true;
  }

  if (pathname === "/api/db/cursos") {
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

  if (pathname === "/api/db/estudiantes-top") {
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

  if (pathname === "/api/db/ingresos") {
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
    const handled = await handleApiRequest(req, res, url.pathname);
    if (!handled) {
      sendJson(res, 404, { error: "Endpoint no encontrado" });
    }

    return;
  }

  const safePath = requestUrl === "/" ? "/index.html" : requestUrl;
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
