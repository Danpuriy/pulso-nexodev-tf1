/* =====================================================================
   PULSO - NexoDev
   Consultas, procedimientos almacenados, funciones, vistas y triggers
   (SQL Server)
   Curso: Base de Datos - UPC 2026-02 - NRC 8850
   Requiere: 01_pulso_create.sql y 02_pulso_insert.sql

   Distribución: 3 consultas por integrante (sección 4.4.1 del informe)
     Q01-Q03  Espinoza Rios, Marilyn Areli
     Q04-Q06  Lagos Guillen, Jhean Carlos
     Q07-Q09  Mina Huanachin, Esneider Johan
     Q10-Q12  More Vasquez, Brenda Yanina
     Q13-Q15  Rodriguez Espinoza, Daniel Kevin
     Q16-Q18  Sarmiento Mendoza, Alessandro Franco
     Triggers adicionales: T01-T04
   Sección final: índices y análisis de planes de ejecución.

   Códigos de error propios (THROW): 50001-50099
   ===================================================================== */
USE Pulso;
GO

/* =====================================================================
   OBJETO BASE: vw_Issue_EstadoActual
   Corrección TB2: Issue ya no guarda id_task_state. El estado actual de
   cada incidencia es el estado_nuevo de su último registro en
   Issue_Status_History. Esta vista lo expone para todas las consultas,
   evitando la doble relación Issue - Task_State.
   ===================================================================== */
CREATE OR ALTER VIEW vw_Issue_EstadoActual
AS
SELECT i.id_issue,
       ult.estado_nuevo   AS id_task_state,
       ts.nombre_estado,
       ts.orden,
       ts.es_final,
       ult.fecha_cambio   AS fecha_estado,
       ult.id_developer   AS id_developer_ultimo_cambio
FROM Issue i
CROSS APPLY (SELECT TOP (1) h.estado_nuevo, h.fecha_cambio, h.id_developer
             FROM Issue_Status_History h
             WHERE h.id_issue = i.id_issue
             ORDER BY h.fecha_cambio DESC, h.id_issue_status_history DESC) ult
JOIN Task_State ts ON ts.id_task_state = ult.estado_nuevo;
GO

-- Estado actual de las incidencias de Pulso Core
SELECT * FROM vw_Issue_EstadoActual WHERE id_issue IN (SELECT id_issue FROM Issue WHERE id_project = 1);
GO

/* #####################################################################
   ESPINOZA RIOS, MARILYN ARELI
   ##################################################################### */

/* ---------------------------------------------------------------------
   Q01. usp_ReporteResolucionPorDesarrollador            (RF13, RF14)
   Propósito: tiempo promedio de resolución (horas) de las incidencias
   cerradas por cada desarrollador, comparado con el promedio general.
   Solo se listan desarrolladores con un mínimo de incidencias cerradas.
   Técnicas: JOIN con la vista de estado actual, GROUP BY, HAVING,
   subconsulta escalar, TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_ReporteResolucionPorDesarrollador
    @id_project    INT = NULL,     -- NULL = todos los proyectos
    @min_cerradas  INT = 2
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @min_cerradas < 1
            THROW 50001, 'El mínimo de incidencias cerradas debe ser mayor o igual a 1.', 1;

        IF @id_project IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM Project WHERE id_project = @id_project)
            THROW 50002, 'El proyecto indicado no existe.', 1;

        SELECT d.id_developer,
               d.nombres + ' ' + d.apellidos                                   AS desarrollador,
               r.nombre_rol,
               COUNT(*)                                                         AS incidencias_cerradas,
               CAST(AVG(DATEDIFF(MINUTE, i.fecha_creacion, i.fecha_cierre) / 60.0) AS DECIMAL(10,2)) AS horas_promedio,
               CAST(MIN(DATEDIFF(MINUTE, i.fecha_creacion, i.fecha_cierre) / 60.0) AS DECIMAL(10,2)) AS horas_minimo,
               CAST(MAX(DATEDIFF(MINUTE, i.fecha_creacion, i.fecha_cierre) / 60.0) AS DECIMAL(10,2)) AS horas_maximo,
               -- Subconsulta: promedio general del mismo alcance para comparar
               CAST((SELECT AVG(DATEDIFF(MINUTE, i2.fecha_creacion, i2.fecha_cierre) / 60.0)
                     FROM Issue i2
                     WHERE i2.fecha_cierre IS NOT NULL
                       AND (@id_project IS NULL OR i2.id_project = @id_project)) AS DECIMAL(10,2)) AS horas_promedio_general
        FROM Issue i
        JOIN vw_Issue_EstadoActual ea ON ea.id_issue = i.id_issue
        JOIN Developer d   ON d.id_developer   = i.id_developer_asignado
        -- El rol se toma de la participación en el proyecto de la incidencia
        JOIN Project_Member pm ON pm.id_project = i.id_project AND pm.id_developer = d.id_developer
        JOIN Role r        ON r.id_role        = pm.id_role
        WHERE ea.es_final = 1
          AND (@id_project IS NULL OR i.id_project = @id_project)
        GROUP BY d.id_developer, d.nombres, d.apellidos, r.nombre_rol
        HAVING COUNT(*) >= @min_cerradas
        ORDER BY horas_promedio DESC;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
EXEC usp_ReporteResolucionPorDesarrollador;                       -- todos los proyectos
EXEC usp_ReporteResolucionPorDesarrollador @id_project = 1, @min_cerradas = 1;
EXEC usp_ReporteResolucionPorDesarrollador @min_cerradas = 0;     -- error controlado 50001
GO

/* ---------------------------------------------------------------------
   Q02. usp_ReporteCargaTrabajo                           (RF02, RF14)
   Propósito: reporte de carga de trabajo de los desarrolladores de un
   proyecto. Recorre a cada miembro con un CURSOR y lo clasifica con
   IF-ELSE según sus incidencias abiertas y las horas pendientes.
   Técnicas: CURSOR, IF-ELSE, tabla variable, PRINT, TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_ReporteCargaTrabajo
    @id_project INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @reporte TABLE (
        id_developer       INT,
        desarrollador      VARCHAR(170),
        abiertas           INT,
        criticas_altas     INT,
        horas_pendientes   DECIMAL(8,2),
        clasificacion      VARCHAR(30),
        recomendacion      VARCHAR(200)
    );
    DECLARE @id_dev INT, @nombre VARCHAR(170), @abiertas INT, @criticas INT, @horas DECIMAL(8,2);
    DECLARE @clasif VARCHAR(30), @recom VARCHAR(200);

    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM Project WHERE id_project = @id_project)
            THROW 50003, 'El proyecto indicado no existe.', 1;

        IF (SELECT estado_project FROM Project WHERE id_project = @id_project) = 'finalizado'
            PRINT 'Aviso: el proyecto está finalizado; el reporte es solo referencial.';

        DECLARE cur_carga CURSOR LOCAL FAST_FORWARD FOR
            SELECT d.id_developer, d.nombres + ' ' + d.apellidos
            FROM Project_Member pm
            JOIN Developer d ON d.id_developer = pm.id_developer
            WHERE pm.id_project = @id_project
              AND pm.fecha_salida IS NULL
              AND d.estado = 'activo'
            ORDER BY d.apellidos;

        OPEN cur_carga;
        FETCH NEXT FROM cur_carga INTO @id_dev, @nombre;

        PRINT '=== Reporte de carga de trabajo - proyecto ' + CAST(@id_project AS VARCHAR(10)) + ' ===';

        WHILE @@FETCH_STATUS = 0
        BEGIN
            SELECT @abiertas = COUNT(*),
                   @criticas = SUM(CASE WHEN i.prioridad IN ('alta', 'critica') THEN 1 ELSE 0 END),
                   @horas    = ISNULL(SUM(i.estimacion_horas), 0)
            FROM Issue i
            JOIN vw_Issue_EstadoActual ea ON ea.id_issue = i.id_issue
            WHERE i.id_project = @id_project
              AND i.id_developer_asignado = @id_dev
              AND ea.es_final = 0;

            SET @criticas = ISNULL(@criticas, 0);

            IF @abiertas >= 4 OR (@criticas >= 2 AND @horas >= 16)
            BEGIN
                SET @clasif = 'Sobrecargado';
                SET @recom  = 'Redistribuir incidencias o mover prioridades al siguiente sprint.';
            END
            ELSE IF @abiertas BETWEEN 2 AND 3
            BEGIN
                SET @clasif = 'Carga normal';
                SET @recom  = 'Mantener la asignación actual.';
            END
            ELSE IF @abiertas = 1
            BEGIN
                SET @clasif = 'Carga baja';
                SET @recom  = 'Puede apoyar en code reviews.';
            END
            ELSE
            BEGIN
                SET @clasif = 'Disponible';
                SET @recom  = 'Asignar incidencias pendientes sin responsable.';
            END

            INSERT INTO @reporte VALUES (@id_dev, @nombre, @abiertas, @criticas, @horas, @clasif, @recom);
            PRINT @nombre + ': ' + CAST(@abiertas AS VARCHAR(5)) + ' abiertas -> ' + @clasif;

            FETCH NEXT FROM cur_carga INTO @id_dev, @nombre;
        END

        CLOSE cur_carga;
        DEALLOCATE cur_carga;

        SELECT * FROM @reporte ORDER BY abiertas DESC, horas_pendientes DESC;
    END TRY
    BEGIN CATCH
        IF CURSOR_STATUS('local', 'cur_carga') >= 0  CLOSE cur_carga;
        IF CURSOR_STATUS('local', 'cur_carga') >= -1 DEALLOCATE cur_carga;
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
EXEC usp_ReporteCargaTrabajo @id_project = 1;
EXEC usp_ReporteCargaTrabajo @id_project = 2;
EXEC usp_ReporteCargaTrabajo @id_project = 99;   -- error controlado 50003
GO

/* ---------------------------------------------------------------------
   T01. trg_Issue_Status_History_Control                   (RF05, RF06)
   Tipo: trigger de control e histórico.
   Propósito: el historial es ahora la única fuente del estado de una
   incidencia. Al registrar un cambio de estado, el trigger:
     1) Control: rechaza el registro si el estado nuevo es igual al
        estado anterior de la misma incidencia (cambio sin efecto).
     2) Histórico: actualiza Issue.fecha_cierre con la fecha del cambio
        cuando la incidencia pasa a un estado final, y la limpia si se
        reabre.
   El estado anterior ya no se guarda: se obtiene del registro previo.
   --------------------------------------------------------------------- */
