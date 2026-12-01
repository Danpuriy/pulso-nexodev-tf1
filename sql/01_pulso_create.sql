/* =====================================================================
   PULSO - NexoDev
   Script de creación de la base de datos relacional (SQL Server)
   Curso: Base de Datos - UPC 2026-02 - NRC 8850
   Basado en el Diagrama Entidad-Relación Físico (sección 4.2.1)

   Versión TB2 - Corrección de las observaciones del docente:
     1. Developer y Project_Member: se elimina Developer.id_role. El rol
        se asigna por proyecto y solo se guarda en Project_Member.
     2. Doble relación Issue - Task_State: se elimina Issue.id_task_state.
        El estado actual es el último registro de Issue_Status_History
        (vista vw_Issue_EstadoActual en 03_pulso_consultas.sql).
     3. Issue_Status_History - Task_State: se elimina estado_anterior.
        El estado anterior se obtiene del registro previo con LAG.
     Resultado: 21 tablas, 128 columnas y 33 claves foráneas.

   Convención de nombres de restricciones:
     PK_<Tabla>                 Clave primaria
     FK_<Tabla>_<TablaRef>      Clave foránea
     UQ_<Tabla>_<columna>       Restricción de unicidad
     CK_<Tabla>_<columna>       Restricción de verificación
     DF_<Tabla>_<columna>       Valor por defecto
   ===================================================================== */

-- La estructura cambió respecto del TB1, por lo que la base se vuelve a crear
-- desde cero. ATENCIÓN: esto elimina la base Pulso existente y sus datos de prueba.
USE master;
GO
IF DB_ID('Pulso') IS NOT NULL
BEGIN
    ALTER DATABASE Pulso SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE Pulso;
END
GO

CREATE DATABASE Pulso;
GO

USE Pulso;
GO

/* =====================================================================
   1. TABLAS CATÁLOGO (sin dependencias)
   ===================================================================== */

CREATE TABLE Role (
    id_role       INT IDENTITY(1,1) NOT NULL,
    nombre_rol    VARCHAR(50)       NOT NULL,
    descripcion   VARCHAR(255)      NULL,
    activo        BIT               NOT NULL CONSTRAINT DF_Role_activo DEFAULT (1),
    CONSTRAINT PK_Role PRIMARY KEY (id_role),
    CONSTRAINT UQ_Role_nombre_rol UNIQUE (nombre_rol)
);
GO

CREATE TABLE Department (
    id_department      INT IDENTITY(1,1) NOT NULL,
    nombre_department  VARCHAR(80)       NOT NULL,
    descripcion        VARCHAR(255)      NULL,
    CONSTRAINT PK_Department PRIMARY KEY (id_department),
    CONSTRAINT UQ_Department_nombre_department UNIQUE (nombre_department)
);
GO

CREATE TABLE Task_State (
    id_task_state  INT IDENTITY(1,1) NOT NULL,
    nombre_estado  VARCHAR(40)       NOT NULL,
    orden          TINYINT           NOT NULL,
    es_final       BIT               NOT NULL CONSTRAINT DF_Task_State_es_final DEFAULT (0),
    CONSTRAINT PK_Task_State PRIMARY KEY (id_task_state),
    CONSTRAINT UQ_Task_State_nombre_estado UNIQUE (nombre_estado),
    CONSTRAINT UQ_Task_State_orden UNIQUE (orden)
);
GO

CREATE TABLE Technology_Category (
    id_technology_category  INT IDENTITY(1,1) NOT NULL,
    nombre_categoria        VARCHAR(60)       NOT NULL,
    descripcion             VARCHAR(255)      NULL,
    CONSTRAINT PK_Technology_Category PRIMARY KEY (id_technology_category),
    CONSTRAINT UQ_Technology_Category_nombre_categoria UNIQUE (nombre_categoria)
);
GO

CREATE TABLE Project (
    id_project          INT IDENTITY(1,1) NOT NULL,
    nombre_project      VARCHAR(120)      NOT NULL,
    descripcion         VARCHAR(500)      NULL,
    fecha_inicio        DATE              NOT NULL,
    fecha_fin_estimada  DATE              NULL,
    estado_project      VARCHAR(20)       NOT NULL CONSTRAINT DF_Project_estado_project DEFAULT ('activo'),
    CONSTRAINT PK_Project PRIMARY KEY (id_project),
    CONSTRAINT CK_Project_estado_project CHECK (estado_project IN ('activo', 'en pausa', 'finalizado')),
    CONSTRAINT CK_Project_fechas CHECK (fecha_fin_estimada IS NULL OR fecha_fin_estimada >= fecha_inicio)
);
GO

