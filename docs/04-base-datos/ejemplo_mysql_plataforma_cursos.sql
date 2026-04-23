-- =========================================================
-- Base de datos de ejemplo (MySQL 8+)
-- Tema: Plataforma de cursos en linea
-- Nivel: Intermedio (relaciones, constraints, trigger, vista, SP)
-- =========================================================

DROP DATABASE IF EXISTS plataforma_cursos;
CREATE DATABASE plataforma_cursos CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE plataforma_cursos;

-- =========================================================
-- 1) Catalogos
-- =========================================================

CREATE TABLE roles (
  id_rol TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categorias (
  id_categoria INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL,
  activa TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================================
-- 2) Usuarios y perfiles
-- =========================================================

CREATE TABLE usuarios (
  id_usuario BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_rol TINYINT UNSIGNED NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(20) NULL,
  fecha_nacimiento DATE NULL,
  estado ENUM('activo', 'inactivo', 'bloqueado') NOT NULL DEFAULT 'activo',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE perfiles_usuario (
  id_usuario BIGINT UNSIGNED PRIMARY KEY,
  bio VARCHAR(500) NULL,
  pais VARCHAR(80) NULL,
  ciudad VARCHAR(80) NULL,
  linkedin_url VARCHAR(255) NULL,
  github_url VARCHAR(255) NULL,
  sitio_web VARCHAR(255) NULL,
  CONSTRAINT fk_perfiles_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- =========================================================
-- 3) Cursos, modulos y lecciones
-- =========================================================

CREATE TABLE cursos (
  id_curso BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_categoria INT UNSIGNED NOT NULL,
  id_instructor BIGINT UNSIGNED NOT NULL,
  titulo VARCHAR(150) NOT NULL,
  descripcion TEXT NOT NULL,
  nivel ENUM('basico', 'intermedio', 'avanzado') NOT NULL,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  estado ENUM('borrador', 'publicado', 'archivado') NOT NULL DEFAULT 'borrador',
  fecha_publicacion DATETIME NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cursos_categoria FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_cursos_instructor FOREIGN KEY (id_instructor) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_cursos_categoria (id_categoria),
  INDEX idx_cursos_instructor (id_instructor),
  INDEX idx_cursos_estado (estado)
) ENGINE=InnoDB;

CREATE TABLE modulos (
  id_modulo BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_curso BIGINT UNSIGNED NOT NULL,
  titulo VARCHAR(150) NOT NULL,
  orden INT UNSIGNED NOT NULL,
  descripcion VARCHAR(255) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_modulos_curso FOREIGN KEY (id_curso) REFERENCES cursos(id_curso)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT uq_modulo_orden UNIQUE (id_curso, orden)
) ENGINE=InnoDB;

CREATE TABLE lecciones (
  id_leccion BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_modulo BIGINT UNSIGNED NOT NULL,
  titulo VARCHAR(150) NOT NULL,
  tipo ENUM('video', 'lectura', 'quiz', 'proyecto') NOT NULL DEFAULT 'video',
  duracion_minutos SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  orden INT UNSIGNED NOT NULL,
  es_gratis TINYINT(1) NOT NULL DEFAULT 0,
  url_recurso VARCHAR(255) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_lecciones_modulo FOREIGN KEY (id_modulo) REFERENCES modulos(id_modulo)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT uq_leccion_orden UNIQUE (id_modulo, orden),
  INDEX idx_lecciones_tipo (tipo)
) ENGINE=InnoDB;

-- =========================================================
-- 4) Matriculas y progreso
-- =========================================================

CREATE TABLE matriculas (
  id_matricula BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_usuario BIGINT UNSIGNED NOT NULL,
  id_curso BIGINT UNSIGNED NOT NULL,
  fecha_matricula DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado ENUM('activa', 'pausada', 'cancelada', 'finalizada') NOT NULL DEFAULT 'activa',
  progreso_porcentaje DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  nota_final DECIMAL(5,2) NULL,
  CONSTRAINT fk_matricula_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_matricula_curso FOREIGN KEY (id_curso) REFERENCES cursos(id_curso)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT uq_matricula_usuario_curso UNIQUE (id_usuario, id_curso),
  CONSTRAINT ck_matricula_progreso CHECK (progreso_porcentaje >= 0 AND progreso_porcentaje <= 100),
  CONSTRAINT ck_matricula_nota CHECK (nota_final IS NULL OR (nota_final >= 0 AND nota_final <= 100)),
  INDEX idx_matriculas_estado (estado)
) ENGINE=InnoDB;

CREATE TABLE progreso_lecciones (
  id_progreso BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_matricula BIGINT UNSIGNED NOT NULL,
  id_leccion BIGINT UNSIGNED NOT NULL,
  completada TINYINT(1) NOT NULL DEFAULT 0,
  fecha_ultimo_intento DATETIME NULL,
  tiempo_visto_minutos INT UNSIGNED NOT NULL DEFAULT 0,
  puntaje_quiz DECIMAL(5,2) NULL,
  CONSTRAINT fk_progreso_matricula FOREIGN KEY (id_matricula) REFERENCES matriculas(id_matricula)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_progreso_leccion FOREIGN KEY (id_leccion) REFERENCES lecciones(id_leccion)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT uq_progreso_matricula_leccion UNIQUE (id_matricula, id_leccion),
  CONSTRAINT ck_puntaje_quiz CHECK (puntaje_quiz IS NULL OR (puntaje_quiz >= 0 AND puntaje_quiz <= 100))
) ENGINE=InnoDB;

-- =========================================================
-- 5) Pagos
-- =========================================================