CREATE OR ALTER TRIGGER trg_Issue_Status_History_Control
ON Issue_Status_History
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (SELECT 1
               FROM inserted i
               CROSS APPLY (SELECT TOP (1) h.estado_nuevo
                            FROM Issue_Status_History h
                            WHERE h.id_issue = i.id_issue
                              AND h.id_issue_status_history <> i.id_issue_status_history
                              AND h.fecha_cambio <= i.fecha_cambio
                            ORDER BY h.fecha_cambio DESC, h.id_issue_status_history DESC) prev
               WHERE prev.estado_nuevo = i.estado_nuevo)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50030, 'La incidencia ya se encuentra en ese estado; el cambio no se registró.', 1;
    END

    UPDATE iss
       SET fecha_cierre = CASE WHEN ea.es_final = 1 THEN ea.fecha_estado ELSE NULL END
    FROM Issue iss
    JOIN vw_Issue_EstadoActual ea ON ea.id_issue = iss.id_issue
    WHERE iss.id_issue IN (SELECT id_issue FROM inserted);
END;
GO

-- Prueba 1: la incidencia 12 pasa de "Por hacer" a "En progreso"
BEGIN TRANSACTION;
    INSERT INTO Issue_Status_History (id_issue, estado_nuevo, id_developer) VALUES (12, 2, 6);
    -- El estado anterior se obtiene con LAG, sin guardarlo
    SELECT h.id_issue,
           LAG(tn.nombre_estado) OVER (PARTITION BY h.id_issue ORDER BY h.fecha_cambio) AS estado_anterior,
           tn.nombre_estado AS estado_nuevo, h.id_developer, h.fecha_cambio
    FROM Issue_Status_History h JOIN Task_State tn ON tn.id_task_state = h.estado_nuevo
    WHERE h.id_issue = 12 ORDER BY h.fecha_cambio;
    SELECT * FROM vw_Issue_EstadoActual WHERE id_issue = 12;
ROLLBACK TRANSACTION;
GO

-- Prueba 2: registrar otra vez el mismo estado -> error 50030
BEGIN TRY
    INSERT INTO Issue_Status_History (id_issue, estado_nuevo, id_developer) VALUES (12, 1, 6);
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
END CATCH
GO


/* #####################################################################
   LAGOS GUILLEN, JHEAN CARLOS
   ##################################################################### */

/* ---------------------------------------------------------------------
   Q04. usp_TecnologiasConMasIncidencias                   (RF12, RF13)
   Propósito: identificar qué tecnologías concentran más incidencias,
   cuántas son bugs y cuántas críticas/altas, y qué porcentaje del total
   representan.
   Técnicas: JOIN múltiple, GROUP BY, HAVING, subconsulta, TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_TecnologiasConMasIncidencias
    @min_incidencias INT  = 3,
    @desde           DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @min_incidencias < 1
            THROW 50004, 'El mínimo de incidencias debe ser mayor o igual a 1.', 1;
        IF @desde > CAST(GETDATE() AS DATE)
            THROW 50005, 'La fecha de inicio no puede ser futura.', 1;

        SELECT t.nombre_technology,
               tc.nombre_categoria,
               COUNT(DISTINCT i.id_issue)                                        AS total_incidencias,
               SUM(CASE WHEN i.tipo_issue = 'bug' THEN 1 ELSE 0 END)              AS bugs,
               SUM(CASE WHEN i.prioridad IN ('alta', 'critica') THEN 1 ELSE 0 END) AS altas_criticas,
               CAST(100.0 * COUNT(DISTINCT i.id_issue) /
                    (SELECT COUNT(*) FROM Issue x
                     WHERE @desde IS NULL OR x.fecha_creacion >= @desde) AS DECIMAL(5,2)) AS porcentaje_del_total
        FROM Issue_Technology it
        JOIN Issue i                ON i.id_issue = it.id_issue
        JOIN Technology t           ON t.id_technology = it.id_technology
        JOIN Technology_Category tc ON tc.id_technology_category = t.id_technology_category
        WHERE @desde IS NULL OR i.fecha_creacion >= @desde
        GROUP BY t.nombre_technology, tc.nombre_categoria
        HAVING COUNT(DISTINCT i.id_issue) >= @min_incidencias
        ORDER BY total_incidencias DESC;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
EXEC usp_TecnologiasConMasIncidencias;
EXEC usp_TecnologiasConMasIncidencias @min_incidencias = 2, @desde = '2026-09-01';
EXEC usp_TecnologiasConMasIncidencias @desde = '2030-01-01';   -- error controlado 50005
GO

/* ---------------------------------------------------------------------
   Q05. fn_HorasResolucion + usp_IncidenciasSobrePromedio  (RF06, RF13)
   Propósito: función escalar que devuelve las horas de resolución de
   una incidencia; se usa para listar las incidencias que tardaron más
   que el promedio de su propio proyecto (subconsulta correlacionada).
   --------------------------------------------------------------------- */
CREATE OR ALTER FUNCTION fn_HorasResolucion (@id_issue INT)
RETURNS DECIMAL(10,2)
AS
BEGIN
    DECLARE @horas DECIMAL(10,2);
    SELECT @horas = DATEDIFF(MINUTE, fecha_creacion, fecha_cierre) / 60.0
    FROM Issue
    WHERE id_issue = @id_issue AND fecha_cierre IS NOT NULL;
    RETURN @horas;   -- NULL si la incidencia sigue abierta
END;
GO

