/* =====================================================================
   PULSO - NexoDev
   Consultas para la base de datos no relacional (MongoDB)
   Curso: Base de Datos - UPC 2026-02 - NRC 8850
   Requiere: 04_mongo_create_insert.js
   Ejecutar en mongosh:   mongosh --file 05_mongo_consultas.js
   (o copiar cada consulta en la pestaña mongosh de MongoDB Compass)

   Distribución: 2 consultas por integrante (sección 4.4.2 del informe)
     M01-M02  Espinoza Rios, Marilyn Areli
     M03-M04  Lagos Guillen, Jhean Carlos
     M05-M06  Mina Huanachin, Esneider Johan
     M07-M08  More Vasquez, Brenda Yanina
     M09-M10  Rodriguez Espinoza, Daniel Kevin
     M11-M12  Sarmiento Mendoza, Alessandro Franco
   ===================================================================== */

db = db.getSiblingDB("pulso");
const mostrar = (titulo, resultado) => { print("\n=== " + titulo + " ==="); printjson(resultado); };


/* ---------------- ESPINOZA RIOS, MARILYN ARELI ---------------- */

// M01. Línea de tiempo reciente de una incidencia (RF06, RF07)
// Muestra las últimas actividades de la incidencia 9 en orden cronológico,
// con su tipo, responsable y detalle. Usa el arreglo embebido (Subset Pattern),
// por lo que se resuelve con una sola lectura, sin joins.
mostrar("M01 - Línea de tiempo de la incidencia 9",
  db.issue_activity_logs.aggregate([
    { $match: { id_issue: 9 } },
    { $unwind: "$actividad_reciente" },
    { $sort: { "actividad_reciente.fecha": 1 } },
    { $project: {
        _id: 0,
        id_issue: 1,
        titulo: 1,
        tipo: "$actividad_reciente.tipo",
        id_developer: "$actividad_reciente.id_developer",
        detalle: { $ifNull: [
          "$actividad_reciente.contenido",
          { $concat: [ { $ifNull: ["$actividad_reciente.estado_anterior", "(nueva)"] }, " -> ",
                       "$actividad_reciente.estado_nuevo" ] } ] },
        fecha: "$actividad_reciente.fecha"
    } }
  ]).toArray()
);

// M02. Incidencias finalizadas en un rango de fechas (RF06)
// $elemMatch exige que el MISMO elemento del arreglo cumpla ambas
// condiciones: ser un cambio a "Finalizado" y estar dentro del rango.
mostrar("M02 - Incidencias finalizadas en octubre de 2026",
  db.issue_activity_logs.find(
    { actividad_reciente: { $elemMatch: {
        tipo: "cambio_estado",
        estado_nuevo: "Finalizado",
        fecha: { $gte: ISODate("2026-10-01T00:00:00-05:00"), $lt: ISODate("2026-11-01T00:00:00-05:00") }
    } } },
    { _id: 0, id_issue: 1, id_project: 1, titulo: 1, ultima_actividad: 1 }
  ).sort({ ultima_actividad: -1 }).toArray()
);


/* ---------------- LAGOS GUILLEN, JHEAN CARLOS ---------------- */

// M03. Volumen de eventos recibidos por plataforma y tipo (RF08)
// Permite dimensionar la carga de escritura de los webhooks y justificar
// el uso de MongoDB para esta colección.
mostrar("M03 - Eventos por plataforma y tipo",
  db.webhook_events.aggregate([
    { $group: {
        _id: { plataforma: "$plataforma", tipo_evento: "$tipo_evento" },
        total: { $sum: 1 },
        primer_evento: { $min: "$fecha_recepcion" },
        ultimo_evento: { $max: "$fecha_recepcion" }
    } },
    { $sort: { "_id.plataforma": 1, total: -1 } }
  ]).toArray()
);

// M04. Registrar una nueva actividad manteniendo el Subset Pattern (RF07)
// $push con $each + $sort + $slice agrega el comentario y conserva solo las
// 10 actividades más recientes; $inc actualiza el contador total.
db.issue_activity_logs.updateOne(
  { id_issue: 2 },
  {
    $push: { actividad_reciente: {
      $each: [ { tipo: "comentario", id_developer: NumberInt(6),
                 contenido: "Se reprodujo el error con la página 3 del listado.",
                 fecha: new Date() } ],
      $sort: { fecha: 1 },
      $slice: -10
    } },
    $inc: { total_actividades: NumberInt(1) },
    $set: { ultima_actividad: new Date() }
  }
);
mostrar("M04 - Incidencia 2 tras registrar el comentario",
  db.issue_activity_logs.findOne(
    { id_issue: 2 },
    { _id: 0, id_issue: 1, total_actividades: 1, cantidad_en_documento: { $size: "$actividad_reciente" },
      ultima: { $last: "$actividad_reciente" } }
  )
);