CREATE TABLE pagos (
  id_pago BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_matricula BIGINT UNSIGNED NOT NULL,
  referencia_externa VARCHAR(80) NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  moneda CHAR(3) NOT NULL DEFAULT 'USD',
  metodo ENUM('tarjeta', 'transferencia', 'paypal') NOT NULL,
  estado ENUM('pendiente', 'aprobado', 'rechazado', 'reembolsado') NOT NULL DEFAULT 'pendiente',
  pagado_en DATETIME NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pagos_matricula FOREIGN KEY (id_matricula) REFERENCES matriculas(id_matricula)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT uq_pagos_referencia UNIQUE (referencia_externa),
  CONSTRAINT ck_pagos_monto CHECK (monto >= 0)
) ENGINE=InnoDB;

-- =========================================================
-- 6) Trigger para marcar curso publicado
-- =========================================================

DELIMITER $$

CREATE TRIGGER trg_cursos_publicacion
BEFORE UPDATE ON cursos
FOR EACH ROW
BEGIN
  IF NEW.estado = 'publicado' AND OLD.estado <> 'publicado' AND NEW.fecha_publicacion IS NULL THEN
    SET NEW.fecha_publicacion = NOW();
  END IF;
END $$

DELIMITER ;

-- =========================================================
-- 7) Vista de cursos con metricas
-- =========================================================

CREATE OR REPLACE VIEW vw_resumen_cursos AS
SELECT
  c.id_curso,
  c.titulo,
  c.nivel,
  c.precio,
  c.estado,
  CONCAT(u.nombre, ' ', u.apellido) AS instructor,
  cat.nombre AS categoria,
  COUNT(DISTINCT m.id_matricula) AS total_matriculas,
  ROUND(COALESCE(AVG(m.progreso_porcentaje), 0), 2) AS progreso_promedio,
  ROUND(COALESCE(SUM(CASE WHEN p.estado = 'aprobado' THEN p.monto ELSE 0 END), 0), 2) AS ingresos_aprobados
FROM cursos c
JOIN usuarios u ON u.id_usuario = c.id_instructor
JOIN categorias cat ON cat.id_categoria = c.id_categoria
LEFT JOIN matriculas m ON m.id_curso = c.id_curso
LEFT JOIN pagos p ON p.id_matricula = m.id_matricula
GROUP BY c.id_curso, c.titulo, c.nivel, c.precio, c.estado, instructor, categoria;

-- =========================================================
-- 8) Procedimiento para matricular usuario
-- =========================================================

DELIMITER $$

CREATE PROCEDURE sp_matricular_usuario (
  IN p_id_usuario BIGINT UNSIGNED,
  IN p_id_curso BIGINT UNSIGNED
)
BEGIN
  DECLARE v_existe_usuario INT DEFAULT 0;
  DECLARE v_existe_curso INT DEFAULT 0;

  SELECT COUNT(*) INTO v_existe_usuario FROM usuarios WHERE id_usuario = p_id_usuario AND estado = 'activo';
  SELECT COUNT(*) INTO v_existe_curso FROM cursos WHERE id_curso = p_id_curso AND estado = 'publicado';

  IF v_existe_usuario = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Usuario no existe o no esta activo';
  END IF;

  IF v_existe_curso = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Curso no existe o no esta publicado';
  END IF;

  INSERT INTO matriculas (id_usuario, id_curso)
  VALUES (p_id_usuario, p_id_curso);
END $$

DELIMITER ;

-- =========================================================
-- 9) Datos de ejemplo
-- =========================================================

INSERT INTO roles (nombre) VALUES
('admin'),
('instructor'),
('estudiante');

INSERT INTO categorias (nombre, descripcion) VALUES
('Desarrollo Web', 'Frontend y backend para web moderna'),
('Bases de Datos', 'Modelado relacional y SQL'),
('DevOps', 'Despliegue, integracion y automatizacion');