CREATE OR ALTER PROCEDURE usp_IncidenciasSobrePromedio
    @id_project INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @id_project IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM Project WHERE id_project = @id_project)
            THROW 50006, 'El proyecto indicado no existe.', 1;

        SELECT p.nombre_project,
               i.id_issue,
               i.titulo,
               i.tipo_issue,
               i.prioridad,
               dbo.fn_HorasResolucion(i.id_issue) AS horas_resolucion,
               CAST((SELECT AVG(DATEDIFF(MINUTE, x.fecha_creacion, x.fecha_cierre) / 60.0)
                     FROM Issue x
                     WHERE x.id_project = i.id_project AND x.fecha_cierre IS NOT NULL) AS DECIMAL(10,2)) AS promedio_proyecto
        FROM Issue i
        JOIN Project p ON p.id_project = i.id_project
        WHERE i.fecha_cierre IS NOT NULL
          AND (@id_project IS NULL OR i.id_project = @id_project)
          AND dbo.fn_HorasResolucion(i.id_issue) >
              (SELECT AVG(DATEDIFF(MINUTE, x.fecha_creacion, x.fecha_cierre) / 60.0)
               FROM Issue x
               WHERE x.id_project = i.id_project AND x.fecha_cierre IS NOT NULL)
        ORDER BY p.nombre_project, horas_resolucion DESC;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
SELECT id_issue, titulo, dbo.fn_HorasResolucion(id_issue) AS horas FROM Issue WHERE id_project = 3;
EXEC usp_IncidenciasSobrePromedio;
EXEC usp_IncidenciasSobrePromedio @id_project = 3;
GO

/* ---------------------------------------------------------------------
   Q06. usp_RegistrarIncidencia                             (RF04, RF12)
   Propósito: registrar una incidencia nueva de forma transaccional:
   inserta el Issue, su primer registro de historial (estado inicial) y las tecnologías
   afectadas (lista separada por comas). Valida que el proyecto esté
   activo, que el sprint pertenezca al proyecto, que el asignado sea
   miembro vigente y que las tecnologías formen parte del stack.
   Técnicas: transacción, TRY/CATCH, STRING_SPLIT, SCOPE_IDENTITY,
   parámetro OUTPUT.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_RegistrarIncidencia
    @id_project            INT,
    @id_sprint             INT          = NULL,
    @id_developer_reporta  INT,
    @id_developer_asignado INT          = NULL,
    @titulo                VARCHAR(150),
    @descripcion           VARCHAR(2000) = NULL,
    @tipo_issue            VARCHAR(30),
    @prioridad             VARCHAR(20)  = 'media',
    @estimacion_horas      DECIMAL(6,2) = NULL,
    @tecnologias           VARCHAR(200) = NULL,   -- ej. '1,4,9'
    @id_issue_nuevo        INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM Project WHERE id_project = @id_project AND estado_project = 'activo')
            THROW 50007, 'El proyecto no existe o no está activo.', 1;

        IF @id_sprint IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM Sprint WHERE id_sprint = @id_sprint AND id_project = @id_project)
            THROW 50008, 'El sprint no pertenece al proyecto indicado.', 1;

        IF @id_developer_asignado IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM Project_Member
                           WHERE id_project = @id_project
                             AND id_developer = @id_developer_asignado
                             AND fecha_salida IS NULL)
            THROW 50009, 'El desarrollador asignado no es miembro vigente del proyecto.', 1;

        IF @tecnologias IS NOT NULL AND EXISTS (
               SELECT 1
               FROM STRING_SPLIT(@tecnologias, ',') s
               WHERE NOT EXISTS (SELECT 1 FROM Project_Technology pt
                                 WHERE pt.id_project = @id_project
                                   AND pt.id_technology = TRY_CAST(LTRIM(RTRIM(s.value)) AS INT)))
            THROW 50010, 'Alguna tecnología no forma parte del stack del proyecto.', 1;

        BEGIN TRANSACTION;

            INSERT INTO Issue (id_project, id_sprint, id_developer_asignado, id_developer_reporta,
                               titulo, descripcion, tipo_issue, prioridad, estimacion_horas)
            VALUES (@id_project, @id_sprint, @id_developer_asignado, @id_developer_reporta,
                    @titulo, @descripcion, @tipo_issue, @prioridad, @estimacion_horas);

            SET @id_issue_nuevo = SCOPE_IDENTITY();

            -- El primer registro del historial define el estado inicial "Por hacer"
            INSERT INTO Issue_Status_History (id_issue, estado_nuevo, id_developer)
            VALUES (@id_issue_nuevo, 1, @id_developer_reporta);

            IF @tecnologias IS NOT NULL
                INSERT INTO Issue_Technology (id_issue, id_technology)
                SELECT DISTINCT @id_issue_nuevo, CAST(LTRIM(RTRIM(value)) AS INT)
                FROM STRING_SPLIT(@tecnologias, ',');

        COMMIT TRANSACTION;
        PRINT 'Incidencia registrada con id ' + CAST(@id_issue_nuevo AS VARCHAR(10));
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SET @id_issue_nuevo = NULL;
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Prueba correcta (dentro de una transacción para no alterar los datos de prueba)
BEGIN TRANSACTION;
    DECLARE @nuevo INT;
    EXEC usp_RegistrarIncidencia
         @id_project = 1, @id_sprint = 7, @id_developer_reporta = 1, @id_developer_asignado = 7,
         @titulo = 'Error al exportar métricas a PDF', @tipo_issue = 'bug', @prioridad = 'alta',
         @estimacion_horas = 6, @tecnologias = '1,4', @id_issue_nuevo = @nuevo OUTPUT;
    SELECT * FROM Issue WHERE id_issue = @nuevo;
    SELECT * FROM Issue_Technology WHERE id_issue = @nuevo;
ROLLBACK TRANSACTION;
GO

-- Error controlado 50009: el desarrollador 9 no pertenece al proyecto 1 (no inserta nada)
DECLARE @nuevo2 INT;
EXEC usp_RegistrarIncidencia
     @id_project = 1, @id_developer_reporta = 1, @id_developer_asignado = 9,
     @titulo = 'Prueba de validación', @tipo_issue = 'tarea', @id_issue_nuevo = @nuevo2 OUTPUT;
GO


/* #####################################################################
   MINA HUANACHIN, ESNEIDER JOHAN
   ##################################################################### */

