/* =====================================================================
   PULSO - NexoDev
   Script de carga de datos de prueba (SQL Server)
   Curso: Base de Datos - UPC 2026-02 - NRC 8850
   Requiere: 01_pulso_create.sql ejecutado previamente.
   Los IDs se insertan de forma explícita (IDENTITY_INSERT) para que los
   resultados de las consultas del informe sean reproducibles.
   ===================================================================== */
USE Pulso;
GO

/* ---------- Role (4 registros) - se omite si ya existe ---------- */
IF NOT EXISTS (SELECT 1 FROM Role)
BEGIN
SET IDENTITY_INSERT Role ON;
INSERT INTO Role (id_role, nombre_rol, descripcion, activo) VALUES
 (1, 'Administrador', 'Gestiona usuarios, configuración y auditoría de la plataforma', 1),
 (2, 'Tech Lead', 'Lidera técnicamente el proyecto y revisa la calidad del código', 1),
 (3, 'Project Manager', 'Planifica sprints y da seguimiento al avance del proyecto', 1),
 (4, 'Desarrollador', 'Implementa funcionalidades y resuelve incidencias', 1);
SET IDENTITY_INSERT Role OFF;
END
GO

/* ---------- Department (4 registros) ---------- */
SET IDENTITY_INSERT Department ON;
INSERT INTO Department (id_department, nombre_department, descripcion) VALUES
 (1, 'Desarrollo de Producto', 'Construcción y mantenimiento de los productos digitales'),
 (2, 'Plataforma e Infraestructura', 'DevOps, nube y despliegue continuo'),
 (3, 'Calidad de Software', 'Pruebas, QA y aseguramiento de la calidad'),
 (4, 'Gestión de Proyectos', 'PMO y seguimiento de proyectos');
SET IDENTITY_INSERT Department OFF;
GO

/* ---------- Task_State (4 registros) - se omite si ya existe ---------- */
IF NOT EXISTS (SELECT 1 FROM Task_State)
BEGIN
SET IDENTITY_INSERT Task_State ON;
INSERT INTO Task_State (id_task_state, nombre_estado, orden, es_final) VALUES
 (1, 'Por hacer', 1, 0),
 (2, 'En progreso', 2, 0),
 (3, 'En revisión', 3, 0),
 (4, 'Finalizado', 4, 1);
SET IDENTITY_INSERT Task_State OFF;
END
GO

/* ---------- Technology_Category (4 registros) - se omite si ya existe ---------- */
IF NOT EXISTS (SELECT 1 FROM Technology_Category)
BEGIN
SET IDENTITY_INSERT Technology_Category ON;
INSERT INTO Technology_Category (id_technology_category, nombre_categoria, descripcion) VALUES
 (1, 'Frontend', 'Tecnologías de interfaz de usuario'),
 (2, 'Backend', 'Lenguajes y frameworks del lado del servidor'),
 (3, 'Base de Datos', 'Motores de bases de datos relacionales y no relacionales'),
 (4, 'Infraestructura/DevOps', 'Contenedores, CI/CD y despliegue');
SET IDENTITY_INSERT Technology_Category OFF;
END
GO

/* ---------- Technology (14 registros) ---------- */
SET IDENTITY_INSERT Technology ON;
INSERT INTO Technology (id_technology, id_technology_category, nombre_technology, version) VALUES
 (1, 1, 'React', '18.3'),
 (2, 1, 'Angular', '17.0'),
 (3, 1, 'Next.js', '14.2'),
 (4, 2, 'Node.js', '20.11'),
 (5, 2, 'Spring Boot', '3.2'),
 (6, 2, 'NestJS', '10.3'),
 (7, 2, 'Python', '3.12'),
 (8, 3, 'PostgreSQL', '16'),
 (9, 3, 'SQL Server', '2022'),
 (10, 3, 'MongoDB', '7.0'),
 (11, 3, 'Redis', '7.2'),
 (12, 4, 'Docker', '25.0'),
 (13, 4, 'GitHub Actions', NULL),
 (14, 4, 'Kubernetes', '1.29');
SET IDENTITY_INSERT Technology OFF;
GO

/* ---------- Project (4 registros) ---------- */
SET IDENTITY_INSERT Project ON;
INSERT INTO Project (id_project, nombre_project, descripcion, fecha_inicio, fecha_fin_estimada, estado_project) VALUES
 (1, 'Pulso Core', 'Plataforma central de métricas y trazabilidad de equipos de desarrollo', '2026-06-01', '2026-12-18', 'activo'),
 (2, 'App Móvil Pagos', 'Aplicación móvil de pagos para un cliente fintech', '2026-07-06', '2027-02-26', 'activo'),
 (3, 'Portal de Clientes', 'Portal web de autoservicio para clientes corporativos', '2026-04-13', '2026-10-30', 'finalizado'),
 (4, 'Integración ERP', 'Integración de servicios con el ERP de un cliente retail', '2026-08-03', '2027-01-29', 'en pausa');
SET IDENTITY_INSERT Project OFF;
GO

/* ---------- Developer (15 registros) ---------- */
SET IDENTITY_INSERT Developer ON;
INSERT INTO Developer (id_developer, nombres, apellidos, correo, username_vcs, id_department, fecha_ingreso, estado) VALUES
 (1, 'Renzo', 'Paredes Quispe', 'rparedes@nexodev.pe', 'rparedes', 1, '2023-03-01', 'activo'),
 (2, 'Gerardo', 'Salas Huamán', 'gsalas@nexodev.pe', 'gsalas', 1, '2022-08-15', 'activo'),
 (3, 'Dayana', 'Flores Ccori', 'dflores@nexodev.pe', 'dflores', 2, '2023-01-10', 'activo'),
 (4, 'Lucía', 'Torres Medina', 'ltorres@nexodev.pe', 'ltorres', 4, '2022-05-02', 'activo'),
 (5, 'Martín', 'Rojas Valdivia', 'mrojas@nexodev.pe', 'mrojas', 4, '2024-02-12', 'activo'),
 (6, 'Andrea', 'Castillo Ramos', 'acastillo@nexodev.pe', 'acastillo', 1, '2024-03-04', 'activo'),
 (7, 'Diego', 'Mendoza Arce', 'dmendoza@nexodev.pe', 'dmendoza', 1, '2023-07-17', 'activo'),
 (8, 'Valeria', 'Chávez Soto', 'vchavez@nexodev.pe', 'vchavez', 1, '2024-06-03', 'activo'),
 (9, 'José', 'Huamaní Ríos', 'jhuamani@nexodev.pe', 'jhuamani', 2, '2023-11-20', 'activo'),
 (10, 'Camila', 'Vargas León', 'cvargas@nexodev.pe', 'cvargas', 3, '2024-01-08', 'activo'),
 (11, 'Sebastián', 'Ortiz Palacios', 'sortiz@nexodev.pe', 'sortiz', 1, '2025-02-17', 'activo'),
 (12, 'Fiorella', 'Gutiérrez Luna', 'fgutierrez@nexodev.pe', 'fgutierrez', 3, '2024-09-09', 'activo'),
 (13, 'Kevin', 'Ramírez Tello', 'kramirez@nexodev.pe', 'kramirez', 2, '2025-04-01', 'activo'),
 (14, 'Paola', 'Benites Cruz', 'pbenites@nexodev.pe', 'pbenites', 4, '2022-01-03', 'activo'),
 (15, 'Óscar', 'Delgado Pinto', 'odelgado@nexodev.pe', 'odelgado', 1, '2022-10-10', 'inactivo');
SET IDENTITY_INSERT Developer OFF;
GO

/* ---------- Project_Member (21 registros) ---------- */
SET IDENTITY_INSERT Project_Member ON;
INSERT INTO Project_Member (id_project_member, id_project, id_developer, id_role, fecha_asignacion, fecha_salida) VALUES
 (1, 1, 1, 2, '2026-06-01', NULL),
 (2, 1, 4, 3, '2026-06-01', NULL),
 (3, 1, 6, 4, '2026-06-02', NULL),
 (4, 1, 7, 4, '2026-06-02', NULL),
 (5, 1, 8, 4, '2026-06-15', NULL),
 (6, 1, 10, 4, '2026-07-01', NULL),
 (7, 1, 14, 1, '2026-06-01', NULL),
 (8, 2, 2, 2, '2026-07-06', NULL),
 (9, 2, 5, 3, '2026-07-06', NULL),
 (10, 2, 9, 4, '2026-07-06', NULL),
 (11, 2, 11, 4, '2026-07-13', NULL),
 (12, 2, 13, 4, '2026-08-03', NULL),
 (13, 2, 12, 4, '2026-07-20', NULL),
 (14, 3, 3, 2, '2026-04-13', '2026-10-30'),
 (15, 3, 4, 3, '2026-04-13', '2026-10-30'),
 (16, 3, 7, 4, '2026-04-13', '2026-10-30'),
 (17, 3, 15, 4, '2026-04-13', '2026-08-31'),
 (18, 3, 10, 4, '2026-05-04', '2026-10-30'),
 (19, 4, 3, 2, '2026-08-03', NULL),
 (20, 4, 5, 3, '2026-08-03', NULL),
 (21, 4, 9, 4, '2026-08-10', NULL);
SET IDENTITY_INSERT Project_Member OFF;
GO