/* =====================================================================
   2. PERSONAS Y EQUIPOS
   ===================================================================== */

-- Corrección 1: sin id_role. Un desarrollador puede cumplir roles distintos
-- en cada proyecto; el rol depende de su participación (Project_Member).
CREATE TABLE Developer (
    id_developer   INT IDENTITY(1,1) NOT NULL,
    nombres        VARCHAR(80)       NOT NULL,
    apellidos      VARCHAR(80)       NOT NULL,
    correo         VARCHAR(120)      NOT NULL,
    username_vcs   VARCHAR(80)       NULL,
    id_department  INT               NULL,
    fecha_ingreso  DATE              NOT NULL CONSTRAINT DF_Developer_fecha_ingreso DEFAULT (CAST(GETDATE() AS DATE)),
    estado         VARCHAR(20)       NOT NULL CONSTRAINT DF_Developer_estado DEFAULT ('activo'),
    CONSTRAINT PK_Developer PRIMARY KEY (id_developer),
    CONSTRAINT UQ_Developer_correo UNIQUE (correo),
    CONSTRAINT CK_Developer_correo CHECK (correo LIKE '%_@_%._%'),
    CONSTRAINT CK_Developer_estado CHECK (estado IN ('activo', 'inactivo')),
    CONSTRAINT FK_Developer_Department FOREIGN KEY (id_department) REFERENCES Department (id_department)
);
GO

CREATE TABLE Project_Member (
    id_project_member  INT IDENTITY(1,1) NOT NULL,
    id_project         INT               NOT NULL,
    id_developer       INT               NOT NULL,
    id_role            INT               NOT NULL,
    fecha_asignacion   DATE              NOT NULL CONSTRAINT DF_Project_Member_fecha_asignacion DEFAULT (CAST(GETDATE() AS DATE)),
    fecha_salida       DATE              NULL,
    CONSTRAINT PK_Project_Member PRIMARY KEY (id_project_member),
    CONSTRAINT UQ_Project_Member_project_developer UNIQUE (id_project, id_developer),
    CONSTRAINT CK_Project_Member_fechas CHECK (fecha_salida IS NULL OR fecha_salida >= fecha_asignacion),
    CONSTRAINT FK_Project_Member_Project FOREIGN KEY (id_project) REFERENCES Project (id_project),
    CONSTRAINT FK_Project_Member_Developer FOREIGN KEY (id_developer) REFERENCES Developer (id_developer),
    CONSTRAINT FK_Project_Member_Role FOREIGN KEY (id_role) REFERENCES Role (id_role)
);
GO

CREATE TABLE Sprint (
    id_sprint        INT IDENTITY(1,1) NOT NULL,
    id_project       INT               NOT NULL,
    nombre_sprint    VARCHAR(80)       NOT NULL,
    fecha_inicio     DATE              NOT NULL,
    fecha_fin        DATE              NOT NULL,
    objetivo_sprint  VARCHAR(500)      NULL,
    CONSTRAINT PK_Sprint PRIMARY KEY (id_sprint),
    CONSTRAINT UQ_Sprint_project_nombre UNIQUE (id_project, nombre_sprint),
    CONSTRAINT CK_Sprint_fechas CHECK (fecha_fin >= fecha_inicio),
    CONSTRAINT FK_Sprint_Project FOREIGN KEY (id_project) REFERENCES Project (id_project)
);
GO

/* =====================================================================
   3. GESTIÓN DE INCIDENCIAS
   ===================================================================== */