INSERT INTO usuarios (id_rol, nombre, apellido, email, password_hash, telefono, estado) VALUES
(1, 'Ana', 'Lopez', 'ana.admin@demo.com', '$2b$10$hashdemo1', '3001112222', 'activo'),
(2, 'Carlos', 'Perez', 'carlos.instructor@demo.com', '$2b$10$hashdemo2', '3003334444', 'activo'),
(2, 'Mariana', 'Ruiz', 'mariana.instructor@demo.com', '$2b$10$hashdemo3', '3005556666', 'activo'),
(3, 'Luis', 'Gomez', 'luis.estudiante@demo.com', '$2b$10$hashdemo4', '3007778888', 'activo'),
(3, 'Sofia', 'Torres', 'sofia.estudiante@demo.com', '$2b$10$hashdemo5', '3009990000', 'activo');

INSERT INTO perfiles_usuario (id_usuario, bio, pais, ciudad, linkedin_url, github_url) VALUES
(2, 'Instructor de JavaScript y Node.js', 'Colombia', 'Bogota', 'https://linkedin.com/in/carlosperez', 'https://github.com/carlosperez'),
(3, 'Backend y bases de datos', 'Colombia', 'Medellin', 'https://linkedin.com/in/marianaruiz', 'https://github.com/marianaruiz'),
(4, 'Estudiante de tecnologia', 'Colombia', 'Cali', NULL, 'https://github.com/luisgomez');

INSERT INTO cursos (id_categoria, id_instructor, titulo, descripcion, nivel, precio, estado) VALUES
(1, 2, 'Node.js desde cero', 'Aprende backend con Node.js, rutas y APIs', 'basico', 49.99, 'publicado'),
(2, 3, 'SQL Relacional Practico', 'Modelo relacional, joins, vistas y procedimientos', 'intermedio', 59.99, 'publicado'),
(1, 2, 'Frontend Moderno con Bootstrap', 'Interfaces responsivas y componentes reutilizables', 'basico', 39.99, 'borrador');

INSERT INTO modulos (id_curso, titulo, orden, descripcion) VALUES
(1, 'Fundamentos de Node.js', 1, 'Runtime, modulos y servidor HTTP'),
(1, 'APIs y persistencia', 2, 'CRUD y conexion a base de datos'),
(2, 'Modelo relacional', 1, 'Tablas, llaves y normalizacion'),
(2, 'Consultas avanzadas', 2, 'JOIN, agregaciones y subconsultas');

INSERT INTO lecciones (id_modulo, titulo, tipo, duracion_minutos, orden, es_gratis, url_recurso) VALUES
(1, 'Que es Node.js', 'video', 15, 1, 1, 'https://example.com/node-intro'),
(1, 'Servidor HTTP basico', 'video', 20, 2, 0, 'https://example.com/node-http'),
(2, 'Crear API REST', 'video', 25, 1, 0, 'https://example.com/node-api'),
(2, 'Conectar MySQL', 'proyecto', 35, 2, 0, 'https://example.com/node-mysql'),
(3, 'Entidades y relaciones', 'lectura', 18, 1, 1, 'https://example.com/sql-modelado'),
(4, 'JOIN en la practica', 'quiz', 12, 1, 0, 'https://example.com/sql-join');

INSERT INTO matriculas (id_usuario, id_curso, estado, progreso_porcentaje, nota_final) VALUES
(4, 1, 'activa', 35.00, NULL),
(5, 1, 'activa', 75.00, NULL),
(4, 2, 'finalizada', 100.00, 92.50);

INSERT INTO progreso_lecciones (id_matricula, id_leccion, completada, fecha_ultimo_intento, tiempo_visto_minutos, puntaje_quiz) VALUES
(1, 1, 1, NOW(), 16, NULL),
(1, 2, 1, NOW(), 22, NULL),
(1, 3, 0, NOW(), 8, NULL),
(2, 1, 1, NOW(), 15, NULL),
(2, 2, 1, NOW(), 20, NULL),
(2, 3, 1, NOW(), 27, NULL),
(3, 5, 1, NOW(), 19, NULL),
(3, 6, 1, NOW(), 12, 90.00);

INSERT INTO pagos (id_matricula, referencia_externa, monto, moneda, metodo, estado, pagado_en) VALUES
(1, 'PAY-1001', 49.99, 'USD', 'tarjeta', 'aprobado', NOW()),
(2, 'PAY-1002', 49.99, 'USD', 'paypal', 'aprobado', NOW()),
(3, 'PAY-1003', 59.99, 'USD', 'transferencia', 'aprobado', NOW());

-- =========================================================
-- 10) Consultas de demostracion
-- =========================================================

-- Ver resumen de cursos
SELECT * FROM vw_resumen_cursos;

-- Matricular usuario activo en curso publicado
-- CALL sp_matricular_usuario(5, 2);

-- Top estudiantes por progreso
SELECT
  u.id_usuario,
  CONCAT(u.nombre, ' ', u.apellido) AS estudiante,
  c.titulo AS curso,
  m.progreso_porcentaje
FROM matriculas m
JOIN usuarios u ON u.id_usuario = m.id_usuario
JOIN cursos c ON c.id_curso = m.id_curso
WHERE u.id_rol = 3
ORDER BY m.progreso_porcentaje DESC;