/* ---------- Sprint (23 registros) ---------- */
SET IDENTITY_INSERT Sprint ON;
INSERT INTO Sprint (id_sprint, id_project, nombre_sprint, fecha_inicio, fecha_fin, objetivo_sprint) VALUES
 (1, 1, 'Sprint 1', '2026-08-03', '2026-08-16', 'Configuración base y autenticación'),
 (2, 1, 'Sprint 2', '2026-08-17', '2026-08-30', 'Integración con repositorios'),
 (3, 1, 'Sprint 3', '2026-08-31', '2026-09-13', 'Tablero de incidencias'),
 (4, 1, 'Sprint 4', '2026-09-14', '2026-09-27', 'Historial de estados y métricas'),
 (5, 1, 'Sprint 5', '2026-09-28', '2026-10-11', 'Reportes por desarrollador'),
 (6, 1, 'Sprint 6', '2026-10-12', '2026-10-25', 'Optimización y pruebas'),
 (7, 1, 'Sprint 7', '2026-10-26', '2026-11-08', 'Despliegue y estabilización'),
 (8, 2, 'Sprint 1', '2026-08-10', '2026-08-23', 'Configuración base y autenticación'),
 (9, 2, 'Sprint 2', '2026-08-24', '2026-09-06', 'Integración con repositorios'),
 (10, 2, 'Sprint 3', '2026-09-07', '2026-09-20', 'Tablero de incidencias'),
 (11, 2, 'Sprint 4', '2026-09-21', '2026-10-04', 'Historial de estados y métricas'),
 (12, 2, 'Sprint 5', '2026-10-05', '2026-10-18', 'Reportes por desarrollador'),
 (13, 2, 'Sprint 6', '2026-10-19', '2026-11-01', 'Optimización y pruebas'),
 (14, 3, 'Sprint 1', '2026-07-06', '2026-07-19', 'Configuración base y autenticación'),
 (15, 3, 'Sprint 2', '2026-07-20', '2026-08-02', 'Integración con repositorios'),
 (16, 3, 'Sprint 3', '2026-08-03', '2026-08-16', 'Tablero de incidencias'),
 (17, 3, 'Sprint 4', '2026-08-17', '2026-08-30', 'Historial de estados y métricas'),
 (18, 3, 'Sprint 5', '2026-08-31', '2026-09-13', 'Reportes por desarrollador'),
 (19, 3, 'Sprint 6', '2026-09-14', '2026-09-27', 'Optimización y pruebas'),
 (20, 4, 'Sprint 1', '2026-08-17', '2026-08-30', 'Configuración base y autenticación'),
 (21, 4, 'Sprint 2', '2026-08-31', '2026-09-13', 'Integración con repositorios'),
 (22, 4, 'Sprint 3', '2026-09-14', '2026-09-27', 'Tablero de incidencias'),
 (23, 4, 'Sprint 4', '2026-09-28', '2026-10-11', 'Historial de estados y métricas');
SET IDENTITY_INSERT Sprint OFF;
GO

/* ---------- Project_Technology (18 registros) ---------- */
SET IDENTITY_INSERT Project_Technology ON;
INSERT INTO Project_Technology (id_project_technology, id_project, id_technology, fecha_incorporacion, es_principal) VALUES
 (1, 1, 1, '2026-06-01', 1),
 (2, 1, 4, '2026-06-01', 1),
 (3, 1, 9, '2026-06-01', 1),
 (4, 1, 10, '2026-06-15', 0),
 (5, 1, 12, '2026-06-20', 0),
 (6, 1, 13, '2026-07-01', 0),
 (7, 2, 2, '2026-07-06', 1),
 (8, 2, 5, '2026-07-06', 1),
 (9, 2, 8, '2026-07-06', 1),
 (10, 2, 11, '2026-08-01', 0),
 (11, 2, 14, '2026-08-15', 0),
 (12, 3, 3, '2026-04-13', 1),
 (13, 3, 6, '2026-04-13', 1),
 (14, 3, 8, '2026-04-13', 1),
 (15, 3, 12, '2026-05-01', 0),
 (16, 4, 7, '2026-08-03', 1),
 (17, 4, 9, '2026-08-03', 1),
 (18, 4, 12, '2026-08-10', 0);
SET IDENTITY_INSERT Project_Technology OFF;
GO