/* ---------------------------------------------------------------------
   Q07. usp_ActividadPorRepositorio                        (RF08, RF09)
   Propósito: actividad de código por desarrollador y repositorio en un
   rango de fechas: commits, líneas agregadas/eliminadas y porcentaje de
   commits vinculados a una incidencia (trazabilidad).
   Técnicas: JOIN, GROUP BY, HAVING, CASE, TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_ActividadPorRepositorio
    @desde        DATE,
    @hasta        DATE,
    @min_commits  INT = 2
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @hasta < @desde
            THROW 50011, 'La fecha final no puede ser menor que la fecha inicial.', 1;

        SELECT r.nombre_repository,
               r.plataforma,
               ISNULL(d.nombres + ' ' + d.apellidos, '(autor no registrado)') AS desarrollador,
               COUNT(*)                                       AS total_commits,
               SUM(ISNULL(c.lineas_agregadas, 0))             AS lineas_agregadas,
               SUM(ISNULL(c.lineas_eliminadas, 0))            AS lineas_eliminadas,
               CAST(100.0 * SUM(CASE WHEN c.id_issue IS NOT NULL THEN 1 ELSE 0 END) / COUNT(*)
                    AS DECIMAL(5,2))                          AS pct_vinculados_a_incidencia,
               MAX(c.fecha_commit)                            AS ultimo_commit
        FROM Code_Commit c
        JOIN Branch b      ON b.id_branch = c.id_branch
        JOIN Repository r  ON r.id_repository = b.id_repository
        LEFT JOIN Developer d ON d.id_developer = c.id_developer
        WHERE c.fecha_commit >= @desde
          AND c.fecha_commit <  DATEADD(DAY, 1, @hasta)
        GROUP BY r.nombre_repository, r.plataforma, d.nombres, d.apellidos
        HAVING COUNT(*) >= @min_commits
        ORDER BY r.nombre_repository, total_commits DESC;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
EXEC usp_ActividadPorRepositorio @desde = '2026-06-01', @hasta = '2026-11-30';
EXEC usp_ActividadPorRepositorio @desde = '2026-09-01', @hasta = '2026-10-31', @min_commits = 1;
EXEC usp_ActividadPorRepositorio @desde = '2026-11-01', @hasta = '2026-10-01';   -- error 50011
GO

/* ---------------------------------------------------------------------
   Q08. usp_VincularCommitIncidencia                        (RF09)
   Propósito: vincular manualmente un commit (por su hash) con la
   incidencia que resolvió. Valida que ambos existan, que pertenezcan al
   mismo proyecto y que el commit no esté ya vinculado a otra incidencia.
   Técnicas: subconsultas de validación, IF-ELSE, transacción, TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_VincularCommitIncidencia
    @hash_commit CHAR(40),
    @id_issue    INT,
    @forzar      BIT = 0      -- 1 = reemplaza un vínculo existente
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @id_commit INT, @issue_actual INT, @proy_commit INT, @proy_issue INT;
    BEGIN TRY
        SELECT @id_commit = c.id_commit, @issue_actual = c.id_issue, @proy_commit = r.id_project
        FROM Code_Commit c
        JOIN Branch b     ON b.id_branch = c.id_branch
        JOIN Repository r ON r.id_repository = b.id_repository
        WHERE c.hash_commit = @hash_commit;

        IF @id_commit IS NULL
            THROW 50012, 'No existe un commit con el hash indicado.', 1;

        SELECT @proy_issue = id_project FROM Issue WHERE id_issue = @id_issue;
        IF @proy_issue IS NULL
            THROW 50013, 'La incidencia indicada no existe.', 1;

        IF @proy_commit <> @proy_issue
            THROW 50014, 'El commit y la incidencia pertenecen a proyectos distintos.', 1;

        IF @issue_actual = @id_issue
        BEGIN
            PRINT 'El commit ya estaba vinculado a esta incidencia. No se realizaron cambios.';
            RETURN;
        END
        ELSE IF @issue_actual IS NOT NULL AND @forzar = 0
            THROW 50015, 'El commit ya está vinculado a otra incidencia. Use @forzar = 1 para reemplazarlo.', 1;

        BEGIN TRANSACTION;
            UPDATE Code_Commit SET id_issue = @id_issue WHERE id_commit = @id_commit;
        COMMIT TRANSACTION;

        SELECT c.id_commit, c.hash_commit, c.mensaje_commit, i.id_issue, i.titulo
        FROM Code_Commit c JOIN Issue i ON i.id_issue = c.id_issue
        WHERE c.id_commit = @id_commit;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
BEGIN TRANSACTION;
    EXEC usp_VincularCommitIncidencia @hash_commit = '078e7bf9a61f8f8cd12ac62865cff4f2555770d8', @id_issue = 2;   -- OK
ROLLBACK TRANSACTION;
GO
EXEC usp_VincularCommitIncidencia @hash_commit = '078e7bf9a61f8f8cd12ac62865cff4f2555770d8', @id_issue = 18;      -- error 50014
GO

/* ---------------------------------------------------------------------
   T02. trg_Code_Commit_ControlRama                         (RF08)
   Tipo: trigger de control.
   Propósito: impedir que se registren commits en ramas desactivadas
   (por ejemplo, ramas ya fusionadas o eliminadas en GitHub/GitLab), lo
   que evita datos inconsistentes provenientes de webhooks reenviados.
   --------------------------------------------------------------------- */
CREATE OR ALTER TRIGGER trg_Code_Commit_ControlRama
ON Code_Commit
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- Solo se valida al insertar o al cambiar la rama (vincular un commit
    -- antiguo a una incidencia no debe bloquearse).
    IF (NOT EXISTS (SELECT 1 FROM deleted) OR UPDATE(id_branch))
       AND EXISTS (SELECT 1
                   FROM inserted i
                   JOIN Branch b ON b.id_branch = i.id_branch
                   WHERE b.activa = 0)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50016, 'No se pueden registrar commits en una rama inactiva.', 1;
    END
END;
GO

-- Prueba: la rama 5 (fix/login) está inactiva -> la inserción se rechaza
BEGIN TRY
    INSERT INTO Code_Commit (id_branch, id_developer, hash_commit, mensaje_commit, lineas_agregadas, lineas_eliminadas, fecha_commit)
    VALUES (5, 6, 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'fix: prueba de control', 10, 2, SYSDATETIME());
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
END CATCH
GO


/* #####################################################################
   MORE VASQUEZ, BRENDA YANINA
   ##################################################################### */

/* ---------------------------------------------------------------------
   Q10. usp_ReporteSprints                                  (RF03, RF13)
   Propósito: reporte de cumplimiento por sprint de un proyecto.
   Recorre los sprints con un CURSOR, calcula el porcentaje de
   incidencias finalizadas y clasifica cada sprint con IF-ELSE.
   Técnicas: CURSOR, IF-ELSE, tabla variable, TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_ReporteSprints
    @id_project INT,
    @fecha_ref  DATE = NULL      -- NULL = fecha actual
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @reporte TABLE (
        sprint           VARCHAR(80),
        fecha_inicio     DATE,
        fecha_fin        DATE,
        total            INT,
        finalizadas      INT,
        pct_cumplimiento DECIMAL(5,2),
        estado_sprint    VARCHAR(30)
    );
    DECLARE @id_sprint INT, @nombre VARCHAR(80), @ini DATE, @fin DATE;
    DECLARE @total INT, @final INT, @pct DECIMAL(5,2), @estado VARCHAR(30);

    BEGIN TRY
        SET @fecha_ref = ISNULL(@fecha_ref, CAST(GETDATE() AS DATE));

        IF NOT EXISTS (SELECT 1 FROM Sprint WHERE id_project = @id_project)
            THROW 50017, 'El proyecto no existe o no tiene sprints registrados.', 1;

        DECLARE cur_sprint CURSOR LOCAL FAST_FORWARD FOR
            SELECT id_sprint, nombre_sprint, fecha_inicio, fecha_fin
            FROM Sprint
            WHERE id_project = @id_project
            ORDER BY fecha_inicio;

        OPEN cur_sprint;
        FETCH NEXT FROM cur_sprint INTO @id_sprint, @nombre, @ini, @fin;

        WHILE @@FETCH_STATUS = 0
        BEGIN
            SELECT @total = COUNT(*),
                   @final = ISNULL(SUM(CASE WHEN ea.es_final = 1 THEN 1 ELSE 0 END), 0)
            FROM Issue i
            JOIN vw_Issue_EstadoActual ea ON ea.id_issue = i.id_issue
            WHERE i.id_sprint = @id_sprint;

            SET @pct = CASE WHEN @total = 0 THEN 0 ELSE 100.0 * @final / @total END;

            IF @ini > @fecha_ref
                SET @estado = 'Planificado';
            ELSE IF @fecha_ref BETWEEN @ini AND @fin
                SET @estado = 'En curso';
            ELSE IF @total = 0
                SET @estado = 'Sin incidencias';
            ELSE IF @pct >= 80
                SET @estado = 'Cumplido';
            ELSE IF @pct >= 50
                SET @estado = 'Cumplido parcialmente';
            ELSE
                SET @estado = 'No cumplido';

            INSERT INTO @reporte VALUES (@nombre, @ini, @fin, @total, @final, @pct, @estado);
            FETCH NEXT FROM cur_sprint INTO @id_sprint, @nombre, @ini, @fin;
        END

        CLOSE cur_sprint;
        DEALLOCATE cur_sprint;

        SELECT * FROM @reporte ORDER BY fecha_inicio;
    END TRY
    BEGIN CATCH
        IF CURSOR_STATUS('local', 'cur_sprint') >= 0  CLOSE cur_sprint;
        IF CURSOR_STATUS('local', 'cur_sprint') >= -1 DEALLOCATE cur_sprint;
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
EXEC usp_ReporteSprints @id_project = 1, @fecha_ref = '2026-10-31';
EXEC usp_ReporteSprints @id_project = 3;
EXEC usp_ReporteSprints @id_project = 99;   -- error 50017
GO

/* ---------------------------------------------------------------------
   Q11. vw_IncidenciasDetalle + consulta de riesgo por proyecto (RF13)
   Propósito: vista que reúne en una sola fila los datos de cada
   incidencia (proyecto, sprint, estado, responsable y días abierta), y
   una consulta sobre la vista que identifica los proyectos con
   incidencias altas o críticas sin resolver.
   Técnicas: VIEW, GROUP BY, HAVING, subconsulta correlacionada.
   --------------------------------------------------------------------- */