-- Corrección 2: sin id_task_state. El estado actual se obtiene del último
-- registro de Issue_Status_History. fecha_cierre la actualiza el trigger
-- trg_Issue_Status_History_Control al pasar a un estado final.
CREATE TABLE Issue (
    id_issue               INT IDENTITY(1,1) NOT NULL,
    id_project             INT               NOT NULL,
    id_sprint              INT               NULL,
    id_developer_asignado  INT               NULL,
    id_developer_reporta   INT               NOT NULL,
    titulo                 VARCHAR(150)      NOT NULL,
    descripcion            VARCHAR(2000)     NULL,
    tipo_issue             VARCHAR(30)       NOT NULL,
    prioridad              VARCHAR(20)       NOT NULL CONSTRAINT DF_Issue_prioridad DEFAULT ('media'),
    estimacion_horas       DECIMAL(6,2)      NULL,
    fecha_creacion         DATETIME2         NOT NULL CONSTRAINT DF_Issue_fecha_creacion DEFAULT (SYSDATETIME()),
    fecha_cierre           DATETIME2         NULL,
    CONSTRAINT PK_Issue PRIMARY KEY (id_issue),
    CONSTRAINT CK_Issue_tipo_issue CHECK (tipo_issue IN ('bug', 'historia de usuario', 'tarea', 'requerimiento')),
    CONSTRAINT CK_Issue_prioridad CHECK (prioridad IN ('baja', 'media', 'alta', 'critica')),
    CONSTRAINT CK_Issue_estimacion_horas CHECK (estimacion_horas IS NULL OR estimacion_horas >= 0),
    CONSTRAINT CK_Issue_fechas CHECK (fecha_cierre IS NULL OR fecha_cierre >= fecha_creacion),
    CONSTRAINT FK_Issue_Project FOREIGN KEY (id_project) REFERENCES Project (id_project),
    CONSTRAINT FK_Issue_Sprint FOREIGN KEY (id_sprint) REFERENCES Sprint (id_sprint),
    CONSTRAINT FK_Issue_Developer_asignado FOREIGN KEY (id_developer_asignado) REFERENCES Developer (id_developer),
    CONSTRAINT FK_Issue_Developer_reporta FOREIGN KEY (id_developer_reporta) REFERENCES Developer (id_developer)
);
GO

-- Corrección 3: sin estado_anterior. Cada registro guarda solo el estado al
-- que pasa la incidencia; el estado anterior es el del registro previo.
-- El primer registro de cada incidencia es su estado inicial (Por hacer).
CREATE TABLE Issue_Status_History (
    id_issue_status_history  INT IDENTITY(1,1) NOT NULL,
    id_issue                 INT               NOT NULL,
    estado_nuevo             INT               NOT NULL,
    id_developer             INT               NOT NULL,
    fecha_cambio             DATETIME2         NOT NULL CONSTRAINT DF_Issue_Status_History_fecha_cambio DEFAULT (SYSDATETIME()),
    CONSTRAINT PK_Issue_Status_History PRIMARY KEY (id_issue_status_history),
    CONSTRAINT FK_Issue_Status_History_Issue FOREIGN KEY (id_issue) REFERENCES Issue (id_issue),
    CONSTRAINT FK_Issue_Status_History_Task_State_nuevo FOREIGN KEY (estado_nuevo) REFERENCES Task_State (id_task_state),
    CONSTRAINT FK_Issue_Status_History_Developer FOREIGN KEY (id_developer) REFERENCES Developer (id_developer)
);
GO

CREATE TABLE Issue_Comment (
    id_issue_comment  INT IDENTITY(1,1) NOT NULL,
    id_issue          INT               NOT NULL,
    id_developer      INT               NOT NULL,
    contenido         VARCHAR(2000)     NOT NULL,
    fecha_comentario  DATETIME2         NOT NULL CONSTRAINT DF_Issue_Comment_fecha_comentario DEFAULT (SYSDATETIME()),
    CONSTRAINT PK_Issue_Comment PRIMARY KEY (id_issue_comment),
    CONSTRAINT FK_Issue_Comment_Issue FOREIGN KEY (id_issue) REFERENCES Issue (id_issue),
    CONSTRAINT FK_Issue_Comment_Developer FOREIGN KEY (id_developer) REFERENCES Developer (id_developer)
);
GO

/* =====================================================================
   4. CONTROL DE VERSIONES
   ===================================================================== */

CREATE TABLE Repository (
    id_repository      INT IDENTITY(1,1) NOT NULL,
    id_project         INT               NOT NULL,
    nombre_repository  VARCHAR(120)      NOT NULL,
    url_repository     VARCHAR(300)      NOT NULL,
    plataforma         VARCHAR(20)       NOT NULL,
    fecha_vinculacion  DATETIME2         NOT NULL CONSTRAINT DF_Repository_fecha_vinculacion DEFAULT (SYSDATETIME()),
    CONSTRAINT PK_Repository PRIMARY KEY (id_repository),
    CONSTRAINT UQ_Repository_url_repository UNIQUE (url_repository),
    CONSTRAINT CK_Repository_plataforma CHECK (plataforma IN ('github', 'gitlab')),
    CONSTRAINT FK_Repository_Project FOREIGN KEY (id_project) REFERENCES Project (id_project)
);
GO