/* ---------- Issue (46 registros) - el estado actual se obtiene del historial ---------- */
SET IDENTITY_INSERT Issue ON;
INSERT INTO Issue (id_issue, id_project, id_sprint, id_developer_asignado, id_developer_reporta, titulo, descripcion, tipo_issue, prioridad, estimacion_horas, fecha_creacion, fecha_cierre) VALUES
 (1, 1, 3, 6, 10, 'Crear índices para consultas de reportes', 'Crear índices para consultas de reportes. Detectado en el proyecto Pulso Core.', 'tarea', 'media', 2, '2026-09-01T16:00:00', '2026-09-03T20:00:00'),
 (2, 1, 3, 6, 1, 'Paginación rota en listado de incidencias', 'Paginación rota en listado de incidencias. Detectado en el proyecto Pulso Core.', 'bug', 'baja', 16, '2026-09-01T15:45:00', NULL),
 (3, 1, 4, 6, 7, 'Configurar caché con Redis', 'Configurar caché con Redis. Detectado en el proyecto Pulso Core.', 'tarea', 'media', 6, '2026-09-19T13:00:00', NULL),
 (4, 1, 4, NULL, 7, 'Auditoría de acciones críticas', 'Auditoría de acciones críticas. Detectado en el proyecto Pulso Core.', 'requerimiento', 'media', 5, '2026-09-21T17:45:00', NULL),
 (5, 1, 7, 6, 8, 'Documentar API de webhooks', 'Documentar API de webhooks. Detectado en el proyecto Pulso Core.', 'tarea', 'alta', 10, '2026-10-27T16:15:00', '2026-10-30T21:15:00'),
 (6, 1, 6, 6, 10, 'Filtrar incidencias por tecnología', 'Filtrar incidencias por tecnología. Detectado en el proyecto Pulso Core.', 'historia de usuario', 'baja', 16, '2026-10-19T15:00:00', NULL),
 (7, 1, 4, 7, 1, 'Configurar pipeline de CI en GitHub Actions', 'Configurar pipeline de CI en GitHub Actions. Detectado en el proyecto Pulso Core.', 'tarea', 'baja', 2, '2026-09-17T13:30:00', '2026-09-18T17:30:00'),
 (8, 1, 5, 7, 10, 'Cálculo incorrecto del tiempo de resolución', 'Cálculo incorrecto del tiempo de resolución. Detectado en el proyecto Pulso Core.', 'bug', 'media', 5, '2026-10-03T11:15:00', '2026-10-05T08:15:00'),
 (9, 1, 2, 8, 8, 'Comentar una incidencia', 'Comentar una incidencia. Detectado en el proyecto Pulso Core.', 'historia de usuario', 'alta', 16, '2026-08-18T10:30:00', NULL),
 (10, 1, 6, 7, 7, 'Fuga de memoria en el servicio de sincronización', 'Fuga de memoria en el servicio de sincronización. Detectado en el proyecto Pulso Core.', 'bug', 'alta', 10, '2026-10-15T10:15:00', '2026-10-17T15:15:00'),
 (11, 1, 2, 10, 1, 'Asignar desarrolladores a un proyecto', 'Asignar desarrolladores a un proyecto. Detectado en el proyecto Pulso Core.', 'historia de usuario', 'alta', 10, '2026-08-20T11:45:00', NULL),
 (12, 1, 2, 6, 7, 'Exportar reporte mensual en PDF', 'Exportar reporte mensual en PDF. Detectado en el proyecto Pulso Core.', 'historia de usuario', 'media', 2, '2026-08-18T17:45:00', NULL),
 (13, 1, 3, 7, 4, 'Notificación duplicada al cambiar de estado', 'Notificación duplicada al cambiar de estado. Detectado en el proyecto Pulso Core.', 'bug', 'baja', 16, '2026-09-05T14:45:00', '2026-09-08T14:45:00'),
 (14, 1, 2, 6, 8, 'Registrar pagos con QR', 'Registrar pagos con QR. Detectado en el proyecto Pulso Core.', 'historia de usuario', 'alta', 5, '2026-08-21T17:15:00', '2026-08-23T02:15:00'),
 (15, 1, 5, 7, 8, 'Control de acceso por roles', 'Control de acceso por roles. Detectado en el proyecto Pulso Core.', 'requerimiento', 'alta', 12, '2026-10-06T15:45:00', NULL),
 (16, 1, 1, 6, 10, 'Dockerizar servicio de métricas', 'Dockerizar servicio de métricas. Detectado en el proyecto Pulso Core.', 'tarea', 'critica', 3, '2026-08-04T10:15:00', NULL),
 (17, 2, 13, 13, 5, 'Fallo de conexión intermitente con la base de datos', 'Fallo de conexión intermitente con la base de datos. Detectado en el proyecto App Móvil Pagos.', 'bug', 'media', 16, '2026-10-21T11:15:00', '2026-10-24T14:15:00'),
 (18, 2, 12, 13, 2, 'Error 500 al iniciar sesión con token expirado', 'Error 500 al iniciar sesión con token expirado. Detectado en el proyecto App Móvil Pagos.', 'bug', 'media', 6, '2026-10-12T14:00:00', NULL),
 (19, 2, 12, 11, 12, 'Error al fusionar PR con conflictos', 'Error al fusionar PR con conflictos. Detectado en el proyecto App Móvil Pagos.', 'bug', 'media', 16, '2026-10-11T10:30:00', '2026-10-16T08:30:00'),
 (20, 2, 9, 12, 11, 'Registrar pagos con QR', 'Registrar pagos con QR. Detectado en el proyecto App Móvil Pagos.', 'historia de usuario', 'media', 3, '2026-08-28T14:45:00', NULL),
 (21, 2, 12, 11, 13, 'Cálculo incorrecto del tiempo de resolución', 'Cálculo incorrecto del tiempo de resolución. Detectado en el proyecto App Móvil Pagos.', 'bug', 'alta', 16, '2026-10-06T15:45:00', NULL),
 (22, 2, 13, 12, 2, 'Filtrar incidencias por tecnología', 'Filtrar incidencias por tecnología. Detectado en el proyecto App Móvil Pagos.', 'historia de usuario', 'baja', 3, '2026-10-24T16:00:00', '2026-10-27T02:00:00'),
 (23, 2, 8, 9, 9, 'Duplicado de commits al reprocesar webhook', 'Duplicado de commits al reprocesar webhook. Detectado en el proyecto App Móvil Pagos.', 'bug', 'alta', 4, '2026-08-17T10:45:00', NULL),
 (24, 2, 8, 13, 9, 'Ver historial de estados de una incidencia', 'Ver historial de estados de una incidencia. Detectado en el proyecto App Móvil Pagos.', 'historia de usuario', 'media', 4, '2026-08-13T14:45:00', NULL),
 (25, 2, 10, 13, 13, 'Exportar reporte mensual en PDF', 'Exportar reporte mensual en PDF. Detectado en el proyecto App Móvil Pagos.', 'historia de usuario', 'media', 3, '2026-09-07T13:30:00', NULL),
 (26, 2, 13, 12, 9, 'Control de acceso por roles', 'Control de acceso por roles. Detectado en el proyecto App Móvil Pagos.', 'requerimiento', 'baja', 8, '2026-10-24T16:00:00', '2026-10-27T04:00:00'),
 (27, 2, 9, 9, 9, 'Auditoría de acciones críticas', 'Auditoría de acciones críticas. Detectado en el proyecto App Móvil Pagos.', 'requerimiento', 'media', 6, '2026-08-28T16:00:00', NULL),
 (28, 2, 8, 9, 13, 'Configurar pipeline de CI en GitHub Actions', 'Configurar pipeline de CI en GitHub Actions. Detectado en el proyecto App Móvil Pagos.', 'tarea', 'alta', 8, '2026-08-12T14:00:00', NULL),
 (29, 2, 12, 9, 13, 'Vincular commits a incidencias automáticamente', 'Vincular commits a incidencias automáticamente. Detectado en el proyecto App Móvil Pagos.', 'historia de usuario', 'baja', 4, '2026-10-13T12:15:00', '2026-10-15T20:15:00'),
 (30, 3, 14, 10, 10, 'Ver historial de estados de una incidencia', 'Ver historial de estados de una incidencia. Detectado en el proyecto Portal de Clientes.', 'historia de usuario', 'baja', 4, '2026-07-13T09:00:00', '2026-07-15T04:00:00'),
 (31, 3, 18, 10, 15, 'Duplicado de commits al reprocesar webhook', 'Duplicado de commits al reprocesar webhook. Detectado en el proyecto Portal de Clientes.', 'bug', 'baja', 12, '2026-09-07T10:00:00', '2026-09-09T10:00:00'),
 (32, 3, 15, 7, 4, 'Timeout en consulta de métricas por sprint', 'Timeout en consulta de métricas por sprint. Detectado en el proyecto Portal de Clientes.', 'bug', 'critica', 6, '2026-07-23T13:30:00', '2026-07-24T08:30:00'),
 (33, 3, 16, 15, 10, 'Configurar caché con Redis', 'Configurar caché con Redis. Detectado en el proyecto Portal de Clientes.', 'tarea', 'baja', 8, '2026-08-07T13:45:00', '2026-08-10T02:45:00'),
 (34, 3, 15, 10, 7, 'Actualizar dependencias del frontend', 'Actualizar dependencias del frontend. Detectado en el proyecto Portal de Clientes.', 'tarea', 'alta', 10, '2026-07-27T13:45:00', '2026-07-30T09:45:00'),
 (35, 3, 17, 15, 10, 'Registrar pagos con QR', 'Registrar pagos con QR. Detectado en el proyecto Portal de Clientes.', 'historia de usuario', 'media', 16, '2026-08-26T14:00:00', '2026-08-30T08:00:00'),
 (36, 3, 19, 15, 4, 'Visualizar métricas DORA del equipo', 'Visualizar métricas DORA del equipo. Detectado en el proyecto Portal de Clientes.', 'historia de usuario', 'alta', 5, '2026-09-17T17:15:00', '2026-09-20T23:15:00'),
 (37, 3, 19, 7, 3, 'Error 500 al iniciar sesión con token expirado', 'Error 500 al iniciar sesión con token expirado. Detectado en el proyecto Portal de Clientes.', 'bug', 'alta', 6, '2026-09-16T10:30:00', '2026-09-18T05:30:00'),
 (38, 3, 14, 15, 7, 'Dockerizar servicio de métricas', 'Dockerizar servicio de métricas. Detectado en el proyecto Portal de Clientes.', 'tarea', 'baja', 4, '2026-07-11T13:00:00', '2026-07-13T11:00:00'),
 (39, 3, 14, 15, 7, 'Validación de correo acepta dominios inválidos', 'Validación de correo acepta dominios inválidos. Detectado en el proyecto Portal de Clientes.', 'bug', 'media', 12, '2026-07-08T14:30:00', '2026-07-12T06:30:00'),
 (40, 3, 16, 7, 10, 'Cálculo incorrecto del tiempo de resolución', 'Cálculo incorrecto del tiempo de resolución. Detectado en el proyecto Portal de Clientes.', 'bug', 'media', 4, '2026-08-09T14:45:00', '2026-08-11T23:45:00'),
 (41, 4, 23, 9, 3, 'Fuga de memoria en el servicio de sincronización', 'Fuga de memoria en el servicio de sincronización. Detectado en el proyecto Integración ERP.', 'bug', 'media', 6, '2026-10-05T16:15:00', NULL),
 (42, 4, 20, 9, 9, 'Duplicado de commits al reprocesar webhook', 'Duplicado de commits al reprocesar webhook. Detectado en el proyecto Integración ERP.', 'bug', 'baja', 12, '2026-08-18T15:30:00', NULL),
 (43, 4, 23, 9, 3, 'Control de acceso por roles', 'Control de acceso por roles. Detectado en el proyecto Integración ERP.', 'requerimiento', 'media', 8, '2026-10-05T14:15:00', NULL),
 (44, 4, 23, 9, 3, 'Configurar pipeline de CI en GitHub Actions', 'Configurar pipeline de CI en GitHub Actions. Detectado en el proyecto Integración ERP.', 'tarea', 'alta', 3, '2026-10-02T10:45:00', NULL),
 (45, 4, 23, 9, 5, 'Dockerizar servicio de métricas', 'Dockerizar servicio de métricas. Detectado en el proyecto Integración ERP.', 'tarea', 'media', 4, '2026-09-29T14:00:00', '2026-10-01T03:00:00'),
 (46, 4, 20, 9, 9, 'Configurar caché con Redis', 'Configurar caché con Redis. Detectado en el proyecto Integración ERP.', 'tarea', 'alta', 5, '2026-08-22T16:45:00', NULL);
SET IDENTITY_INSERT Issue OFF;
GO

/* ---------- Issue_Status_History (129 registros) - historial completo: el último registro es el estado actual ---------- */
SET IDENTITY_INSERT Issue_Status_History ON;
INSERT INTO Issue_Status_History (id_issue_status_history, id_issue, estado_nuevo, id_developer, fecha_cambio) VALUES
 (1, 1, 1, 10, '2026-09-01T16:00:00'),
 (2, 1, 2, 6, '2026-09-02T17:00:00'),
 (3, 1, 3, 6, '2026-09-03T05:00:00'),
 (4, 1, 4, 1, '2026-09-03T20:00:00'),
 (5, 2, 1, 1, '2026-09-01T15:45:00'),
 (6, 2, 2, 6, '2026-09-02T04:45:00'),
 (7, 3, 1, 7, '2026-09-19T13:00:00'),
 (8, 3, 2, 6, '2026-09-19T20:00:00'),
 (9, 4, 1, 7, '2026-09-21T17:45:00'),
 (10, 5, 1, 8, '2026-10-27T16:15:00'),
 (11, 5, 2, 6, '2026-10-29T02:15:00'),
 (12, 5, 3, 6, '2026-10-30T13:15:00'),
 (13, 5, 4, 4, '2026-10-30T21:15:00'),
 (14, 6, 1, 10, '2026-10-19T15:00:00'),
 (15, 6, 2, 6, '2026-10-19T19:00:00'),
 (16, 7, 1, 1, '2026-09-17T13:30:00'),
 (17, 7, 2, 7, '2026-09-18T03:30:00'),
 (18, 7, 3, 7, '2026-09-18T06:30:00'),
 (19, 7, 4, 1, '2026-09-18T17:30:00'),
 (20, 8, 1, 10, '2026-10-03T11:15:00'),
 (21, 8, 2, 7, '2026-10-03T18:15:00'),
 (22, 8, 3, 7, '2026-10-04T07:15:00'),
 (23, 8, 4, 4, '2026-10-05T08:15:00'),
 (24, 9, 1, 8, '2026-08-18T10:30:00'),
 (25, 9, 2, 8, '2026-08-18T21:30:00'),
 (26, 9, 3, 8, '2026-08-20T13:30:00'),
 (27, 10, 1, 7, '2026-10-15T10:15:00'),
 (28, 10, 2, 7, '2026-10-15T15:15:00'),
 (29, 10, 3, 7, '2026-10-16T12:15:00'),
 (30, 10, 4, 4, '2026-10-17T15:15:00'),
 (31, 11, 1, 1, '2026-08-20T11:45:00'),
 (32, 11, 2, 10, '2026-08-21T05:45:00'),
 (33, 11, 3, 10, '2026-08-22T08:45:00'),
 (34, 12, 1, 7, '2026-08-18T17:45:00'),
 (35, 13, 1, 4, '2026-09-05T14:45:00'),
 (36, 13, 2, 7, '2026-09-05T20:45:00'),
 (37, 13, 3, 7, '2026-09-07T19:45:00'),
 (38, 13, 4, 4, '2026-09-08T14:45:00'),
 (39, 14, 1, 8, '2026-08-21T17:15:00'),
 (40, 14, 2, 6, '2026-08-22T04:15:00'),
 (41, 14, 3, 6, '2026-08-22T22:15:00'),
 (42, 14, 4, 1, '2026-08-23T02:15:00'),
 (43, 15, 1, 8, '2026-10-06T15:45:00'),
 (44, 15, 2, 7, '2026-10-07T02:45:00'),
 (45, 16, 1, 10, '2026-08-04T10:15:00'),
 (46, 17, 1, 5, '2026-10-21T11:15:00'),
 (47, 17, 2, 13, '2026-10-22T12:15:00'),
 (48, 17, 3, 13, '2026-10-24T00:15:00'),
 (49, 17, 4, 2, '2026-10-24T14:15:00'),
 (50, 18, 1, 2, '2026-10-12T14:00:00');