CREATE OR ALTER VIEW vw_IncidenciasDetalle
AS
SELECT i.id_issue,
       p.id_project,
       p.nombre_project,
       s.nombre_sprint,
       i.titulo,
       i.tipo_issue,
       i.prioridad,
       ea.nombre_estado,
       ea.es_final,
       ISNULL(d.nombres + ' ' + d.apellidos, 'Sin asignar') AS responsable,
       i.fecha_creacion,
       i.fecha_cierre,
       DATEDIFF(DAY, i.fecha_creacion, ISNULL(i.fecha_cierre, SYSDATETIME())) AS dias_abierta
FROM Issue i
JOIN Project p     ON p.id_project = i.id_project
JOIN vw_Issue_EstadoActual ea ON ea.id_issue = i.id_issue
LEFT JOIN Sprint s     ON s.id_sprint = i.id_sprint
LEFT JOIN Developer d  ON d.id_developer = i.id_developer_asignado;
GO

-- Proyectos con al menos una incidencia alta/crítica abierta
SELECT v.nombre_project,
       COUNT(*)                                                          AS abiertas,
       SUM(CASE WHEN v.prioridad IN ('alta', 'critica') THEN 1 ELSE 0 END) AS altas_criticas_abiertas,
       SUM(CASE WHEN v.responsable = 'Sin asignar' THEN 1 ELSE 0 END)     AS sin_asignar,
       MAX(v.dias_abierta)                                               AS max_dias_abierta,
       (SELECT MAX(h.fecha_cambio)
        FROM Issue_Status_History h
        JOIN Issue i2 ON i2.id_issue = h.id_issue
        WHERE i2.id_project = v.id_project)                              AS ultimo_movimiento
FROM vw_IncidenciasDetalle v
WHERE v.es_final = 0
GROUP BY v.id_project, v.nombre_project
HAVING SUM(CASE WHEN v.prioridad IN ('alta', 'critica') THEN 1 ELSE 0 END) >= 1
ORDER BY altas_criticas_abiertas DESC;
GO

/* ---------------------------------------------------------------------
   Q12. usp_CambiarEstadoIncidencia                         (RF05, RF06)
   Propósito: cambiar el estado de una incidencia con reglas de negocio:
   el responsable debe ser miembro vigente del proyecto y solo un Tech
   Lead o Project Manager puede reabrir una incidencia finalizada. El
   cambio se registra como un nuevo registro en Issue_Status_History;
   el trigger trg_Issue_Status_History_Control (T01) valida el cambio y
   actualiza la fecha de cierre.
   Técnicas: vista de estado actual, IF-ELSE, transacción, TRY/CATCH,
   función de ventana LAG.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_CambiarEstadoIncidencia
    @id_issue        INT,
    @id_estado_nuevo INT,
    @id_developer    INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @id_project INT, @estado_actual INT, @actual_final BIT, @rol_en_proyecto VARCHAR(50);
    BEGIN TRY
        SELECT @id_project = i.id_project, @estado_actual = ea.id_task_state, @actual_final = ea.es_final
        FROM Issue i JOIN vw_Issue_EstadoActual ea ON ea.id_issue = i.id_issue
        WHERE i.id_issue = @id_issue;

        IF @id_project IS NULL
            THROW 50018, 'La incidencia indicada no existe.', 1;
        IF NOT EXISTS (SELECT 1 FROM Task_State WHERE id_task_state = @id_estado_nuevo)
            THROW 50019, 'El estado indicado no existe.', 1;
        IF @estado_actual = @id_estado_nuevo
            THROW 50020, 'La incidencia ya se encuentra en ese estado.', 1;

        SELECT @rol_en_proyecto = r.nombre_rol
        FROM Project_Member pm JOIN Role r ON r.id_role = pm.id_role
        WHERE pm.id_project = @id_project AND pm.id_developer = @id_developer AND pm.fecha_salida IS NULL;

        IF @rol_en_proyecto IS NULL
            THROW 50021, 'El responsable no es miembro vigente del proyecto.', 1;
        ELSE IF @actual_final = 1 AND @rol_en_proyecto NOT IN ('Tech Lead', 'Project Manager')
            THROW 50022, 'Solo un Tech Lead o Project Manager puede reabrir una incidencia finalizada.', 1;

        BEGIN TRANSACTION;
            INSERT INTO Issue_Status_History (id_issue, estado_nuevo, id_developer)
            VALUES (@id_issue, @id_estado_nuevo, @id_developer);
        COMMIT TRANSACTION;

        -- Historial reciente: el estado anterior se calcula con LAG
        SELECT TOP (3) x.id_issue, x.estado_anterior, x.estado_nuevo, x.responsable, x.fecha_cambio
        FROM (SELECT h.id_issue,
                     LAG(tn.nombre_estado) OVER (PARTITION BY h.id_issue ORDER BY h.fecha_cambio, h.id_issue_status_history) AS estado_anterior,
                     tn.nombre_estado AS estado_nuevo,
                     d.nombres + ' ' + d.apellidos AS responsable,
                     h.fecha_cambio
              FROM Issue_Status_History h
              JOIN Task_State tn ON tn.id_task_state = h.estado_nuevo
              JOIN Developer d   ON d.id_developer = h.id_developer
              WHERE h.id_issue = @id_issue) x
        ORDER BY x.fecha_cambio DESC;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
BEGIN TRANSACTION;
    EXEC usp_CambiarEstadoIncidencia @id_issue = 9, @id_estado_nuevo = 4, @id_developer = 1;  -- OK: el Tech Lead finaliza
    SELECT id_issue, fecha_cierre FROM Issue WHERE id_issue = 9;                              -- fecha de cierre completada por Q03
ROLLBACK TRANSACTION;
GO
EXEC usp_CambiarEstadoIncidencia @id_issue = 1, @id_estado_nuevo = 2, @id_developer = 8;      -- error 50022: un desarrollador no puede reabrir
EXEC usp_CambiarEstadoIncidencia @id_issue = 2, @id_estado_nuevo = 3, @id_developer = 9;      -- error 50021: no es miembro del proyecto
GO


/* #####################################################################
   RODRIGUEZ ESPINOZA, DANIEL KEVIN
   ##################################################################### */

