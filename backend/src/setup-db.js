const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const SQL_FILE = path.resolve(
  __dirname,
  "../../docs/04-base-datos/ejemplo_mysql_plataforma_cursos.sql"
);

function parseSqlStatements(sqlContent) {
  const lines = sqlContent.split(/\r?\n/);
  let delimiter = ";";
  let buffer = "";
  const statements = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed || trimmed.startsWith("--")) {
      continue;
    }

    const delimMatch = trimmed.match(/^DELIMITER\s+(\S+)$/i);
    if (delimMatch) {
      delimiter = delimMatch[1];
      continue;
    }

    buffer += (buffer ? "\n" : "") + rawLine;

    if (trimmed.endsWith(delimiter)) {
      const stmt = buffer.trim().slice(0, -delimiter.length).trim();
      if (stmt) {
        statements.push(stmt);
      }
      buffer = "";
    }
  }

  const leftover = buffer.trim();
  if (leftover) {
    statements.push(leftover);
  }

  return statements;
}

function escapeId(value) {
  return String(value).replace(/`/g, "``");
}

function escapeSqlString(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

async function run() {
  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || 3306);
  const targetUser = process.env.DB_USER || "Prueba";
  const targetPassword = process.env.DB_PASSWORD || "";
  const targetDb = process.env.DB_NAME || "plataforma_cursos";

  const adminUser = process.env.DB_ADMIN_USER || "";
  const adminPassword = process.env.DB_ADMIN_PASSWORD || "";
  const usingAdmin = Boolean(adminUser);

  const connectUser = usingAdmin ? adminUser : targetUser;
  const connectPassword = usingAdmin ? adminPassword : targetPassword;

  console.log(`[db:setup] Conectando a ${host}:${port} como '${connectUser}'...`);

  let connection;
  try {
    connection = await mysql.createConnection({
      host,
      port,
      user: connectUser,
      password: connectPassword,
      multipleStatements: false
    });

    if (usingAdmin) {
      const safeDb = escapeId(targetDb);
      const safeUser = escapeSqlString(targetUser);
      const safePass = escapeSqlString(targetPassword);

      console.log(`[db:setup] Asegurando base de datos '${targetDb}' y usuario '${targetUser}'...`);
      await connection.query(
        `CREATE DATABASE IF NOT EXISTS \`${safeDb}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await connection.query(
        `CREATE USER IF NOT EXISTS '${safeUser}'@'%' IDENTIFIED BY '${safePass}'`
      );
      await connection.query(
        `ALTER USER '${safeUser}'@'%' IDENTIFIED BY '${safePass}'`
      );
      await connection.query(
        `CREATE USER IF NOT EXISTS '${safeUser}'@'localhost' IDENTIFIED BY '${safePass}'`
      );
      await connection.query(
        `ALTER USER '${safeUser}'@'localhost' IDENTIFIED BY '${safePass}'`
      );
      await connection.query(
        `GRANT ALL PRIVILEGES ON \`${safeDb}\`.* TO '${safeUser}'@'%'`
      );
      await connection.query(
        `GRANT ALL PRIVILEGES ON \`${safeDb}\`.* TO '${safeUser}'@'localhost'`
      );
      await connection.query("FLUSH PRIVILEGES");
    }

    const sqlRaw = fs.readFileSync(SQL_FILE, "utf8");
    const statements = parseSqlStatements(sqlRaw);

    console.log(`[db:setup] Ejecutando ${statements.length} sentencias SQL de ${path.basename(SQL_FILE)}...`);

    let executed = 0;
    for (const stmt of statements) {
      await connection.query(stmt);
      executed += 1;
    }

    console.log(`[db:setup] Listo. Sentencias ejecutadas: ${executed}. Base de datos '${targetDb}' inicializada.`);
  } catch (error) {
    console.error(`[db:setup] Error: ${error.message}`);
    if (!usingAdmin && error.code === "ER_ACCESS_DENIED_ERROR") {
      console.error(
        "[db:setup] Sugerencia: ejecuta con credenciales admin -> DB_ADMIN_USER=root DB_ADMIN_PASSWORD=TU_CLAVE npm run db:setup"
      );
    }
    process.exitCode = 1;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

run();