INSERT INTO Issue_Status_History (id_issue_status_history, id_issue, estado_nuevo, id_developer, fecha_cambio) VALUES
 (51, 19, 1, 12, '2026-10-11T10:30:00'),
 (52, 19, 2, 11, '2026-10-13T01:30:00'),
 (53, 19, 3, 11, '2026-10-15T15:30:00'),
 (54, 19, 4, 2, '2026-10-16T08:30:00'),
 (55, 20, 1, 11, '2026-08-28T14:45:00'),
 (56, 21, 1, 13, '2026-10-06T15:45:00'),
 (57, 21, 2, 11, '2026-10-07T21:45:00'),
 (58, 22, 1, 2, '2026-10-24T16:00:00'),
 (59, 22, 2, 12, '2026-10-26T01:00:00'),
 (60, 22, 3, 12, '2026-10-26T17:00:00'),
 (61, 22, 4, 5, '2026-10-27T02:00:00'),
 (62, 23, 1, 9, '2026-08-17T10:45:00'),
 (63, 24, 1, 9, '2026-08-13T14:45:00'),
 (64, 24, 2, 13, '2026-08-14T17:45:00'),
 (65, 25, 1, 13, '2026-09-07T13:30:00'),
 (66, 25, 2, 13, '2026-09-07T19:30:00'),
 (67, 26, 1, 9, '2026-10-24T16:00:00'),
 (68, 26, 2, 12, '2026-10-25T09:00:00'),
 (69, 26, 3, 12, '2026-10-26T03:00:00'),
 (70, 26, 4, 2, '2026-10-27T04:00:00'),
 (71, 27, 1, 9, '2026-08-28T16:00:00'),
 (72, 28, 1, 13, '2026-08-12T14:00:00'),
 (73, 29, 1, 13, '2026-10-13T12:15:00'),
 (74, 29, 2, 9, '2026-10-15T02:15:00'),
 (75, 29, 3, 9, '2026-10-15T12:15:00'),
 (76, 29, 4, 2, '2026-10-15T20:15:00'),
 (77, 30, 1, 10, '2026-07-13T09:00:00'),
 (78, 30, 2, 10, '2026-07-13T18:00:00'),
 (79, 30, 3, 10, '2026-07-14T13:00:00'),
 (80, 30, 4, 3, '2026-07-15T04:00:00'),
 (81, 31, 1, 15, '2026-09-07T10:00:00'),
 (82, 31, 2, 10, '2026-09-07T15:00:00'),
 (83, 31, 3, 10, '2026-09-09T00:00:00'),
 (84, 31, 4, 4, '2026-09-09T10:00:00'),
 (85, 32, 1, 4, '2026-07-23T13:30:00'),
 (86, 32, 2, 7, '2026-07-23T18:30:00'),
 (87, 32, 3, 7, '2026-07-24T02:30:00'),
 (88, 32, 4, 4, '2026-07-24T08:30:00'),
 (89, 33, 1, 10, '2026-08-07T13:45:00'),
 (90, 33, 2, 15, '2026-08-08T16:45:00'),
 (91, 33, 3, 15, '2026-08-09T11:45:00'),
 (92, 33, 4, 4, '2026-08-10T02:45:00'),
 (93, 34, 1, 7, '2026-07-27T13:45:00'),
 (94, 34, 2, 10, '2026-07-27T20:45:00'),
 (95, 34, 3, 10, '2026-07-29T13:45:00'),
 (96, 34, 4, 3, '2026-07-30T09:45:00'),
 (97, 35, 1, 10, '2026-08-26T14:00:00'),
 (98, 35, 2, 15, '2026-08-27T00:00:00'),
 (99, 35, 3, 15, '2026-08-29T04:00:00'),
 (100, 35, 4, 3, '2026-08-30T08:00:00');
INSERT INTO Issue_Status_History (id_issue_status_history, id_issue, estado_nuevo, id_developer, fecha_cambio) VALUES
 (101, 36, 1, 4, '2026-09-17T17:15:00'),
 (102, 36, 2, 15, '2026-09-18T23:15:00'),
 (103, 36, 3, 15, '2026-09-19T19:15:00'),
 (104, 36, 4, 4, '2026-09-20T23:15:00'),
 (105, 37, 1, 3, '2026-09-16T10:30:00'),
 (106, 37, 2, 7, '2026-09-17T12:30:00'),
 (107, 37, 3, 7, '2026-09-17T18:30:00'),
 (108, 37, 4, 3, '2026-09-18T05:30:00'),
 (109, 38, 1, 7, '2026-07-11T13:00:00'),
 (110, 38, 2, 15, '2026-07-12T07:00:00'),
 (111, 38, 3, 15, '2026-07-12T11:00:00'),
 (112, 38, 4, 4, '2026-07-13T11:00:00'),
 (113, 39, 1, 7, '2026-07-08T14:30:00'),
 (114, 39, 2, 15, '2026-07-09T06:30:00'),
 (115, 39, 3, 15, '2026-07-11T01:30:00'),
 (116, 39, 4, 3, '2026-07-12T06:30:00'),
 (117, 40, 1, 10, '2026-08-09T14:45:00'),
 (118, 40, 2, 7, '2026-08-11T01:45:00'),
 (119, 40, 3, 7, '2026-08-11T12:45:00'),
 (120, 40, 4, 3, '2026-08-11T23:45:00'),
 (121, 41, 1, 3, '2026-10-05T16:15:00'),
 (122, 42, 1, 9, '2026-08-18T15:30:00'),
 (123, 43, 1, 3, '2026-10-05T14:15:00'),
 (124, 44, 1, 3, '2026-10-02T10:45:00'),
 (125, 45, 1, 5, '2026-09-29T14:00:00'),
 (126, 45, 2, 9, '2026-09-30T02:00:00'),
 (127, 45, 3, 9, '2026-09-30T19:00:00'),
 (128, 45, 4, 5, '2026-10-01T03:00:00'),
 (129, 46, 1, 9, '2026-08-22T16:45:00');
SET IDENTITY_INSERT Issue_Status_History OFF;
GO