/* ---------------------------------------------------------------------
   Q13. usp_IndicadoresCodeReview                           (RF10, RF13)
   Propósito: indicadores de calidad del proceso de revisión por autor
   de pull requests: PRs creados, fusionados, rechazados, porcentaje
   aprobado en la primera revisión y horas promedio hasta la primera
   revisión.
   Técnicas: GROUP BY, HAVING, OUTER APPLY (subconsulta correlacionada),
   TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_IndicadoresCodeReview
    @min_pr INT = 2
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @min_pr < 1
            THROW 50023, 'El mínimo de pull requests debe ser mayor o igual a 1.', 1;

        SELECT d.nombres + ' ' + d.apellidos AS autor,
               COUNT(*)                                                     AS total_pr,
               SUM(CASE WHEN pr.estado_pr = 'fusionado' THEN 1 ELSE 0 END)  AS fusionados,
               SUM(CASE WHEN pr.estado_pr = 'rechazado' THEN 1 ELSE 0 END)  AS rechazados,
               CAST(100.0 * SUM(CASE WHEN pri.resultado_review = 'aprobado' THEN 1 ELSE 0 END) / COUNT(*)
                    AS DECIMAL(5,2))                                        AS pct_aprobado_primera_revision,
               CAST(AVG(DATEDIFF(MINUTE, pr.fecha_creacion, pri.fecha_review) / 60.0)
                    AS DECIMAL(10,2))                                       AS horas_hasta_primera_revision
        FROM Pull_Request pr
        JOIN Developer d ON d.id_developer = pr.id_developer
        -- Subconsulta correlacionada: primera revisión de cada PR.
        -- Se usa OUTER APPLY porque SQL Server no permite subconsultas
        -- dentro de funciones de agregado (SUM, AVG).
        OUTER APPLY (SELECT TOP (1) cr.resultado_review, cr.fecha_review
                     FROM Code_Review cr
                     WHERE cr.id_pull_request = pr.id_pull_request
                     ORDER BY cr.fecha_review) pri
        GROUP BY d.id_developer, d.nombres, d.apellidos
        HAVING COUNT(*) >= @min_pr
        ORDER BY pct_aprobado_primera_revision DESC;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
EXEC usp_IndicadoresCodeReview;
EXEC usp_IndicadoresCodeReview @min_pr = 1;
GO

/* ---------------------------------------------------------------------
   Q14. usp_GenerarReporteMetricas                          (RF13)
   Propósito: calcular y guardar en Metric_Report los indicadores de un
   proyecto para un periodo: tiempo promedio de resolución (horas),
   frecuencia de despliegue (PR fusionados hacia main) y tasa de fallos
   (% de incidencias del periodo que son bugs). Si ya existe un reporte
   para el mismo periodo, lo actualiza (IF-ELSE).
   Técnicas: subconsultas, IF EXISTS ... ELSE, transacción, TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_GenerarReporteMetricas
    @id_project   INT,
    @tipo_periodo VARCHAR(20),
    @inicio       DATE,
    @fin          DATE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @prom DECIMAL(10,2), @despliegues INT, @tasa DECIMAL(5,2), @total_issues INT;
    BEGIN TRY
        IF NOT EXISTS (SELECT 1 FROM Project WHERE id_project = @id_project)
            THROW 50024, 'El proyecto indicado no existe.', 1;
        IF @tipo_periodo NOT IN ('semanal', 'mensual', 'sprint')
            THROW 50025, 'El tipo de periodo debe ser semanal, mensual o sprint.', 1;
        IF @fin < @inicio
            THROW 50026, 'La fecha final no puede ser menor que la inicial.', 1;

        SELECT @prom = AVG(DATEDIFF(MINUTE, fecha_creacion, fecha_cierre) / 60.0)
        FROM Issue
        WHERE id_project = @id_project
          AND fecha_cierre >= @inicio AND fecha_cierre < DATEADD(DAY, 1, @fin);

        SELECT @despliegues = COUNT(*)
        FROM Pull_Request pr
        JOIN Repository r ON r.id_repository = pr.id_repository
        WHERE r.id_project = @id_project
          AND pr.estado_pr = 'fusionado'
          AND pr.id_branch_destino IN (SELECT b.id_branch FROM Branch b
                                       WHERE b.id_repository = pr.id_repository AND b.nombre_branch = 'main')
          AND pr.fecha_cierre >= @inicio AND pr.fecha_cierre < DATEADD(DAY, 1, @fin);

        SELECT @total_issues = COUNT(*),
               @tasa = CASE WHEN COUNT(*) = 0 THEN NULL
                            ELSE 100.0 * SUM(CASE WHEN tipo_issue = 'bug' THEN 1 ELSE 0 END) / COUNT(*) END
        FROM Issue
        WHERE id_project = @id_project
          AND fecha_creacion >= @inicio AND fecha_creacion < DATEADD(DAY, 1, @fin);

        IF @total_issues = 0
            PRINT 'Aviso: no hay incidencias registradas en el periodo; la tasa de fallos queda en NULL.';

        BEGIN TRANSACTION;
            IF EXISTS (SELECT 1 FROM Metric_Report
                       WHERE id_project = @id_project AND tipo_periodo = @tipo_periodo
                         AND fecha_inicio_periodo = @inicio AND fecha_fin_periodo = @fin)
            BEGIN
                UPDATE Metric_Report
                   SET tiempo_promedio_resolucion = @prom,
                       frecuencia_despliegue      = @despliegues,
                       tasa_fallos                = @tasa,
                       fecha_generacion           = SYSDATETIME()
                 WHERE id_project = @id_project AND tipo_periodo = @tipo_periodo
                   AND fecha_inicio_periodo = @inicio AND fecha_fin_periodo = @fin;
                PRINT 'Reporte existente actualizado.';
            END
            ELSE
            BEGIN
                INSERT INTO Metric_Report (id_project, tipo_periodo, fecha_inicio_periodo, fecha_fin_periodo,
                                           tiempo_promedio_resolucion, frecuencia_despliegue, tasa_fallos)
                VALUES (@id_project, @tipo_periodo, @inicio, @fin, @prom, @despliegues, @tasa);
                PRINT 'Reporte nuevo generado.';
            END
        COMMIT TRANSACTION;

        SELECT * FROM Metric_Report
        WHERE id_project = @id_project AND tipo_periodo = @tipo_periodo
          AND fecha_inicio_periodo = @inicio AND fecha_fin_periodo = @fin;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
BEGIN TRANSACTION;
    EXEC usp_GenerarReporteMetricas @id_project = 3, @tipo_periodo = 'mensual', @inicio = '2026-07-01', @fin = '2026-07-31';
    EXEC usp_GenerarReporteMetricas @id_project = 3, @tipo_periodo = 'mensual', @inicio = '2026-07-01', @fin = '2026-07-31'; -- actualiza
ROLLBACK TRANSACTION;
GO
EXEC usp_GenerarReporteMetricas @id_project = 1, @tipo_periodo = 'anual', @inicio = '2026-01-01', @fin = '2026-12-31';     -- error 50025
GO

/* ---------------------------------------------------------------------
   T03. trg_Pull_Request_ControlFusion                      (RF10)
   Tipo: trigger de control.
   Propósito: un pull request solo puede marcarse como "fusionado" si
   tiene al menos una revisión de código aprobada. Además, completa la
   fecha de cierre al fusionar o rechazar.
   --------------------------------------------------------------------- */
CREATE OR ALTER TRIGGER trg_Pull_Request_ControlFusion
ON Pull_Request
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(estado_pr) RETURN;

    IF EXISTS (SELECT 1
               FROM inserted i
               WHERE i.estado_pr = 'fusionado'
                 AND NOT EXISTS (SELECT 1 FROM Code_Review cr
                                 WHERE cr.id_pull_request = i.id_pull_request
                                   AND cr.resultado_review = 'aprobado'))
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50027, 'No se puede fusionar un pull request sin al menos una revisión aprobada.', 1;
    END

    UPDATE pr
       SET fecha_cierre = SYSDATETIME()
    FROM Pull_Request pr
    JOIN inserted i ON i.id_pull_request = pr.id_pull_request
    WHERE i.estado_pr IN ('fusionado', 'rechazado') AND pr.fecha_cierre IS NULL;
END;
GO

-- Prueba: el PR 13 no tiene revisiones -> se rechaza la fusión
BEGIN TRY
    UPDATE Pull_Request SET estado_pr = 'fusionado' WHERE id_pull_request = 13;
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
END CATCH
GO


/* #####################################################################
   SARMIENTO MENDOZA, ALESSANDRO FRANCO
   ##################################################################### */

/* ---------------------------------------------------------------------
   T04. trg_Developer_Auditoria                              (RF15)
   Tipo: trigger histórico (auditoría).
   Propósito: registrar en Audit_Log toda creación, edición o
   eliminación de desarrolladores, guardando los valores anteriores y
   nuevos en formato JSON, el usuario que hizo el cambio (contexto de
   sesión) y la IP de origen.
   Técnicas: inserted/deleted, FULL OUTER JOIN, FOR JSON PATH,
   SESSION_CONTEXT, CONNECTIONPROPERTY.
   --------------------------------------------------------------------- */
CREATE OR ALTER TRIGGER trg_Developer_Auditoria
ON Developer
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @actor INT         = TRY_CAST(SESSION_CONTEXT(N'id_developer') AS INT);
    DECLARE @ip    VARCHAR(45) = CAST(CONNECTIONPROPERTY('client_net_address') AS VARCHAR(45));

    INSERT INTO Audit_Log (id_developer, accion, entidad_afectada, id_registro_afectado,
                           valores_anteriores, valores_nuevos, ip_origen)
    SELECT @actor,
           CASE WHEN i.id_developer IS NOT NULL AND d.id_developer IS NOT NULL THEN 'edicion'
                WHEN i.id_developer IS NOT NULL THEN 'creacion'
                ELSE 'eliminacion' END,
           'Developer',
           CAST(COALESCE(i.id_developer, d.id_developer) AS VARCHAR(50)),
           (SELECT d2.* FROM deleted d2  WHERE d2.id_developer = d.id_developer FOR JSON PATH, WITHOUT_ARRAY_WRAPPER),
           (SELECT i2.* FROM inserted i2 WHERE i2.id_developer = i.id_developer FOR JSON PATH, WITHOUT_ARRAY_WRAPPER),
           @ip
    FROM inserted i
    FULL OUTER JOIN deleted d ON d.id_developer = i.id_developer;