CREATE TABLE Branch (
    id_branch       INT IDENTITY(1,1) NOT NULL,
    id_repository   INT               NOT NULL,
    nombre_branch   VARCHAR(150)      NOT NULL,
    fecha_creacion  DATETIME2         NOT NULL CONSTRAINT DF_Branch_fecha_creacion DEFAULT (SYSDATETIME()),
    activa          BIT               NOT NULL CONSTRAINT DF_Branch_activa DEFAULT (1),
    CONSTRAINT PK_Branch PRIMARY KEY (id_branch),
    CONSTRAINT UQ_Branch_repository_nombre UNIQUE (id_repository, nombre_branch),
    CONSTRAINT FK_Branch_Repository FOREIGN KEY (id_repository) REFERENCES Repository (id_repository)
);
GO

-- Se nombra Code_Commit porque COMMIT es palabra reservada en T-SQL
CREATE TABLE Code_Commit (
    id_commit          INT IDENTITY(1,1) NOT NULL,
    id_branch          INT               NOT NULL,
    id_developer       INT               NULL,   -- NULL si el autor del commit no está registrado en Pulso
    id_issue           INT               NULL,   -- NULL si el commit no está vinculado a una incidencia
    hash_commit        CHAR(40)          NOT NULL,
    mensaje_commit     VARCHAR(500)      NOT NULL,
    lineas_agregadas   INT               NULL,
    lineas_eliminadas  INT               NULL,
    fecha_commit       DATETIME2         NOT NULL,
    CONSTRAINT PK_Code_Commit PRIMARY KEY (id_commit),
    CONSTRAINT UQ_Code_Commit_hash_commit UNIQUE (hash_commit),
    CONSTRAINT CK_Code_Commit_hash_commit CHECK (LEN(hash_commit) = 40),
    CONSTRAINT CK_Code_Commit_lineas CHECK ((lineas_agregadas IS NULL OR lineas_agregadas >= 0)
                                        AND (lineas_eliminadas IS NULL OR lineas_eliminadas >= 0)),
    CONSTRAINT FK_Code_Commit_Branch FOREIGN KEY (id_branch) REFERENCES Branch (id_branch),
    CONSTRAINT FK_Code_Commit_Developer FOREIGN KEY (id_developer) REFERENCES Developer (id_developer),
    CONSTRAINT FK_Code_Commit_Issue FOREIGN KEY (id_issue) REFERENCES Issue (id_issue)
);
GO

CREATE TABLE Pull_Request (
    id_pull_request    INT IDENTITY(1,1) NOT NULL,
    id_repository      INT               NOT NULL,
    id_branch_origen   INT               NOT NULL,
    id_branch_destino  INT               NOT NULL,
    id_developer       INT               NOT NULL,
    id_issue           INT               NULL,
    titulo             VARCHAR(200)      NOT NULL,
    estado_pr          VARCHAR(20)       NOT NULL CONSTRAINT DF_Pull_Request_estado_pr DEFAULT ('abierto'),
    fecha_creacion     DATETIME2         NOT NULL CONSTRAINT DF_Pull_Request_fecha_creacion DEFAULT (SYSDATETIME()),
    fecha_cierre       DATETIME2         NULL,
    CONSTRAINT PK_Pull_Request PRIMARY KEY (id_pull_request),
    CONSTRAINT CK_Pull_Request_estado_pr CHECK (estado_pr IN ('abierto', 'aprobado', 'rechazado', 'fusionado')),
    CONSTRAINT CK_Pull_Request_ramas CHECK (id_branch_origen <> id_branch_destino),
    CONSTRAINT CK_Pull_Request_fechas CHECK (fecha_cierre IS NULL OR fecha_cierre >= fecha_creacion),
    CONSTRAINT FK_Pull_Request_Repository FOREIGN KEY (id_repository) REFERENCES Repository (id_repository),
    CONSTRAINT FK_Pull_Request_Branch_origen FOREIGN KEY (id_branch_origen) REFERENCES Branch (id_branch),
    CONSTRAINT FK_Pull_Request_Branch_destino FOREIGN KEY (id_branch_destino) REFERENCES Branch (id_branch),
    CONSTRAINT FK_Pull_Request_Developer FOREIGN KEY (id_developer) REFERENCES Developer (id_developer),
    CONSTRAINT FK_Pull_Request_Issue FOREIGN KEY (id_issue) REFERENCES Issue (id_issue)
);
GO