/* ---------- Issue_Comment (76 registros) ---------- */
SET IDENTITY_INSERT Issue_Comment ON;
INSERT INTO Issue_Comment (id_issue_comment, id_issue, id_developer, contenido, fecha_comentario) VALUES
 (1, 1, 1, 'Se identificó la causa raíz en el módulo de autenticación.', '2026-09-03T19:30:00'),
 (2, 1, 10, 'Ya está desplegado en staging.', '2026-09-03T01:00:00'),
 (3, 1, 8, 'Listo para revisión de código.', '2026-09-03T19:30:00'),
 (4, 2, 4, 'Se requiere validar con el cliente antes de cerrar.', '2026-09-02T09:45:00'),
 (5, 2, 1, 'El cambio impacta también en el reporte mensual.', '2026-09-04T09:45:00'),
 (6, 3, 6, 'Pendiente revisión del Tech Lead.', '2026-09-22T02:00:00'),
 (7, 4, 14, 'Agrego pruebas unitarias para este caso.', '2026-09-23T08:45:00'),
 (8, 5, 10, 'Reproduzco el error en ambiente de pruebas.', '2026-10-29T00:15:00'),
 (9, 5, 8, 'El cambio impacta también en el reporte mensual.', '2026-10-28T01:15:00'),
 (10, 5, 4, 'Se actualizó la documentación de la API.', '2026-10-30T15:15:00'),
 (11, 6, 1, 'Bloqueado por dependencia con otro equipo.', '2026-10-20T02:00:00'),
 (12, 6, 6, 'Se actualizó la documentación de la API.', '2026-10-19T19:00:00'),
 (13, 7, 14, 'Listo para revisión de código.', '2026-09-18T17:00:00'),
 (14, 7, 6, 'Agrego pruebas unitarias para este caso.', '2026-09-18T17:00:00'),
 (15, 8, 8, 'Se identificó la causa raíz en el módulo de autenticación.', '2026-10-03T19:15:00'),
 (16, 8, 7, 'Se identificó la causa raíz en el módulo de autenticación.', '2026-10-04T22:15:00'),
 (17, 8, 8, 'Pendiente revisión del Tech Lead.', '2026-10-04T05:15:00'),
 (18, 9, 7, 'Ya está desplegado en staging.', '2026-08-20T08:30:00'),
 (19, 9, 7, 'Pendiente revisión del Tech Lead.', '2026-08-21T01:30:00'),
 (20, 10, 8, 'Bloqueado por dependencia con otro equipo.', '2026-10-16T17:15:00'),
 (21, 10, 4, 'Ya está desplegado en staging.', '2026-10-17T11:15:00'),
 (22, 11, 7, 'Reproduzco el error en ambiente de pruebas.', '2026-08-21T16:45:00'),
 (23, 12, 6, 'Se requiere validar con el cliente antes de cerrar.', '2026-08-20T08:45:00'),
 (24, 12, 8, 'Reproduzco el error en ambiente de pruebas.', '2026-08-20T03:45:00'),
 (25, 12, 10, 'Reproduzco el error en ambiente de pruebas.', '2026-08-21T05:45:00'),
 (26, 14, 4, 'Ya está desplegado en staging.', '2026-08-23T01:45:00'),
 (27, 14, 6, 'Listo para revisión de código.', '2026-08-23T01:45:00'),
 (28, 15, 6, 'El cambio impacta también en el reporte mensual.', '2026-10-07T14:45:00'),
 (29, 15, 14, 'El cambio impacta también en el reporte mensual.', '2026-10-07T18:45:00'),
 (30, 18, 9, 'El cambio impacta también en el reporte mensual.', '2026-10-12T17:00:00'),
 (31, 18, 5, 'Listo para revisión de código.', '2026-10-13T07:00:00'),
 (32, 18, 11, 'Se identificó la causa raíz en el módulo de autenticación.', '2026-10-14T07:00:00'),
 (33, 19, 11, 'El cambio impacta también en el reporte mensual.', '2026-10-13T08:30:00'),
 (34, 19, 11, 'Pendiente revisión del Tech Lead.', '2026-10-12T19:30:00'),
 (35, 19, 5, 'Reproduzco el error en ambiente de pruebas.', '2026-10-12T01:30:00'),
 (36, 20, 5, 'El cambio impacta también en el reporte mensual.', '2026-08-30T07:45:00'),
 (37, 20, 9, 'Bloqueado por dependencia con otro equipo.', '2026-08-29T16:45:00'),
 (38, 22, 11, 'Ya está desplegado en staging.', '2026-10-26T07:00:00'),
 (39, 23, 11, 'Ya está desplegado en staging.', '2026-08-18T11:45:00'),
 (40, 24, 11, 'Bloqueado por dependencia con otro equipo.', '2026-08-16T13:45:00'),
 (41, 24, 11, 'Pendiente revisión del Tech Lead.', '2026-08-14T09:45:00'),
 (42, 25, 9, 'El cambio impacta también en el reporte mensual.', '2026-09-10T02:30:00'),
 (43, 25, 5, 'Reproduzco el error en ambiente de pruebas.', '2026-09-08T05:30:00'),
 (44, 26, 5, 'Bloqueado por dependencia con otro equipo.', '2026-10-26T02:00:00'),
 (45, 26, 2, 'Se actualizó la documentación de la API.', '2026-10-27T03:30:00'),
 (46, 27, 5, 'Se actualizó la documentación de la API.', '2026-08-31T16:00:00'),
 (47, 27, 13, 'Se actualizó la documentación de la API.', '2026-08-29T16:00:00'),
 (48, 27, 13, 'Se actualizó la documentación de la API.', '2026-08-29T12:00:00'),
 (49, 28, 11, 'Bloqueado por dependencia con otro equipo.', '2026-08-12T21:00:00'),
 (50, 28, 9, 'Ya está desplegado en staging.', '2026-08-14T17:00:00');
INSERT INTO Issue_Comment (id_issue_comment, id_issue, id_developer, contenido, fecha_comentario) VALUES
 (51, 29, 9, 'Agrego pruebas unitarias para este caso.', '2026-10-14T13:15:00'),
 (52, 29, 12, 'Agrego pruebas unitarias para este caso.', '2026-10-14T11:15:00'),
 (53, 30, 3, 'Se actualizó la documentación de la API.', '2026-07-15T03:30:00'),
 (54, 32, 3, 'Listo para revisión de código.', '2026-07-24T08:00:00'),
 (55, 32, 7, 'Se requiere validar con el cliente antes de cerrar.', '2026-07-24T08:00:00'),
 (56, 32, 4, 'Bloqueado por dependencia con otro equipo.', '2026-07-24T08:00:00'),
 (57, 33, 10, 'Listo para revisión de código.', '2026-08-07T15:45:00'),
 (58, 33, 4, 'Se requiere validar con el cliente antes de cerrar.', '2026-08-07T17:45:00'),
 (59, 34, 10, 'Bloqueado por dependencia con otro equipo.', '2026-07-29T14:45:00'),
 (60, 35, 4, 'Se actualizó la documentación de la API.', '2026-08-27T17:00:00'),
 (61, 35, 4, 'El cambio impacta también en el reporte mensual.', '2026-08-29T11:00:00'),
 (62, 35, 7, 'Se requiere validar con el cliente antes de cerrar.', '2026-08-28T23:00:00'),
 (63, 36, 15, 'Se identificó la causa raíz en el módulo de autenticación.', '2026-09-20T04:15:00'),
 (64, 36, 3, 'Pendiente revisión del Tech Lead.', '2026-09-19T03:15:00'),
 (65, 37, 3, 'Se identificó la causa raíz en el módulo de autenticación.', '2026-09-18T04:30:00'),
 (66, 37, 4, 'Agrego pruebas unitarias para este caso.', '2026-09-18T05:00:00'),
 (67, 37, 4, 'Se requiere validar con el cliente antes de cerrar.', '2026-09-18T05:00:00'),
 (68, 38, 15, 'Bloqueado por dependencia con otro equipo.', '2026-07-13T10:30:00'),
 (69, 40, 3, 'Agrego pruebas unitarias para este caso.', '2026-08-11T01:45:00'),
 (70, 40, 15, 'Se requiere validar con el cliente antes de cerrar.', '2026-08-09T16:45:00'),
 (71, 41, 3, 'El cambio impacta también en el reporte mensual.', '2026-10-05T17:15:00'),
 (72, 42, 3, 'Bloqueado por dependencia con otro equipo.', '2026-08-19T16:30:00'),
 (73, 43, 3, 'Se identificó la causa raíz en el módulo de autenticación.', '2026-10-06T10:15:00'),
 (74, 43, 5, 'Se identificó la causa raíz en el módulo de autenticación.', '2026-10-07T14:15:00'),
 (75, 43, 3, 'Agrego pruebas unitarias para este caso.', '2026-10-06T00:15:00'),
 (76, 44, 5, 'Bloqueado por dependencia con otro equipo.', '2026-10-02T20:45:00');
SET IDENTITY_INSERT Issue_Comment OFF;
GO

/* ---------- Issue_Technology (60 registros) ---------- */
SET IDENTITY_INSERT Issue_Technology ON;
INSERT INTO Issue_Technology (id_issue_technology, id_issue, id_technology) VALUES
 (1, 1, 12),
 (2, 2, 12),
 (3, 3, 4),
 (4, 4, 1),
 (5, 4, 13),
 (6, 5, 10),
 (7, 6, 4),
 (8, 7, 4),
 (9, 8, 12),
 (10, 9, 10),
 (11, 10, 1),
 (12, 11, 4),
 (13, 12, 4),
 (14, 13, 9),
 (15, 13, 1),
 (16, 14, 1),
 (17, 15, 10),
 (18, 16, 12),
 (19, 16, 13),
 (20, 17, 14),
 (21, 17, 8),
 (22, 18, 8),
 (23, 18, 14),
 (24, 19, 11),
 (25, 20, 14),
 (26, 20, 11),
 (27, 21, 2),
 (28, 22, 14),
 (29, 23, 5),
 (30, 23, 14),
 (31, 24, 14),
 (32, 25, 14),
 (33, 25, 8),
 (34, 26, 14),
 (35, 26, 8),
 (36, 27, 11),
 (37, 28, 11),
 (38, 29, 11),
 (39, 30, 12),
 (40, 31, 6),
 (41, 31, 8),
 (42, 32, 8),
 (43, 33, 6),
 (44, 34, 6),
 (45, 35, 8),
 (46, 36, 12),
 (47, 37, 6),
 (48, 38, 6),
 (49, 38, 12),
 (50, 39, 8);
INSERT INTO Issue_Technology (id_issue_technology, id_issue, id_technology) VALUES
 (51, 40, 12),
 (52, 41, 9),
 (53, 41, 7),
 (54, 42, 12),
 (55, 43, 9),
 (56, 44, 7),
 (57, 44, 12),
 (58, 45, 9),
 (59, 46, 9),
 (60, 46, 7);
SET IDENTITY_INSERT Issue_Technology OFF;
GO

/* ---------- Repository (5 registros) ---------- */
SET IDENTITY_INSERT Repository ON;
INSERT INTO Repository (id_repository, id_project, nombre_repository, url_repository, plataforma, fecha_vinculacion) VALUES
 (1, 1, 'pulso-backend', 'https://github.com/nexodev/pulso-backend', 'github', '2026-06-02T10:00:00'),
 (2, 1, 'pulso-frontend', 'https://github.com/nexodev/pulso-frontend', 'github', '2026-06-02T10:05:00'),
 (3, 2, 'pagos-mobile', 'https://gitlab.com/nexodev/pagos-mobile', 'gitlab', '2026-07-07T09:00:00'),
 (4, 3, 'portal-clientes', 'https://github.com/nexodev/portal-clientes', 'github', '2026-04-14T11:00:00'),
 (5, 4, 'erp-integration', 'https://gitlab.com/nexodev/erp-integration', 'gitlab', '2026-08-04T15:30:00');