END;
GO

-- Prueba: el administrador (14) desactiva a un desarrollador
BEGIN TRANSACTION;
    EXEC sp_set_session_context @key = N'id_developer', @value = 14;
    UPDATE Developer SET estado = 'inactivo' WHERE id_developer = 12;
    EXEC sp_set_session_context @key = N'id_developer', @value = NULL;
    SELECT TOP (1) * FROM Audit_Log ORDER BY id_audit_log DESC;
ROLLBACK TRANSACTION;
GO

/* ---------------------------------------------------------------------
   Q17. usp_ReporteAuditoria                                 (RF15)
   Propósito: resumen de acciones críticas por usuario y entidad en un
   rango de fechas, con el detalle por tipo de acción y el porcentaje
   que representa sobre el total del periodo.
   Técnicas: GROUP BY, HAVING, CASE (pivoteo), subconsultas, STRING_AGG,
   TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_ReporteAuditoria
    @desde        DATE,
    @hasta        DATE,
    @min_acciones INT = 1
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF @hasta < @desde
            THROW 50028, 'La fecha final no puede ser menor que la inicial.', 1;

        SELECT ISNULL(d.nombres + ' ' + d.apellidos, 'Sistema (webhook)') AS usuario,
               -- Roles del usuario en sus proyectos (el rol ya no está en Developer)
               (SELECT STRING_AGG(x.nombre_rol, ', ')
                FROM (SELECT DISTINCT r.nombre_rol
                      FROM Project_Member pm JOIN Role r ON r.id_role = pm.id_role
                      WHERE pm.id_developer = a.id_developer) x)          AS roles,
               a.entidad_afectada,
               SUM(CASE WHEN a.accion = 'creacion'    THEN 1 ELSE 0 END) AS creaciones,
               SUM(CASE WHEN a.accion = 'edicion'     THEN 1 ELSE 0 END) AS ediciones,
               SUM(CASE WHEN a.accion = 'eliminacion' THEN 1 ELSE 0 END) AS eliminaciones,
               COUNT(*)                                                  AS total_acciones,
               CAST(100.0 * COUNT(*) / (SELECT COUNT(*) FROM Audit_Log x
                                        WHERE x.fecha_accion >= @desde
                                          AND x.fecha_accion < DATEADD(DAY, 1, @hasta)) AS DECIMAL(5,2)) AS pct_del_periodo,
               MAX(a.fecha_accion)                                       AS ultima_accion
        FROM Audit_Log a
        LEFT JOIN Developer d ON d.id_developer = a.id_developer
        WHERE a.fecha_accion >= @desde AND a.fecha_accion < DATEADD(DAY, 1, @hasta)
        GROUP BY a.id_developer, d.nombres, d.apellidos, a.entidad_afectada
        HAVING COUNT(*) >= @min_acciones
        ORDER BY total_acciones DESC, eliminaciones DESC;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
EXEC usp_ReporteAuditoria @desde = '2026-06-01', @hasta = '2026-12-31';
EXEC usp_ReporteAuditoria @desde = '2026-06-01', @hasta = '2026-12-31', @min_acciones = 2;
EXEC usp_ReporteAuditoria @desde = '2026-12-31', @hasta = '2026-06-01';   -- error 50028
GO

/* ---------------------------------------------------------------------
   Q18. usp_MiembrosSinActividad                            (RF02, RF14)
   Propósito: detectar miembros vigentes de proyectos activos que no
   registran commits ni cambios de estado en los últimos N días, para
   que el Tech Lead revise bloqueos o redistribuya el trabajo.
   Técnicas: NOT EXISTS (subconsultas correlacionadas), DATEADD,
   TRY/CATCH.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_MiembrosSinActividad
    @dias      INT       = 14,
    @fecha_ref DATETIME2 = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @limite DATETIME2;
    BEGIN TRY
        IF @dias <= 0
            THROW 50029, 'La cantidad de días debe ser mayor que cero.', 1;

        SET @fecha_ref = ISNULL(@fecha_ref, SYSDATETIME());
        SET @limite    = DATEADD(DAY, -@dias, @fecha_ref);

        SELECT p.nombre_project,
               d.nombres + ' ' + d.apellidos AS miembro,
               r.nombre_rol AS rol_en_proyecto,
               (SELECT MAX(c.fecha_commit) FROM Code_Commit c WHERE c.id_developer = d.id_developer) AS ultimo_commit,
               (SELECT MAX(h.fecha_cambio) FROM Issue_Status_History h WHERE h.id_developer = d.id_developer) AS ultimo_cambio_estado,
               (SELECT COUNT(*) FROM Issue i JOIN vw_Issue_EstadoActual ea ON ea.id_issue = i.id_issue
                WHERE i.id_developer_asignado = d.id_developer AND i.id_project = p.id_project AND ea.es_final = 0) AS incidencias_abiertas
        FROM Project_Member pm
        JOIN Project p   ON p.id_project = pm.id_project
        JOIN Developer d ON d.id_developer = pm.id_developer
        JOIN Role r      ON r.id_role = pm.id_role
        WHERE p.estado_project = 'activo'
          AND pm.fecha_salida IS NULL
          AND d.estado = 'activo'
          AND NOT EXISTS (SELECT 1 FROM Code_Commit c
                          JOIN Branch b ON b.id_branch = c.id_branch
                          JOIN Repository rp ON rp.id_repository = b.id_repository
                          WHERE c.id_developer = d.id_developer
                            AND rp.id_project = p.id_project
                            AND c.fecha_commit >= @limite)
          AND NOT EXISTS (SELECT 1 FROM Issue_Status_History h
                          JOIN Issue i ON i.id_issue = h.id_issue
                          WHERE h.id_developer = d.id_developer
                            AND i.id_project = p.id_project
                            AND h.fecha_cambio >= @limite)
        ORDER BY p.nombre_project, miembro;
    END TRY
    BEGIN CATCH
        SELECT ERROR_NUMBER() AS numero_error, ERROR_MESSAGE() AS mensaje_error;
    END CATCH
END;
GO

-- Pruebas
EXEC usp_MiembrosSinActividad @dias = 14, @fecha_ref = '2026-10-31';
EXEC usp_MiembrosSinActividad @dias = 30, @fecha_ref = '2026-10-31';
EXEC usp_MiembrosSinActividad @dias = 0;   -- error 50029
GO


/* #####################################################################
   CONSULTAS ADICIONALES Q03, Q09, Q15 Y Q16
   Cada integrante suma una consulta propia. Los triggers T01-T04
   quedan como objetos adicionales de integridad.
   ##################################################################### */