CREATE TABLE Code_Review (
    id_code_review        INT IDENTITY(1,1) NOT NULL,
    id_pull_request       INT               NOT NULL,
    id_developer_revisor  INT               NOT NULL,
    comentario            VARCHAR(2000)     NULL,
    resultado_review      VARCHAR(30)       NOT NULL,
    fecha_review          DATETIME2         NOT NULL CONSTRAINT DF_Code_Review_fecha_review DEFAULT (SYSDATETIME()),
    CONSTRAINT PK_Code_Review PRIMARY KEY (id_code_review),
    CONSTRAINT CK_Code_Review_resultado_review CHECK (resultado_review IN ('aprobado', 'cambios solicitados', 'rechazado')),
    CONSTRAINT FK_Code_Review_Pull_Request FOREIGN KEY (id_pull_request) REFERENCES Pull_Request (id_pull_request),
    CONSTRAINT FK_Code_Review_Developer FOREIGN KEY (id_developer_revisor) REFERENCES Developer (id_developer)
);
GO

/* =====================================================================
   5. STACK TECNOLÓGICO
   ===================================================================== */

CREATE TABLE Technology (
    id_technology           INT IDENTITY(1,1) NOT NULL,
    id_technology_category  INT               NOT NULL,
    nombre_technology       VARCHAR(80)       NOT NULL,
    version                 VARCHAR(30)       NULL,
    CONSTRAINT PK_Technology PRIMARY KEY (id_technology),
    CONSTRAINT UQ_Technology_nombre_version UNIQUE (nombre_technology, version),
    CONSTRAINT FK_Technology_Technology_Category FOREIGN KEY (id_technology_category) REFERENCES Technology_Category (id_technology_category)
);
GO

CREATE TABLE Project_Technology (
    id_project_technology  INT IDENTITY(1,1) NOT NULL,
    id_project             INT               NOT NULL,
    id_technology          INT               NOT NULL,
    fecha_incorporacion    DATE              NOT NULL CONSTRAINT DF_Project_Technology_fecha_incorporacion DEFAULT (CAST(GETDATE() AS DATE)),
    es_principal           BIT               NOT NULL CONSTRAINT DF_Project_Technology_es_principal DEFAULT (0),
    CONSTRAINT PK_Project_Technology PRIMARY KEY (id_project_technology),
    CONSTRAINT UQ_Project_Technology_project_technology UNIQUE (id_project, id_technology),
    CONSTRAINT FK_Project_Technology_Project FOREIGN KEY (id_project) REFERENCES Project (id_project),
    CONSTRAINT FK_Project_Technology_Technology FOREIGN KEY (id_technology) REFERENCES Technology (id_technology)
);
GO

CREATE TABLE Issue_Technology (
    id_issue_technology  INT IDENTITY(1,1) NOT NULL,
    id_issue             INT               NOT NULL,
    id_technology        INT               NOT NULL,
    CONSTRAINT PK_Issue_Technology PRIMARY KEY (id_issue_technology),
    CONSTRAINT UQ_Issue_Technology_issue_technology UNIQUE (id_issue, id_technology),
    CONSTRAINT FK_Issue_Technology_Issue FOREIGN KEY (id_issue) REFERENCES Issue (id_issue),
    CONSTRAINT FK_Issue_Technology_Technology FOREIGN KEY (id_technology) REFERENCES Technology (id_technology)
);
GO

/* =====================================================================
   6. MÉTRICAS Y AUDITORÍA
   ===================================================================== */