SET IDENTITY_INSERT Repository OFF;
GO

/* ---------- Branch (20 registros) ---------- */
SET IDENTITY_INSERT Branch ON;
INSERT INTO Branch (id_branch, id_repository, nombre_branch, fecha_creacion, activa) VALUES
 (1, 1, 'main', '2026-06-02T10:00:00', 1),
 (2, 1, 'develop', '2026-06-02T10:00:00', 1),
 (3, 1, 'feature/webhooks', '2026-06-16T10:00:00', 1),
 (4, 1, 'feature/metricas', '2026-06-22T10:00:00', 1),
 (5, 1, 'fix/login', '2026-06-21T10:00:00', 0),
 (6, 2, 'main', '2026-06-02T10:05:00', 1),
 (7, 2, 'develop', '2026-06-02T10:05:00', 1),
 (8, 2, 'feature/tablero', '2026-06-24T10:05:00', 1),
 (9, 2, 'feature/reportes', '2026-06-25T10:05:00', 1),
 (10, 3, 'main', '2026-07-07T09:00:00', 1),
 (11, 3, 'develop', '2026-07-07T09:00:00', 1),
 (12, 3, 'feature/pagos-qr', '2026-07-28T09:00:00', 1),
 (13, 3, 'fix/timeout', '2026-07-25T09:00:00', 1),
 (14, 4, 'main', '2026-04-14T11:00:00', 1),
 (15, 4, 'develop', '2026-04-14T11:00:00', 1),
 (16, 4, 'feature/portal', '2026-04-22T11:00:00', 0),
 (17, 4, 'hotfix/fechas', '2026-05-21T11:00:00', 0),
 (18, 5, 'main', '2026-08-04T15:30:00', 1),
 (19, 5, 'develop', '2026-08-04T15:30:00', 1),
 (20, 5, 'feature/sync-erp', '2026-08-15T15:30:00', 1);
SET IDENTITY_INSERT Branch OFF;
GO

/* ---------- Code_Commit (54 registros) ---------- */
SET IDENTITY_INSERT Code_Commit ON;
INSERT INTO Code_Commit (id_commit, id_branch, id_developer, id_issue, hash_commit, mensaje_commit, lineas_agregadas, lineas_eliminadas, fecha_commit) VALUES
 (1, 3, 8, 14, 'fac1e0581dabd72d7480754a4c05253cc4cf9231', 'docs: actualiza README', 53, 79, '2026-08-26T08:15:00'),
 (2, 5, 6, 6, '71ea34de825ae59d643fbe740b1b2de3b4ff3121', 'feat: agrega endpoint de sincronización', 419, 54, '2026-10-20T06:00:00'),
 (3, 4, 6, 11, 'ae126156979eaf45ca048c3b86051968798123b2', 'fix: corrige cálculo de tiempo de resolución', 339, 127, '2026-08-21T11:45:00'),
 (4, 3, 7, 16, '79f020ff8d3b897d6b35a2e5ce3d9d8f0a2fc97b', 'chore: actualiza dependencias', 241, 75, '2026-08-05T23:15:00'),
 (5, 5, 6, 11, 'd4c29c742c1f76432fd21043d69c34595e314dff', 'feat: historial de estados de incidencia', 127, 102, '2026-08-21T20:45:00'),
 (6, 4, 7, 11, '1613fa27d1e58496e3813016f81dce0f32176caf', 'chore: actualiza dependencias', 178, 95, '2026-08-24T01:45:00'),
 (7, 3, 7, 6, '93035c5823c0baf8d46633739f112e5392e0b98a', 'feat: historial de estados de incidencia', 34, 36, '2026-10-21T22:00:00'),
 (8, 2, 7, 12, '67708181efb98ac55704d9303e299a908941397d', 'perf: optimiza consulta de reportes', 409, 69, '2026-08-20T17:45:00'),
 (9, 3, 6, 4, 'c0b71eb71504da89f747fe37e786b496d3261820', 'docs: actualiza README', 294, 134, '2026-09-26T01:45:00'),
 (10, 4, 6, 4, '56c818a4f05432f40a264284a78b150f2c3e6dc5', 'fix: corrige validación de token', 420, 68, '2026-09-22T10:45:00'),
 (11, 5, 7, 11, '4c0655448dbbc7c274ef1e56c37c869d62254d05', 'fix: corrige validación de token', 283, 128, '2026-08-21T19:45:00'),
 (12, 5, 8, NULL, '078e7bf9a61f8f8cd12ac62865cff4f2555770d8', 'refactor: separa servicio de métricas', 35, 25, '2026-06-02T13:00:00'),
 (13, 5, 10, 8, 'aceb286c3b316e098306036a76490b06708e7ee8', 'test: agrega pruebas de integración', 216, 12, '2026-10-04T03:15:00'),
 (14, 3, 7, NULL, '2207ecf91c59d267678e2739eaf63d26bff370f8', 'chore: actualiza dependencias', 38, 117, '2026-06-04T06:00:00'),
 (15, 3, 7, 15, '226c212b83e72d3de71599502ae20a8b2b725a9e', 'feat: agrega filtro por tecnología', 410, 29, '2026-10-10T22:45:00'),
 (16, 4, 7, 10, 'fb13e093a15e1667e35fc4a155a22c56acfce185', 'fix: corrige cálculo de tiempo de resolución', 227, 42, '2026-10-16T11:15:00'),
 (17, 7, 6, NULL, 'efca88e1f470a70ede55fd21801725af5dd591a9', 'feat: historial de estados de incidencia', 252, 46, '2026-06-03T22:00:00'),
 (18, 7, 7, 4, '36cf64bf504f380bdf78bccfb1a4dedfc96d40b4', 'chore: actualiza dependencias', 341, 111, '2026-09-23T15:45:00'),
 (19, 7, 6, 7, '097bfe90081d3403ddcb0998d000653f96265567', 'feat: agrega endpoint de sincronización', 313, 81, '2026-09-19T19:30:00'),
 (20, 9, 10, 8, 'bad25e4dc520de3e2eb82c995cf6b9d3f33434b6', 'feat: historial de estados de incidencia', 244, 47, '2026-10-08T04:15:00'),
 (21, 7, 8, 8, '3152c7168660376a0ca7875b6f7d4b65f0ada48b', 'test: agrega pruebas de integración', 294, 90, '2026-10-08T05:15:00'),
 (22, 8, 7, 6, 'fec3e87a4e5277dde0badf57be656db5b893b89c', 'test: agrega pruebas de integración', 351, 47, '2026-10-23T16:00:00'),
 (23, 7, 8, 13, '2f9ac342d04d235774cc76b622249ce0edb893e4', 'feat: agrega endpoint de sincronización', 198, 12, '2026-09-10T09:45:00'),
 (24, 9, 10, NULL, '3387ca893226a52436bc099ad659993970060644', 'perf: optimiza consulta de reportes', 43, 6, '2026-06-03T10:00:00'),
 (25, 7, 7, 8, '6788f9080340f093c8f3c322a28b5f5de843c753', 'chore: actualiza dependencias', 380, 37, '2026-10-06T05:15:00'),
 (26, 13, 9, NULL, '21d87be80e1a7c40db68843fd3fc8453959a039c', 'perf: optimiza consulta de reportes', 381, 140, '2026-07-10T18:00:00'),
 (27, 11, 12, 19, 'cb76b9ab71ffa2895ee14bbb93026179bea0bca9', 'chore: actualiza dependencias', 159, 124, '2026-10-13T03:30:00'),
 (28, 12, 11, NULL, '1a4b69b02f27ab6a128bfafe40be40423ecb482f', 'docs: actualiza README', 6, 78, '2026-07-09T05:00:00'),
 (29, 12, 11, NULL, '4a42dc4e36ca74e49190c5c4273828ba20d098cf', 'feat: agrega filtro por tecnología', 334, 25, '2026-07-09T03:00:00'),
 (30, 12, 12, 27, '6f956d32b27dda404df7a4ba8a17af0642396e8e', 'chore: actualiza dependencias', 381, 82, '2026-08-30T23:00:00'),
 (31, 11, 13, 17, '6d1631ee7c8cad7d1df7b0518572b919d5802df0', 'feat: agrega endpoint de sincronización', 197, 83, '2026-10-23T10:15:00'),
 (32, 13, 12, 26, '00092be3a7666de19107097398c15640048094f9', 'fix: corrige cálculo de tiempo de resolución', 300, 77, '2026-10-26T18:00:00'),
 (33, 12, 9, 23, '4e0173090ad1680e147632533c1108dc9c575f4d', 'fix: corrige validación de token', 247, 100, '2026-08-17T23:45:00'),
 (34, 13, 13, NULL, 'c1f92908e4bd26a44197cedcbdfbbd748bd1962c', 'fix: corrige cálculo de tiempo de resolución', 289, 52, '2026-07-08T12:00:00'),
 (35, 12, 13, NULL, '5debee92637c9734533ec9b3cd9cd65b4a8aaa68', 'perf: optimiza consulta de reportes', 65, 22, '2026-07-09T21:00:00'),
 (36, 11, 12, NULL, 'c4253c4344fbd1c0c345423e0ec132de57265bfb', 'fix: corrige cálculo de tiempo de resolución', 272, 63, '2026-07-08T00:00:00'),
 (37, 12, 13, NULL, 'e3ad65b407a6a68758ac93835f342b68c52791df', 'fix: corrige cálculo de tiempo de resolución', 183, 84, '2026-07-08T21:00:00'),
 (38, 12, 9, 18, 'c129125bf1fc6d8ee7e4f6ffc425c61045b4c46e', 'refactor: separa servicio de métricas', 316, 8, '2026-10-16T11:00:00'),
 (39, 12, NULL, 24, '64edfd616cd41f44ab0f9e8de86a96c8d3c42b0e', 'feat: historial de estados de incidencia', 47, 12, '2026-08-15T12:45:00'),
 (40, 16, 7, 40, '9830e4d6995a5e67ff99b17bca1c77a3483fd673', 'docs: actualiza README', 99, 134, '2026-08-12T18:45:00'),
 (41, 16, 15, 36, '2ef5290914e82613438b995c807dfaff92b6537c', 'fix: corrige validación de token', 157, 40, '2026-09-22T09:15:00'),
 (42, 17, 7, NULL, '68a9b90c0c653194c61b8b48bc9cc0aa256bde5b', 'refactor: separa servicio de métricas', 129, 14, '2026-04-17T01:00:00'),
 (43, 16, 7, NULL, '6c2ef196347188a1595d2c28bf01ee34d1e91641', 'fix: corrige validación de token', 271, 108, '2026-04-14T11:00:00'),
 (44, 15, 15, 39, '881f47246068eaf6706d72b6d12da177fe416b36', 'refactor: separa servicio de métricas', 344, 137, '2026-07-08T20:30:00'),
 (45, 17, NULL, 33, '40b147d5a30f9aed3458f094c1975dff17b83e17', 'chore: actualiza dependencias', 300, 56, '2026-08-12T12:45:00'),
 (46, 16, 10, 32, 'f4b21665ff477f9fbc3c952ca402c85f3096907f', 'refactor: separa servicio de métricas', 226, 92, '2026-07-24T00:30:00'),
 (47, 17, 15, 33, 'd55a3b669d895898bb04f49de2f16b898fd15e74', 'fix: corrige cálculo de tiempo de resolución', 28, 91, '2026-08-08T13:45:00'),
 (48, 15, 10, 39, '06e73ff45352300ec0541c13f4ecd3b2145db46d', 'fix: corrige cálculo de tiempo de resolución', 136, 9, '2026-07-09T04:30:00'),
 (49, 17, 10, NULL, 'ef2e9fbeb82dfceac4272c8b57d0fce770f10419', 'perf: optimiza consulta de reportes', 264, 130, '2026-04-14T11:00:00'),
 (50, 20, 9, 44, '1fcf7abef3b90610a907834022a3d94426a5f0cc', 'refactor: separa servicio de métricas', 396, 100, '2026-10-02T22:45:00');