/* ---------------------------------------------------------------------
   Q03. usp_IncidenciasPorEstadoProyecto                 (RF06, RF13)
   Propósito: identificar las incidencias abiertas por proyecto y estado,
   con su antigüedad promedio y máxima, para detectar cuellos de botella.
   Técnicas: JOIN con vw_Issue_EstadoActual y Project, GROUP BY,
   DATEDIFF, AVG y filtro es_final = 0.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_IncidenciasPorEstadoProyecto
AS
BEGIN
    SET NOCOUNT ON;
    SELECT p.nombre_project AS proyecto,
           ea.nombre_estado AS estado,
           COUNT(*) AS incidencias,
           AVG(CAST(DATEDIFF(DAY, i.fecha_creacion, SYSDATETIME()) AS DECIMAL(10,2))) AS antiguedad_promedio_dias,
           MAX(DATEDIFF(DAY, i.fecha_creacion, SYSDATETIME())) AS antiguedad_maxima_dias
    FROM Issue i
    JOIN Project p ON p.id_project = i.id_project
    JOIN vw_Issue_EstadoActual ea ON ea.id_issue = i.id_issue
    WHERE ea.es_final = 0
    GROUP BY p.nombre_project, ea.nombre_estado
    ORDER BY antiguedad_promedio_dias DESC;
END;
GO

-- Pruebas
EXEC usp_IncidenciasPorEstadoProyecto;
GO

/* ---------------------------------------------------------------------
   Q09. usp_CommitsPorRepoDesarrollador                   (RF08, RF09)
   Propósito: medir el volumen de commits y líneas por repositorio y
   desarrollador en un rango de fechas, para analizar la actividad técnica.
   Técnicas: JOIN con Branch, Repository y Developer, LEFT JOIN,
   GROUP BY, SUM e ISNULL.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_CommitsPorRepoDesarrollador
    @fecha_inicio DATETIME2,
    @fecha_fin    DATETIME2
AS
BEGIN
    SET NOCOUNT ON;
    SELECT r.nombre_repository AS repositorio,
           ISNULL(d.nombres + ' ' + d.apellidos, 'No registrado') AS desarrollador,
           COUNT(*) AS commits,
           SUM(ISNULL(c.lineas_agregadas, 0)) AS lineas_agregadas,
           SUM(ISNULL(c.lineas_eliminadas, 0)) AS lineas_eliminadas
    FROM Code_Commit c
    JOIN Branch b     ON b.id_branch = c.id_branch
    JOIN Repository r ON r.id_repository = b.id_repository
    LEFT JOIN Developer d ON d.id_developer = c.id_developer
    WHERE c.fecha_commit >= @fecha_inicio
      AND c.fecha_commit < @fecha_fin
    GROUP BY r.nombre_repository, d.nombres, d.apellidos
    ORDER BY commits DESC;
END;
GO

-- Pruebas
EXEC usp_CommitsPorRepoDesarrollador @fecha_inicio = '2026-04-01', @fecha_fin = '2026-11-01';
GO

/* ---------------------------------------------------------------------
   Q15. usp_TiempoRevisionRevisor                         (RF10, RF13)
   Propósito: calcular el tiempo promedio, mínimo y máximo de revisión
   por revisor, para evaluar el proceso de code review.
   Técnicas: JOIN entre Code_Review, Pull_Request y Developer, GROUP BY,
   DATEDIFF y AVG/MIN/MAX.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_TiempoRevisionRevisor
AS
BEGIN
    SET NOCOUNT ON;
    SELECT d.nombres + ' ' + d.apellidos AS revisor,
           COUNT(*) AS revisiones,
           AVG(CAST(DATEDIFF(HOUR, pr.fecha_creacion, cr.fecha_review) AS DECIMAL(10,2))) AS horas_promedio,
           MIN(DATEDIFF(HOUR, pr.fecha_creacion, cr.fecha_review)) AS horas_minimo,
           MAX(DATEDIFF(HOUR, pr.fecha_creacion, cr.fecha_review)) AS horas_maximo
    FROM Code_Review cr
    JOIN Pull_Request pr ON pr.id_pull_request = cr.id_pull_request
    JOIN Developer d     ON d.id_developer = cr.id_developer_revisor
    GROUP BY d.nombres, d.apellidos
    ORDER BY horas_promedio DESC;
END;
GO

-- Pruebas
EXEC usp_TiempoRevisionRevisor;
GO

/* ---------------------------------------------------------------------
   Q16. usp_AuditoriaPorDesarrollador                     (RF15)
   Propósito: contar las acciones de auditoría por desarrollador y tipo
   de acción en un rango de fechas, para la trazabilidad de seguridad.
   Técnicas: LEFT JOIN entre Audit_Log y Developer, GROUP BY, COUNT y
   filtro por fecha.
   --------------------------------------------------------------------- */
CREATE OR ALTER PROCEDURE usp_AuditoriaPorDesarrollador
    @fecha_inicio DATETIME2,
    @fecha_fin    DATETIME2
AS
BEGIN
    SET NOCOUNT ON;
    SELECT ISNULL(d.nombres + ' ' + d.apellidos, 'Sistema') AS desarrollador,
           a.accion,
           COUNT(*) AS acciones
    FROM Audit_Log a
    LEFT JOIN Developer d ON d.id_developer = a.id_developer
    WHERE a.fecha_accion >= @fecha_inicio
      AND a.fecha_accion < @fecha_fin
    GROUP BY d.nombres, d.apellidos, a.accion
    ORDER BY acciones DESC;
END;
GO

-- Pruebas
EXEC usp_AuditoriaPorDesarrollador @fecha_inicio = '2026-04-01', @fecha_fin = '2026-11-01';
GO


/* #####################################################################
   OPTIMIZACIÓN: ÍNDICES Y PLANES DE EJECUCIÓN (todo el equipo)
   Procedimiento:
     1. En SSMS activar "Incluir plan de ejecución real" (Ctrl + M).
     2. Ejecutar la consulta con SET STATISTICS IO, TIME ON y anotar
        lecturas lógicas y el operador principal del plan (Scan).
     3. Crear los índices de esta sección.
     4. Volver a ejecutar y comparar (el plan debe pasar a Seek).
   ##################################################################### */
SET STATISTICS IO, TIME ON;
GO

-- Antes de crear índices
EXEC usp_ReporteResolucionPorDesarrollador;
EXEC usp_ActividadPorRepositorio @desde = '2026-06-01', @hasta = '2026-11-30';
GO

-- Permite volver a ejecutar el script sin errores
DROP INDEX IF EXISTS IX_Issue_project ON Issue;
DROP INDEX IF EXISTS IX_Issue_asignado ON Issue;
DROP INDEX IF EXISTS IX_Issue_Status_History_issue_fecha ON Issue_Status_History;
DROP INDEX IF EXISTS IX_Issue_Status_History_developer_fecha ON Issue_Status_History;
DROP INDEX IF EXISTS IX_Code_Commit_fecha ON Code_Commit;
DROP INDEX IF EXISTS IX_Code_Commit_developer_fecha ON Code_Commit;
DROP INDEX IF EXISTS IX_Code_Review_pr_fecha ON Code_Review;
DROP INDEX IF EXISTS IX_Audit_Log_fecha ON Audit_Log;
GO

-- SQL Server no crea índices automáticamente sobre las claves foráneas.
-- Se crean sobre las columnas usadas en JOIN, WHERE y ORDER BY de los reportes.
CREATE NONCLUSTERED INDEX IX_Issue_project
    ON Issue (id_project) INCLUDE (id_developer_asignado, fecha_creacion, fecha_cierre, prioridad, tipo_issue);
CREATE NONCLUSTERED INDEX IX_Issue_asignado
    ON Issue (id_developer_asignado) INCLUDE (id_project, fecha_creacion, fecha_cierre, estimacion_horas, prioridad);
CREATE NONCLUSTERED INDEX IX_Issue_Status_History_issue_fecha
    ON Issue_Status_History (id_issue, fecha_cambio DESC) INCLUDE (estado_nuevo, id_developer);   -- clave para vw_Issue_EstadoActual
CREATE NONCLUSTERED INDEX IX_Issue_Status_History_developer_fecha
    ON Issue_Status_History (id_developer, fecha_cambio);
CREATE NONCLUSTERED INDEX IX_Code_Commit_fecha
    ON Code_Commit (fecha_commit) INCLUDE (id_branch, id_developer, id_issue, lineas_agregadas, lineas_eliminadas);
CREATE NONCLUSTERED INDEX IX_Code_Commit_developer_fecha
    ON Code_Commit (id_developer, fecha_commit);
CREATE NONCLUSTERED INDEX IX_Code_Review_pr_fecha
    ON Code_Review (id_pull_request, fecha_review) INCLUDE (resultado_review);
CREATE NONCLUSTERED INDEX IX_Audit_Log_fecha
    ON Audit_Log (fecha_accion) INCLUDE (id_developer, accion, entidad_afectada);
GO

-- Después de crear índices (comparar lecturas lógicas y plan)
EXEC usp_ReporteResolucionPorDesarrollador;
EXEC usp_ActividadPorRepositorio @desde = '2026-06-01', @hasta = '2026-11-30';
GO

SET STATISTICS IO, TIME OFF;
GO

-- Índices creados y su uso (sys.dm_db_index_usage_stats)
SELECT OBJECT_NAME(ix.object_id) AS tabla, ix.name AS indice,
       us.user_seeks, us.user_scans, us.user_lookups
FROM sys.indexes ix
LEFT JOIN sys.dm_db_index_usage_stats us
       ON us.object_id = ix.object_id AND us.index_id = ix.index_id AND us.database_id = DB_ID()
WHERE ix.name LIKE 'IX[_]%'
ORDER BY tabla, indice;
GO