/* ---------------- MINA HUANACHIN, ESNEIDER JOHAN ---------------- */

// M05. Commits por autor a partir de los payloads de push (RF08)
// GitHub y GitLab envían el autor en campos distintos; $ifNull unifica
// ambas estructuras sin necesidad de normalizarlas antes de guardarlas.
mostrar("M05 - Commits por autor (GitHub y GitLab)",
  db.webhook_events.aggregate([
    { $match: { tipo_evento: "push" } },
    { $unwind: "$payload.commits" },
    { $group: {
        _id: { $ifNull: ["$payload.commits.author.username", "$payload.commits.author.name"] },
        commits: { $sum: 1 },
        repositorios: { $addToSet: "$repositorio.nombre" },
        plataformas: { $addToSet: "$plataforma" }
    } },
    { $sort: { commits: -1 } }
  ]).toArray()
);

// M06. Trazabilidad: commits cuyo mensaje referencia una incidencia (RF09)
// Busca el patrón "(#número)" en el mensaje y extrae el id de la incidencia,
// que luego puede cruzarse con la tabla Issue del modelo relacional.
mostrar("M06 - Commits vinculados a incidencias por mensaje",
  db.webhook_events.aggregate([
    { $match: { tipo_evento: "push", "payload.commits.message": { $regex: /\(#\d+\)/ } } },
    { $unwind: "$payload.commits" },
    { $addFields: { ref: { $regexFind: { input: "$payload.commits.message", regex: /#(\d+)/ } } } },
    { $match: { ref: { $ne: null } } },
    { $group: {
        _id: { $toInt: { $arrayElemAt: ["$ref.captures", 0] } },
        commits: { $sum: 1 },
        repositorio: { $first: "$repositorio.nombre" },
        ultimo_commit: { $max: "$fecha_recepcion" }
    } },
    { $project: { _id: 0, id_issue: "$_id", repositorio: 1, commits: 1, ultimo_commit: 1 } },
    { $sort: { commits: -1, id_issue: 1 } },
    { $limit: 10 }
  ]).toArray()
);


/* ---------------- MORE VASQUEZ, BRENDA YANINA ---------------- */

// M07. Comentarios recientes por desarrollador (RF07)
// Cuenta cuántos comentarios aparecen en las actividades recientes de cada
// desarrollador y en cuántas incidencias distintas participa.
mostrar("M07 - Comentarios recientes por desarrollador",
  db.issue_activity_logs.aggregate([
    { $unwind: "$actividad_reciente" },
    { $match: { "actividad_reciente.tipo": "comentario" } },
    { $group: {
        _id: "$actividad_reciente.id_developer",
        comentarios: { $sum: 1 },
        incidencias: { $addToSet: "$id_issue" },
        ultimo_comentario: { $max: "$actividad_reciente.fecha" }
    } },
    { $project: { _id: 0, id_developer: "$_id", comentarios: 1,
                  incidencias_distintas: { $size: "$incidencias" }, ultimo_comentario: 1 } },
    { $sort: { comentarios: -1 } }
  ]).toArray()
);

// M08. Incidencias abiertas sin actividad en los últimos 30 días (RF06)
// El último estado registrado no es "Finalizado" y la actividad más reciente
// es anterior a la fecha límite: posibles incidencias estancadas.
const fechaCorte = ISODate("2026-10-31T00:00:00-05:00");  // cierre del periodo de datos de prueba
const limite = ISODate("2026-10-01T00:00:00-05:00");      // 30 días antes del corte
mostrar("M08 - Incidencias abiertas sin actividad reciente",
  db.issue_activity_logs.aggregate([
    { $addFields: {
        ultimo_estado: { $last: { $filter: { input: "$actividad_reciente", as: "a",
                                             cond: { $eq: ["$$a.tipo", "cambio_estado"] } } } },
        fecha_ultima: { $max: "$actividad_reciente.fecha" }
    } },
    { $match: { "ultimo_estado.estado_nuevo": { $ne: "Finalizado" }, fecha_ultima: { $lt: limite } } },
    { $project: { _id: 0, id_issue: 1, id_project: 1, titulo: 1,
                  estado_actual: "$ultimo_estado.estado_nuevo", fecha_ultima: 1,
                  dias_sin_actividad: { $dateDiff: { startDate: "$fecha_ultima",
                                                     endDate: fechaCorte, unit: "day" } } } },
    { $sort: { dias_sin_actividad: -1 } }
  ]).toArray()
);


/* ---------------- RODRIGUEZ ESPINOZA, DANIEL KEVIN ---------------- */

// M09. Pull requests fusionados por repositorio (RF08, RF10)
// En GitHub se reconoce por pull_request.merged = true y en GitLab por
// object_attributes.state = "merged"; $or permite consultar ambos formatos.
mostrar("M09 - Pull requests fusionados por repositorio",
  db.webhook_events.aggregate([
    { $match: { tipo_evento: "pull_request",
                $or: [ { "payload.pull_request.merged": true },
                       { "payload.object_attributes.state": "merged" } ] } },
    { $group: {
        _id: "$repositorio.nombre",
        plataforma: { $first: "$plataforma" },
        fusionados: { $sum: 1 },
        ultimo: { $max: "$fecha_recepcion" }
    } },
    { $sort: { fusionados: -1 } }
  ]).toArray()
);

// M10. Revisiones con cambios solicitados por revisor (RF10)
// Une los dos formatos: "changes_requested" en GitHub y las notas (note) en
// GitLab, y agrupa por el usuario que hizo la revisión.
mostrar("M10 - Cambios solicitados por revisor",
  db.webhook_events.aggregate([
    { $match: { tipo_evento: "code_review",
                $or: [ { "payload.review.state": "changes_requested" },
                       { "payload.object_kind": "note" } ] } },
    { $group: {
        _id: { $ifNull: ["$payload.review.user.login", "$payload.user.username"] },
        cambios_solicitados: { $sum: 1 },
        repositorios: { $addToSet: "$repositorio.nombre" }
    } },
    { $project: { _id: 0, revisor: "$_id", cambios_solicitados: 1, repositorios: 1 } },
    { $sort: { cambios_solicitados: -1 } }
  ]).toArray()
);


/* ---------------- SARMIENTO MENDOZA, ALESSANDRO FRANCO ---------------- */

// M11. Volumen semanal de eventos recibidos (RF08)
// Agrupa por semana ISO para monitorear la frecuencia de escritura de los
// webhooks y detectar picos de actividad.
mostrar("M11 - Eventos por semana",
  db.webhook_events.aggregate([
    { $group: {
        _id: { $dateToString: { format: "%G-W%V", date: "$fecha_recepcion", timezone: "America/Lima" } },
        eventos: { $sum: 1 },
        push: { $sum: { $cond: [ { $eq: ["$tipo_evento", "push"] }, 1, 0 ] } },
        pull_request: { $sum: { $cond: [ { $eq: ["$tipo_evento", "pull_request"] }, 1, 0 ] } },
        code_review: { $sum: { $cond: [ { $eq: ["$tipo_evento", "code_review"] }, 1, 0 ] } }
    } },
    { $sort: { _id: 1 } }
  ]).toArray()
);

// M12. Últimos eventos de un repositorio (Extended Reference) (RF08, RF09)
// Gracias a que el documento guarda el nombre y la URL del repositorio junto
// a id_repository, la consulta no necesita ir al modelo relacional.
// Usa el índice { id_repository: 1, fecha_recepcion: -1 }.
mostrar("M12 - Últimos 5 eventos del repositorio 1",
  db.webhook_events.find(
    { id_repository: 1, fecha_recepcion: { $gte: ISODate("2026-09-01T00:00:00-05:00") } },
    { _id: 0, "repositorio.nombre": 1, tipo_evento: 1, fecha_recepcion: 1,
      "payload.ref": 1, "payload.action": 1, "payload.pull_request.title": 1 }
  ).sort({ fecha_recepcion: -1 }).limit(5).toArray()
);
const plan = db.webhook_events
  .find({ id_repository: 1, fecha_recepcion: { $gte: ISODate("2026-09-01T00:00:00-05:00") } })
  .sort({ fecha_recepcion: -1 }).limit(5)
  .explain("executionStats");
mostrar("M12 - Plan de ejecución (debe aparecer IXSCAN)", {
  etapa_ganadora: plan.queryPlanner.winningPlan,
  documentos_examinados: plan.executionStats.totalDocsExamined,
  claves_examinadas: plan.executionStats.totalKeysExamined,
  documentos_devueltos: plan.executionStats.nReturned
});