INSERT INTO Code_Commit (id_commit, id_branch, id_developer, id_issue, hash_commit, mensaje_commit, lineas_agregadas, lineas_eliminadas, fecha_commit) VALUES
 (51, 20, 9, NULL, 'cecd4aa91d665449eed29b480223a584585a9662', 'refactor: separa servicio de métricas', 279, 119, '2026-08-04T18:00:00'),
 (52, 20, 9, 43, '62aabeeff088019b1213bf07e436571dc47a99a5', 'feat: agrega endpoint de sincronización', 258, 22, '2026-10-08T13:15:00'),
 (53, 20, 9, NULL, '1de59c87302f0aaf04934eb17579beb009bb7c0c', 'refactor: separa servicio de métricas', 358, 145, '2026-08-04T15:00:00'),
 (54, 20, NULL, NULL, 'd95774cc46e69de852d3fe385d1cf83f5cc7a4ea', 'fix: corrige validación de token', 316, 133, '2026-08-03T03:00:00');
SET IDENTITY_INSERT Code_Commit OFF;
GO

/* ---------- Pull_Request (22 registros) ---------- */
SET IDENTITY_INSERT Pull_Request ON;
INSERT INTO Pull_Request (id_pull_request, id_repository, id_branch_origen, id_branch_destino, id_developer, id_issue, titulo, estado_pr, fecha_creacion, fecha_cierre) VALUES
 (1, 1, 2, 1, 7, 10, 'Fuga de memoria en el servicio de sincronización (#10)', 'fusionado', '2026-10-15T17:15:00', '2026-10-16T11:15:00'),
 (2, 1, 3, 2, 6, 5, 'Documentar API de webhooks (#5)', 'fusionado', '2026-10-28T14:15:00', '2026-10-30T02:15:00'),
 (3, 1, 4, 2, 7, 13, 'Notificación duplicada al cambiar de estado (#13)', 'fusionado', '2026-09-06T12:45:00', '2026-09-07T19:45:00'),
 (4, 1, 3, 2, 7, 4, 'Auditoría de acciones críticas (#4)', 'fusionado', '2026-09-24T20:45:00', '2026-09-26T15:45:00'),
 (5, 1, 4, 2, 10, 9, 'Comentar una incidencia (#9)', 'rechazado', '2026-08-21T03:30:00', '2026-08-21T06:30:00'),
 (6, 1, 3, 2, 10, 5, 'Documentar API de webhooks (#5)', 'fusionado', '2026-10-28T08:15:00', '2026-10-30T05:15:00'),
 (7, 1, 5, 2, 6, 10, 'Fuga de memoria en el servicio de sincronización (#10)', 'fusionado', '2026-10-16T16:15:00', '2026-10-17T04:15:00'),
 (8, 2, 7, 6, 7, 13, 'Notificación duplicada al cambiar de estado (#13)', 'fusionado', '2026-09-06T12:45:00', '2026-09-07T23:45:00'),
 (9, 2, 9, 7, 6, 15, 'Control de acceso por roles (#15)', 'rechazado', '2026-10-07T10:45:00', '2026-10-08T09:45:00'),
 (10, 2, 8, 7, 8, 7, 'Configurar pipeline de CI en GitHub Actions (#7)', 'fusionado', '2026-09-19T18:30:00', '2026-09-20T13:30:00'),
 (11, 2, 9, 7, 7, 11, 'Asignar desarrolladores a un proyecto (#11)', 'fusionado', '2026-08-23T15:45:00', '2026-08-25T13:45:00'),
 (12, 3, 11, 10, 13, 25, 'Exportar reporte mensual en PDF (#25)', 'rechazado', '2026-09-11T07:30:00', '2026-09-12T20:30:00'),
 (13, 3, 13, 11, 13, 22, 'Filtrar incidencias por tecnología (#22)', 'abierto', '2026-10-25T10:00:00', NULL),
 (14, 3, 13, 11, 9, 23, 'Duplicado de commits al reprocesar webhook (#23)', 'fusionado', '2026-08-19T07:45:00', '2026-08-19T14:45:00'),
 (15, 3, 12, 11, 13, 25, 'Exportar reporte mensual en PDF (#25)', 'fusionado', '2026-09-08T11:30:00', '2026-09-09T09:30:00'),
 (16, 3, 12, 11, 9, 19, 'Error al fusionar PR con conflictos (#19)', 'fusionado', '2026-10-12T08:30:00', '2026-10-14T07:30:00'),
 (17, 4, 15, 14, 15, 39, 'Validación de correo acepta dominios inválidos (#39)', 'fusionado', '2026-07-11T19:30:00', '2026-07-12T02:30:00'),
 (18, 4, 17, 15, 10, 36, 'Visualizar métricas DORA del equipo (#36)', 'fusionado', '2026-09-19T20:15:00', '2026-09-21T09:15:00'),
 (19, 4, 17, 15, 15, 40, 'Cálculo incorrecto del tiempo de resolución (#40)', 'fusionado', '2026-08-10T02:45:00', '2026-08-10T19:45:00'),
 (20, 4, 16, 15, 7, 30, 'Ver historial de estados de una incidencia (#30)', 'fusionado', '2026-07-14T09:00:00', '2026-07-15T11:00:00'),
 (21, 5, 19, 18, 9, 44, 'Configurar pipeline de CI en GitHub Actions (#44)', 'abierto', '2026-10-05T08:45:00', NULL),
 (22, 5, 20, 19, 9, 45, 'Dockerizar servicio de métricas (#45)', 'abierto', '2026-09-29T23:00:00', NULL);
SET IDENTITY_INSERT Pull_Request OFF;
GO