CREATE TABLE Metric_Report (
    id_metric_report             INT IDENTITY(1,1) NOT NULL,
    id_project                   INT               NOT NULL,
    tipo_periodo                 VARCHAR(20)       NOT NULL,
    fecha_inicio_periodo         DATE              NOT NULL,
    fecha_fin_periodo            DATE              NOT NULL,
    tiempo_promedio_resolucion   DECIMAL(10,2)     NULL,   -- en horas
    frecuencia_despliegue        INT               NULL,
    tasa_fallos                  DECIMAL(5,2)      NULL,   -- porcentaje 0-100
    fecha_generacion             DATETIME2         NOT NULL CONSTRAINT DF_Metric_Report_fecha_generacion DEFAULT (SYSDATETIME()),
    CONSTRAINT PK_Metric_Report PRIMARY KEY (id_metric_report),
    CONSTRAINT CK_Metric_Report_tipo_periodo CHECK (tipo_periodo IN ('semanal', 'mensual', 'sprint')),
    CONSTRAINT CK_Metric_Report_fechas CHECK (fecha_fin_periodo >= fecha_inicio_periodo),
    CONSTRAINT CK_Metric_Report_tiempo CHECK (tiempo_promedio_resolucion IS NULL OR tiempo_promedio_resolucion >= 0),
    CONSTRAINT CK_Metric_Report_frecuencia CHECK (frecuencia_despliegue IS NULL OR frecuencia_despliegue >= 0),
    CONSTRAINT CK_Metric_Report_tasa_fallos CHECK (tasa_fallos IS NULL OR tasa_fallos BETWEEN 0 AND 100),
    CONSTRAINT FK_Metric_Report_Project FOREIGN KEY (id_project) REFERENCES Project (id_project)
);
GO

CREATE TABLE Audit_Log (
    id_audit_log         BIGINT IDENTITY(1,1) NOT NULL,
    id_developer         INT                  NULL,   -- NULL si la acción la ejecuta el sistema
    accion               VARCHAR(20)          NOT NULL,
    entidad_afectada     VARCHAR(80)          NOT NULL,
    id_registro_afectado VARCHAR(50)          NULL,
    valores_anteriores   NVARCHAR(MAX)        NULL,
    valores_nuevos       NVARCHAR(MAX)        NULL,
    ip_origen            VARCHAR(45)          NULL,   -- 45 caracteres admite IPv6
    fecha_accion         DATETIME2            NOT NULL CONSTRAINT DF_Audit_Log_fecha_accion DEFAULT (SYSDATETIME()),
    CONSTRAINT PK_Audit_Log PRIMARY KEY (id_audit_log),
    CONSTRAINT CK_Audit_Log_accion CHECK (accion IN ('creacion', 'edicion', 'eliminacion')),
    CONSTRAINT FK_Audit_Log_Developer FOREIGN KEY (id_developer) REFERENCES Developer (id_developer)
);
GO

/* =====================================================================
   7. DATOS INICIALES DE CATÁLOGOS
   ===================================================================== */

INSERT INTO Role (nombre_rol, descripcion) VALUES
 ('Administrador',   'Gestiona usuarios, configuración y auditoría de la plataforma'),
 ('Tech Lead',       'Lidera técnicamente el proyecto y revisa la calidad del código'),
 ('Project Manager', 'Planifica sprints y da seguimiento al avance del proyecto'),
 ('Desarrollador',   'Implementa funcionalidades y resuelve incidencias');

INSERT INTO Task_State (nombre_estado, orden, es_final) VALUES
 ('Por hacer',   1, 0),
 ('En progreso', 2, 0),
 ('En revisión', 3, 0),
 ('Finalizado',  4, 1);

INSERT INTO Technology_Category (nombre_categoria, descripcion) VALUES
 ('Frontend',               'Tecnologías de interfaz de usuario'),
 ('Backend',                'Lenguajes y frameworks del lado del servidor'),
 ('Base de Datos',          'Motores de bases de datos relacionales y no relacionales'),
 ('Infraestructura/DevOps', 'Contenedores, CI/CD y despliegue');
GO

/* =====================================================================
   8. VERIFICACIÓN (para la captura de evidencia del informe)
   ===================================================================== */

-- Lista las 21 tablas creadas con su cantidad de columnas (128 en total)
SELECT t.name AS tabla,
       COUNT(c.column_id) AS columnas
FROM sys.tables t
JOIN sys.columns c ON c.object_id = t.object_id
GROUP BY t.name
ORDER BY t.name;

-- Total de claves foráneas creadas (33)
SELECT COUNT(*) AS total_claves_foraneas FROM sys.foreign_keys;
GO