/* ---------- Code_Review (33 registros) ---------- */
SET IDENTITY_INSERT Code_Review ON;
INSERT INTO Code_Review (id_code_review, id_pull_request, id_developer_revisor, comentario, resultado_review, fecha_review) VALUES
 (1, 1, 8, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-10-15T22:15:00'),
 (2, 1, 1, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-10-16T06:15:00'),
 (3, 2, 10, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-10-28T15:15:00'),
 (4, 2, 1, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-10-28T23:15:00'),
 (5, 3, 8, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-09-06T16:45:00'),
 (6, 3, 6, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-09-06T19:45:00'),
 (7, 4, 6, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-09-25T04:45:00'),
 (8, 4, 1, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-09-25T12:45:00'),
 (9, 5, 6, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-08-21T06:20:00'),
 (10, 5, 1, 'La solución no corresponde al alcance de la incidencia.', 'rechazado', '2026-08-21T06:20:00'),
 (11, 6, 8, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-10-28T11:15:00'),
 (12, 7, 10, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-10-16T17:15:00'),
 (13, 8, 10, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-09-06T15:45:00'),
 (14, 9, 1, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-10-07T11:45:00'),
 (15, 9, 7, 'La solución no corresponde al alcance de la incidencia.', 'rechazado', '2026-10-07T19:45:00'),
 (16, 10, 6, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-09-20T01:30:00'),
 (17, 11, 6, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-08-23T22:45:00'),
 (18, 12, 2, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-09-11T12:30:00'),
 (19, 12, 2, 'La solución no corresponde al alcance de la incidencia.', 'rechazado', '2026-09-11T15:30:00'),
 (20, 14, 2, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-08-19T09:45:00'),
 (21, 15, 2, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-09-08T13:30:00'),
 (22, 15, 2, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-09-08T21:30:00'),
 (23, 16, 13, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-10-12T12:30:00'),
 (24, 16, 11, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-10-12T19:30:00'),
 (25, 17, 7, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-07-11T23:30:00'),
 (26, 18, 15, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-09-20T03:15:00'),
 (27, 18, 7, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-09-20T06:15:00'),
 (28, 19, 10, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-08-10T07:45:00'),
 (29, 19, 3, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-08-10T11:45:00'),
 (30, 20, 15, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-07-14T10:00:00'),
 (31, 20, 15, 'Código claro y con pruebas. Aprobado.', 'aprobado', '2026-07-14T11:00:00'),
 (32, 21, 3, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-10-05T11:45:00'),
 (33, 22, 3, 'Falta manejar el caso de error y agregar pruebas.', 'cambios solicitados', '2026-09-30T04:00:00');
SET IDENTITY_INSERT Code_Review OFF;
GO

/* ---------- Metric_Report (19 registros) ---------- */
SET IDENTITY_INSERT Metric_Report ON;
INSERT INTO Metric_Report (id_metric_report, id_project, tipo_periodo, fecha_inicio_periodo, fecha_fin_periodo, tiempo_promedio_resolucion, frecuencia_despliegue, tasa_fallos, fecha_generacion) VALUES
 (1, 1, 'sprint', '2026-08-03', '2026-08-16', 36.94, 1, 6.5, '2026-08-16T20:00:00'),
 (2, 1, 'sprint', '2026-08-17', '2026-08-30', 50.01, 4, 18.55, '2026-08-30T20:00:00'),
 (3, 1, 'sprint', '2026-08-31', '2026-09-13', 45.48, 4, 11.02, '2026-09-13T20:00:00'),
 (4, 1, 'sprint', '2026-09-14', '2026-09-27', 91.05, 3, 26.58, '2026-09-27T20:00:00'),
 (5, 1, 'sprint', '2026-09-28', '2026-10-11', 47.54, 4, 10.2, '2026-10-11T20:00:00'),
 (6, 1, 'sprint', '2026-10-12', '2026-10-25', 22.84, 4, 22.12, '2026-10-25T20:00:00'),
 (7, 1, 'sprint', '2026-10-26', '2026-11-08', 34.17, 3, 9.72, '2026-11-08T20:00:00'),
 (8, 2, 'sprint', '2026-08-10', '2026-08-23', 84.73, 6, 4.2, '2026-08-23T20:00:00'),
 (9, 2, 'sprint', '2026-08-24', '2026-09-06', 74.42, 1, 24.22, '2026-09-06T20:00:00'),
 (10, 2, 'sprint', '2026-09-07', '2026-09-20', 72.41, 4, 22.77, '2026-09-20T20:00:00'),
 (11, 2, 'sprint', '2026-09-21', '2026-10-04', 74.79, 5, 19.37, '2026-10-04T20:00:00'),
 (12, 2, 'sprint', '2026-10-05', '2026-10-18', 68.92, 5, 18.2, '2026-10-18T20:00:00'),
 (13, 2, 'sprint', '2026-10-19', '2026-11-01', 62.48, 3, 22.21, '2026-11-01T20:00:00'),
 (14, 3, 'sprint', '2026-07-06', '2026-07-19', 91.8, 1, 13.78, '2026-07-19T20:00:00'),
 (15, 3, 'sprint', '2026-07-20', '2026-08-02', 40.38, 5, 18.98, '2026-08-02T20:00:00'),
 (16, 3, 'sprint', '2026-08-03', '2026-08-16', 83.37, 4, 14.66, '2026-08-16T20:00:00'),
 (17, 3, 'sprint', '2026-08-17', '2026-08-30', 52.71, 5, 23.93, '2026-08-30T20:00:00'),
 (18, 3, 'sprint', '2026-08-31', '2026-09-13', 85.98, 2, 25.59, '2026-09-13T20:00:00'),
 (19, 3, 'sprint', '2026-09-14', '2026-09-27', 68.89, 3, 19.65, '2026-09-27T20:00:00');
SET IDENTITY_INSERT Metric_Report OFF;
GO

/* ---------- Audit_Log (15 registros) ---------- */
SET IDENTITY_INSERT Audit_Log ON;
INSERT INTO Audit_Log (id_audit_log, id_developer, accion, entidad_afectada, id_registro_afectado, valores_anteriores, valores_nuevos, ip_origen, fecha_accion) VALUES
 (1, 14, 'creacion', 'Project', '1', NULL, '{"nombre_project":"Pulso Core","estado_project":"activo"}', '190.232.135.59', '2026-06-01T09:00:00'),
 (2, 14, 'creacion', 'Project', '2', NULL, '{"nombre_project":"App Móvil Pagos","estado_project":"activo"}', '190.232.77.34', '2026-06-12T10:00:00'),
 (3, 14, 'edicion', 'Project', '3', '{"estado_project":"activo"}', '{"estado_project":"finalizado"}', '190.232.173.115', '2026-06-23T11:00:00'),
 (4, 14, 'edicion', 'Project', '4', '{"estado_project":"activo"}', '{"estado_project":"en pausa"}', '190.232.154.198', '2026-07-04T12:00:00'),
 (5, 1, 'edicion', 'Developer', '15', '{"estado":"activo"}', '{"estado":"inactivo"}', '190.232.153.232', '2026-07-15T13:00:00'),
 (6, 4, 'eliminacion', 'Issue_Comment', '99', '{"contenido":"comentario duplicado"}', NULL, '190.232.230.99', '2026-07-26T14:00:00'),
 (7, 2, 'creacion', 'Repository', '3', NULL, '{"nombre_repository":"pagos-mobile"}', '190.232.25.224', '2026-08-06T15:00:00'),
 (8, 14, 'edicion', 'Role', '2', '{"descripcion":"Lider tecnico"}', '{"descripcion":"Lidera técnicamente el proyecto"}', '190.232.122.63', '2026-08-17T16:00:00'),
 (9, 1, 'edicion', 'Issue', '5', '{"prioridad":"media"}', '{"prioridad":"alta"}', '190.232.168.216', '2026-08-28T17:00:00'),
 (10, 5, 'edicion', 'Sprint', '10', '{"fecha_fin":"2026-09-20"}', '{"fecha_fin":"2026-09-21"}', '190.232.229.129', '2026-09-08T18:00:00'),
 (11, 4, 'creacion', 'Project_Member', '5', NULL, '{"id_developer":8,"id_project":1}', '190.232.214.205', '2026-09-19T19:00:00'),
 (12, 14, 'eliminacion', 'Project_Member', '99', '{"id_developer":15,"id_project":1}', NULL, '190.232.207.144', '2026-09-30T20:00:00'),
 (13, NULL, 'creacion', 'Code_Commit', '1', NULL, '{"origen":"webhook github"}', '190.232.95.84', '2026-10-11T21:00:00'),
 (14, 2, 'edicion', 'Issue', '20', '{"id_developer_asignado":9}', '{"id_developer_asignado":11}', '190.232.102.103', '2026-10-22T22:00:00'),
 (15, 14, 'edicion', 'Developer', '6', '{"id_department":2}', '{"id_department":1}', '190.232.12.99', '2026-11-02T23:00:00');
SET IDENTITY_INSERT Audit_Log OFF;
GO

/* ---------- Verificación de la carga ---------- */
SELECT 'Role' AS tabla, COUNT(*) AS registros FROM Role UNION ALL
SELECT 'Department', COUNT(*) FROM Department UNION ALL
SELECT 'Task_State', COUNT(*) FROM Task_State UNION ALL
SELECT 'Technology_Category', COUNT(*) FROM Technology_Category UNION ALL
SELECT 'Technology', COUNT(*) FROM Technology UNION ALL
SELECT 'Project', COUNT(*) FROM Project UNION ALL
SELECT 'Developer', COUNT(*) FROM Developer UNION ALL
SELECT 'Project_Member', COUNT(*) FROM Project_Member UNION ALL
SELECT 'Sprint', COUNT(*) FROM Sprint UNION ALL
SELECT 'Project_Technology', COUNT(*) FROM Project_Technology UNION ALL
SELECT 'Issue', COUNT(*) FROM Issue UNION ALL
SELECT 'Issue_Status_History', COUNT(*) FROM Issue_Status_History UNION ALL
SELECT 'Issue_Comment', COUNT(*) FROM Issue_Comment UNION ALL
SELECT 'Issue_Technology', COUNT(*) FROM Issue_Technology UNION ALL
SELECT 'Repository', COUNT(*) FROM Repository UNION ALL
SELECT 'Branch', COUNT(*) FROM Branch UNION ALL
SELECT 'Code_Commit', COUNT(*) FROM Code_Commit UNION ALL
SELECT 'Pull_Request', COUNT(*) FROM Pull_Request UNION ALL
SELECT 'Code_Review', COUNT(*) FROM Code_Review UNION ALL
SELECT 'Metric_Report', COUNT(*) FROM Metric_Report UNION ALL
SELECT 'Audit_Log', COUNT(*) FROM Audit_Log;
GO
