/* =====================================================================
   PULSO - NexoDev
   Script de creación y carga de la base de datos no relacional (MongoDB)
   Curso: Base de Datos - UPC 2026-02 - NRC 8850
   Ejecutar en mongosh:   mongosh --file 04_mongo_create_insert.js
   (o pegar el contenido en la pestaña mongosh de MongoDB Compass)

   Nota: los campos validados como "int" se insertan con NumberInt(),
   porque mongosh guarda los números como double por defecto y el
   validador los rechazaría.
   ===================================================================== */

db = db.getSiblingDB("pulso");

// Reinicio de las colecciones (solo entorno de pruebas)
db.webhook_events.drop();
db.issue_activity_logs.drop();

/* ---------------------------------------------------------------------
   1. Creación de colecciones con JSON Schema Validation (sección 3.4.2)
   --------------------------------------------------------------------- */
db.createCollection("webhook_events", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["id_repository", "plataforma", "tipo_evento", "fecha_recepcion", "payload"],
      properties: {
        id_repository: {
          bsonType: "int",
          description: "Debe ser un entero que referencia a Repository (obligatorio)."
        },
        plataforma: {
          enum: ["github", "gitlab"],
          description: "Solo se permiten los valores 'github' o 'gitlab' (obligatorio)."
        },
        tipo_evento: {
          enum: ["push", "pull_request", "code_review"],
          description: "Debe ser uno de los tipos de evento soportados (obligatorio)."
        },
        fecha_recepcion: {
          bsonType: "date",
          description: "Debe ser una fecha válida (obligatorio)."
        },
        payload: {
          bsonType: "object",
          description: "Debe ser un objeto JSON con la estructura cruda del webhook (obligatorio)."
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("issue_activity_logs", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["id_issue", "actividad_reciente"],
      properties: {
        id_issue: {
          bsonType: "int",
          description: "Debe ser un entero que referencia a Issue (obligatorio)."
        },
        actividad_reciente: {
          bsonType: "array",
          maxItems: 10,
          description: "Arreglo de actividades recientes, limitado a 10 elementos (Subset Pattern).",
          items: {
            bsonType: "object",
            required: ["tipo", "fecha"],
            properties: {
              tipo: {
                enum: ["comentario", "cambio_estado", "sincronizacion"],
                description: "Tipo de actividad registrada (obligatorio)."
              },
              id_developer: {
                bsonType: "int",
                description: "Referencia al desarrollador autor de la actividad, si aplica."
              },
              contenido: {
                bsonType: "string",
                description: "Texto del comentario, si tipo es 'comentario'."
              },
              estado_anterior: {
                bsonType: "string",
                description: "Estado previo, si tipo es 'cambio_estado'."
              },
              estado_nuevo: {
                bsonType: "string",
                description: "Estado posterior, si tipo es 'cambio_estado'."
              },
              fecha: {
                bsonType: "date",
                description: "Fecha y hora de la actividad (obligatorio)."
              }
            }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

/* ---------------------------------------------------------------------
   2. Índices
   --------------------------------------------------------------------- */
db.webhook_events.createIndex({ id_repository: 1, fecha_recepcion: -1 });
db.webhook_events.createIndex({ tipo_evento: 1, plataforma: 1 });
db.issue_activity_logs.createIndex({ id_issue: 1 }, { unique: true });
db.issue_activity_logs.createIndex({ "actividad_reciente.fecha": -1 });

/* ---------------------------------------------------------------------
   3. Carga de documentos: webhook_events (128 documentos)
   Embedded Document (payload completo) + Extended Reference (repositorio)
   --------------------------------------------------------------------- */
db.webhook_events.insertMany([
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-04-14T11:00:05-05:00"),
    payload: {
      ref: "refs/heads/feature/portal",
      after: "6c2ef196347188a1595d2c28bf01ee34d1e91641",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "6c2ef196347188a1595d2c28bf01ee34d1e91641",
          message: "fix: corrige validación de token",
          timestamp: "2026-04-14T11:00:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/db/queries.sql"
          ],
          modified: [
            "tests/issues.spec.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(271),
            deletions: NumberInt(108)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-04-14T11:00:34-05:00"),
    payload: {
      ref: "refs/heads/hotfix/fechas",
      after: "ef2e9fbeb82dfceac4272c8b57d0fce770f10419",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "cvargas"
      },
      commits: [
        {
          id: "ef2e9fbeb82dfceac4272c8b57d0fce770f10419",
          message: "perf: optimiza consulta de reportes",
          timestamp: "2026-04-14T11:00:00-05:00",
          author: {
            name: "Camila Vargas León",
            username: "cvargas"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(264),
            deletions: NumberInt(130)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-04-17T01:00:13-05:00"),
    payload: {
      ref: "refs/heads/hotfix/fechas",
      after: "68a9b90c0c653194c61b8b48bc9cc0aa256bde5b",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "68a9b90c0c653194c61b8b48bc9cc0aa256bde5b",
          message: "refactor: separa servicio de métricas",
          timestamp: "2026-04-17T01:00:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/routes/webhooks.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(129),
            deletions: NumberInt(14)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-06-02T13:00:05-05:00"),
    payload: {
      ref: "refs/heads/fix/login",
      after: "078e7bf9a61f8f8cd12ac62865cff4f2555770d8",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "vchavez"
      },
      commits: [
        {
          id: "078e7bf9a61f8f8cd12ac62865cff4f2555770d8",
          message: "refactor: separa servicio de métricas",
          timestamp: "2026-06-02T13:00:00-05:00",
          author: {
            name: "Valeria Chávez Soto",
            username: "vchavez"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/app.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(35),
            deletions: NumberInt(25)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-06-03T10:00:32-05:00"),
    payload: {
      ref: "refs/heads/feature/reportes",
      after: "3387ca893226a52436bc099ad659993970060644",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "cvargas"
      },
      commits: [
        {
          id: "3387ca893226a52436bc099ad659993970060644",
          message: "perf: optimiza consulta de reportes",
          timestamp: "2026-06-03T10:00:00-05:00",
          author: {
            name: "Camila Vargas León",
            username: "cvargas"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/app.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(43),
            deletions: NumberInt(6)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-06-03T22:00:35-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "efca88e1f470a70ede55fd21801725af5dd591a9",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "acastillo"
      },
      commits: [
        {
          id: "efca88e1f470a70ede55fd21801725af5dd591a9",
          message: "feat: historial de estados de incidencia",
          timestamp: "2026-06-03T22:00:00-05:00",
          author: {
            name: "Andrea Castillo Ramos",
            username: "acastillo"
          },
          added: [
            "tests/issues.spec.ts"
          ],
          modified: [
            "src/routes/webhooks.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(252),
            deletions: NumberInt(46)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-06-04T06:00:19-05:00"),
    payload: {
      ref: "refs/heads/feature/webhooks",
      after: "2207ecf91c59d267678e2739eaf63d26bff370f8",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "2207ecf91c59d267678e2739eaf63d26bff370f8",
          message: "chore: actualiza dependencias",
          timestamp: "2026-06-04T06:00:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/routes/webhooks.ts"
          ],
          modified: [
            "src/auth/token.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(38),
            deletions: NumberInt(117)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-08T00:00:04-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/develop",
      checkout_sha: "c4253c4344fbd1c0c345423e0ec132de57265bfb",
      user_username: "fgutierrez",
      user_name: "Fiorella Gutiérrez Luna",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "c4253c4344fbd1c0c345423e0ec132de57265bfb",
          message: "fix: corrige cálculo de tiempo de resolución",
          timestamp: "2026-07-08T00:00:00-05:00",
          author: {
            name: "Fiorella Gutiérrez Luna",
            email: "fgutierrez@nexodev.pe"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "tests/issues.spec.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-08T12:00:31-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/fix/timeout",
      checkout_sha: "c1f92908e4bd26a44197cedcbdfbbd748bd1962c",
      user_username: "kramirez",
      user_name: "Kevin Ramírez Tello",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "c1f92908e4bd26a44197cedcbdfbbd748bd1962c",
          message: "fix: corrige cálculo de tiempo de resolución",
          timestamp: "2026-07-08T12:00:00-05:00",
          author: {
            name: "Kevin Ramírez Tello",
            email: "kramirez@nexodev.pe"
          },
          added: [
            "src/auth/token.ts"
          ],
          modified: [
            "src/routes/webhooks.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-08T20:30:16-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "881f47246068eaf6706d72b6d12da177fe416b36",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "odelgado"
      },
      commits: [
        {
          id: "881f47246068eaf6706d72b6d12da177fe416b36",
          message: "refactor: separa servicio de métricas (#39)",
          timestamp: "2026-07-08T20:30:00-05:00",
          author: {
            name: "Óscar Delgado Pinto",
            username: "odelgado"
          },
          added: [
            "src/db/queries.sql"
          ],
          modified: [
            "src/routes/webhooks.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(344),
            deletions: NumberInt(137)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-08T21:00:15-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/pagos-qr",
      checkout_sha: "e3ad65b407a6a68758ac93835f342b68c52791df",
      user_username: "kramirez",
      user_name: "Kevin Ramírez Tello",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "e3ad65b407a6a68758ac93835f342b68c52791df",
          message: "fix: corrige cálculo de tiempo de resolución",
          timestamp: "2026-07-08T21:00:00-05:00",
          author: {
            name: "Kevin Ramírez Tello",
            email: "kramirez@nexodev.pe"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "tests/issues.spec.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-09T03:00:39-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/pagos-qr",
      checkout_sha: "4a42dc4e36ca74e49190c5c4273828ba20d098cf",
      user_username: "sortiz",
      user_name: "Sebastián Ortiz Palacios",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "4a42dc4e36ca74e49190c5c4273828ba20d098cf",
          message: "feat: agrega filtro por tecnología",
          timestamp: "2026-07-09T03:00:00-05:00",
          author: {
            name: "Sebastián Ortiz Palacios",
            email: "sortiz@nexodev.pe"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/db/queries.sql"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-09T04:30:03-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "06e73ff45352300ec0541c13f4ecd3b2145db46d",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "cvargas"
      },
      commits: [
        {
          id: "06e73ff45352300ec0541c13f4ecd3b2145db46d",
          message: "fix: corrige cálculo de tiempo de resolución (#39)",
          timestamp: "2026-07-09T04:30:00-05:00",
          author: {
            name: "Camila Vargas León",
            username: "cvargas"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "src/auth/token.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(136),
            deletions: NumberInt(9)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-09T05:00:36-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/pagos-qr",
      checkout_sha: "1a4b69b02f27ab6a128bfafe40be40423ecb482f",
      user_username: "sortiz",
      user_name: "Sebastián Ortiz Palacios",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "1a4b69b02f27ab6a128bfafe40be40423ecb482f",
          message: "docs: actualiza README",
          timestamp: "2026-07-09T05:00:00-05:00",
          author: {
            name: "Sebastián Ortiz Palacios",
            email: "sortiz@nexodev.pe"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "tests/issues.spec.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-09T21:00:26-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/pagos-qr",
      checkout_sha: "5debee92637c9734533ec9b3cd9cd65b4a8aaa68",
      user_username: "kramirez",
      user_name: "Kevin Ramírez Tello",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "5debee92637c9734533ec9b3cd9cd65b4a8aaa68",
          message: "perf: optimiza consulta de reportes",
          timestamp: "2026-07-09T21:00:00-05:00",
          author: {
            name: "Kevin Ramírez Tello",
            email: "kramirez@nexodev.pe"
          },
          added: [
            "tests/issues.spec.ts"
          ],
          modified: [
            "docker-compose.yml"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-10T18:00:07-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/fix/timeout",
      checkout_sha: "21d87be80e1a7c40db68843fd3fc8453959a039c",
      user_username: "jhuamani",
      user_name: "José Huamaní Ríos",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "21d87be80e1a7c40db68843fd3fc8453959a039c",
          message: "perf: optimiza consulta de reportes",
          timestamp: "2026-07-10T18:00:00-05:00",
          author: {
            name: "José Huamaní Ríos",
            email: "jhuamani@nexodev.pe"
          },
          added: [
            "tests/issues.spec.ts"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-07-11T19:30:22-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(17),
      pull_request: {
        title: "Validación de correo acepta dominios inválidos (#39)",
        state: "open",
        merged: false,
        user: {
          login: "odelgado"
        },
        head: {
          ref: "develop"
        },
        base: {
          ref: "main"
        },
        created_at: "2026-07-11T19:30:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-07-11T23:30:33-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "dmendoza"
        },
        submitted_at: "2026-07-11T23:30:00-05:00"
      },
      pull_request: {
        number: NumberInt(17),
        title: "Validación de correo acepta dominios inválidos (#39)"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-07-12T02:30:16-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(17),
      pull_request: {
        title: "Validación de correo acepta dominios inválidos (#39)",
        state: "closed",
        merged: true,
        user: {
          login: "odelgado"
        },
        head: {
          ref: "develop"
        },
        base: {
          ref: "main"
        },
        created_at: "2026-07-11T19:30:00-05:00",
        merged_at: "2026-07-12T02:30:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-07-14T09:00:20-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(20),
      pull_request: {
        title: "Ver historial de estados de una incidencia (#30)",
        state: "open",
        merged: false,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "feature/portal"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-07-14T09:00:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-07-14T10:00:23-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "odelgado"
        },
        submitted_at: "2026-07-14T10:00:00-05:00"
      },
      pull_request: {
        number: NumberInt(20),
        title: "Ver historial de estados de una incidencia (#30)"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-07-14T11:00:31-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "odelgado"
        },
        submitted_at: "2026-07-14T11:00:00-05:00"
      },
      pull_request: {
        number: NumberInt(20),
        title: "Ver historial de estados de una incidencia (#30)"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-07-15T11:00:38-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(20),
      pull_request: {
        title: "Ver historial de estados de una incidencia (#30)",
        state: "closed",
        merged: true,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "feature/portal"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-07-14T09:00:00-05:00",
        merged_at: "2026-07-15T11:00:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-07-24T00:30:26-05:00"),
    payload: {
      ref: "refs/heads/feature/portal",
      after: "f4b21665ff477f9fbc3c952ca402c85f3096907f",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "cvargas"
      },
      commits: [
        {
          id: "f4b21665ff477f9fbc3c952ca402c85f3096907f",
          message: "refactor: separa servicio de métricas (#32)",
          timestamp: "2026-07-24T00:30:00-05:00",
          author: {
            name: "Camila Vargas León",
            username: "cvargas"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/auth/token.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(226),
            deletions: NumberInt(92)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-03T03:00:16-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/sync-erp",
      checkout_sha: "d95774cc46e69de852d3fe385d1cf83f5cc7a4ea",
      user_username: "external-bot",
      user_name: "Usuario externo",
      project: {
        name: "erp-integration",
        web_url: "https://gitlab.com/nexodev/erp-integration"
      },
      commits: [
        {
          id: "d95774cc46e69de852d3fe385d1cf83f5cc7a4ea",
          message: "fix: corrige validación de token",
          timestamp: "2026-08-03T03:00:00-05:00",
          author: {
            name: "Usuario externo",
            email: "bot@external.dev"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "tests/issues.spec.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-04T15:00:02-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/sync-erp",
      checkout_sha: "1de59c87302f0aaf04934eb17579beb009bb7c0c",
      user_username: "jhuamani",
      user_name: "José Huamaní Ríos",
      project: {
        name: "erp-integration",
        web_url: "https://gitlab.com/nexodev/erp-integration"
      },
      commits: [
        {
          id: "1de59c87302f0aaf04934eb17579beb009bb7c0c",
          message: "refactor: separa servicio de métricas",
          timestamp: "2026-08-04T15:00:00-05:00",
          author: {
            name: "José Huamaní Ríos",
            email: "jhuamani@nexodev.pe"
          },
          added: [
            "src/routes/webhooks.ts"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-04T18:00:10-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/sync-erp",
      checkout_sha: "cecd4aa91d665449eed29b480223a584585a9662",
      user_username: "jhuamani",
      user_name: "José Huamaní Ríos",
      project: {
        name: "erp-integration",
        web_url: "https://gitlab.com/nexodev/erp-integration"
      },
      commits: [
        {
          id: "cecd4aa91d665449eed29b480223a584585a9662",
          message: "refactor: separa servicio de métricas",
          timestamp: "2026-08-04T18:00:00-05:00",
          author: {
            name: "José Huamaní Ríos",
            email: "jhuamani@nexodev.pe"
          },
          added: [
            "README.md"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-05T23:15:29-05:00"),
    payload: {
      ref: "refs/heads/feature/webhooks",
      after: "79f020ff8d3b897d6b35a2e5ce3d9d8f0a2fc97b",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "79f020ff8d3b897d6b35a2e5ce3d9d8f0a2fc97b",
          message: "chore: actualiza dependencias (#16)",
          timestamp: "2026-08-05T23:15:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(241),
            deletions: NumberInt(75)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-08T13:45:31-05:00"),
    payload: {
      ref: "refs/heads/hotfix/fechas",
      after: "d55a3b669d895898bb04f49de2f16b898fd15e74",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "odelgado"
      },
      commits: [
        {
          id: "d55a3b669d895898bb04f49de2f16b898fd15e74",
          message: "fix: corrige cálculo de tiempo de resolución (#33)",
          timestamp: "2026-08-08T13:45:00-05:00",
          author: {
            name: "Óscar Delgado Pinto",
            username: "odelgado"
          },
          added: [
            "src/db/queries.sql"
          ],
          modified: [
            "src/app.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(28),
            deletions: NumberInt(91)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-08-10T02:45:32-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(19),
      pull_request: {
        title: "Cálculo incorrecto del tiempo de resolución (#40)",
        state: "open",
        merged: false,
        user: {
          login: "odelgado"
        },
        head: {
          ref: "hotfix/fechas"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-08-10T02:45:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-08-10T07:45:21-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "cvargas"
        },
        submitted_at: "2026-08-10T07:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(19),
        title: "Cálculo incorrecto del tiempo de resolución (#40)"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-08-10T11:45:06-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "dflores"
        },
        submitted_at: "2026-08-10T11:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(19),
        title: "Cálculo incorrecto del tiempo de resolución (#40)"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-08-10T19:45:11-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(19),
      pull_request: {
        title: "Cálculo incorrecto del tiempo de resolución (#40)",
        state: "closed",
        merged: true,
        user: {
          login: "odelgado"
        },
        head: {
          ref: "hotfix/fechas"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-08-10T02:45:00-05:00",
        merged_at: "2026-08-10T19:45:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-12T12:45:15-05:00"),
    payload: {
      ref: "refs/heads/hotfix/fechas",
      after: "40b147d5a30f9aed3458f094c1975dff17b83e17",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "external-bot"
      },
      commits: [
        {
          id: "40b147d5a30f9aed3458f094c1975dff17b83e17",
          message: "chore: actualiza dependencias (#33)",
          timestamp: "2026-08-12T12:45:00-05:00",
          author: {
            name: "Usuario externo",
            username: "external-bot"
          },
          added: [
            "tests/issues.spec.ts"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(300),
            deletions: NumberInt(56)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-12T18:45:22-05:00"),
    payload: {
      ref: "refs/heads/feature/portal",
      after: "9830e4d6995a5e67ff99b17bca1c77a3483fd673",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "9830e4d6995a5e67ff99b17bca1c77a3483fd673",
          message: "docs: actualiza README (#40)",
          timestamp: "2026-08-12T18:45:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/auth/token.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(99),
            deletions: NumberInt(134)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-15T12:45:40-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/pagos-qr",
      checkout_sha: "64edfd616cd41f44ab0f9e8de86a96c8d3c42b0e",
      user_username: "external-bot",
      user_name: "Usuario externo",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "64edfd616cd41f44ab0f9e8de86a96c8d3c42b0e",
          message: "feat: historial de estados de incidencia (#24)",
          timestamp: "2026-08-15T12:45:00-05:00",
          author: {
            name: "Usuario externo",
            email: "bot@external.dev"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/routes/webhooks.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-17T23:45:36-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/pagos-qr",
      checkout_sha: "4e0173090ad1680e147632533c1108dc9c575f4d",
      user_username: "jhuamani",
      user_name: "José Huamaní Ríos",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "4e0173090ad1680e147632533c1108dc9c575f4d",
          message: "fix: corrige validación de token (#23)",
          timestamp: "2026-08-17T23:45:00-05:00",
          author: {
            name: "José Huamaní Ríos",
            email: "jhuamani@nexodev.pe"
          },
          added: [
            "tests/issues.spec.ts"
          ],
          modified: [
            "src/app.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-08-19T07:45:32-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "jhuamani",
        name: "José Huamaní Ríos"
      },
      object_attributes: {
        iid: NumberInt(14),
        title: "Duplicado de commits al reprocesar webhook (#23)",
        state: "opened",
        action: "open",
        source_branch: "fix/timeout",
        target_branch: "develop"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-08-19T09:45:14-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "gsalas",
        name: "Gerardo Salas Huamán"
      },
      object_attributes: {
        iid: NumberInt(14),
        title: "Duplicado de commits al reprocesar webhook (#23)",
        action: "approved"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-08-19T14:45:19-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "jhuamani",
        name: "José Huamaní Ríos"
      },
      object_attributes: {
        iid: NumberInt(14),
        title: "Duplicado de commits al reprocesar webhook (#23)",
        state: "merged",
        action: "merge",
        source_branch: "fix/timeout",
        target_branch: "develop"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-20T17:45:11-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "67708181efb98ac55704d9303e299a908941397d",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "67708181efb98ac55704d9303e299a908941397d",
          message: "perf: optimiza consulta de reportes (#12)",
          timestamp: "2026-08-20T17:45:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "src/db/queries.sql"
          ],
          removed: [],
          stats: {
            additions: NumberInt(409),
            deletions: NumberInt(69)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-08-21T03:30:13-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(5),
      pull_request: {
        title: "Comentar una incidencia (#9)",
        state: "open",
        merged: false,
        user: {
          login: "cvargas"
        },
        head: {
          ref: "feature/metricas"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-08-21T03:30:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-08-21T06:20:35-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "acastillo"
        },
        submitted_at: "2026-08-21T06:20:00-05:00"
      },
      pull_request: {
        number: NumberInt(5),
        title: "Comentar una incidencia (#9)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-08-21T06:20:38-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "La solución no corresponde al alcance de la incidencia.",
        user: {
          login: "rparedes"
        },
        submitted_at: "2026-08-21T06:20:00-05:00"
      },
      pull_request: {
        number: NumberInt(5),
        title: "Comentar una incidencia (#9)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-08-21T06:30:26-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(5),
      pull_request: {
        title: "Comentar una incidencia (#9)",
        state: "closed",
        merged: false,
        user: {
          login: "cvargas"
        },
        head: {
          ref: "feature/metricas"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-08-21T03:30:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-21T11:45:33-05:00"),
    payload: {
      ref: "refs/heads/feature/metricas",
      after: "ae126156979eaf45ca048c3b86051968798123b2",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "acastillo"
      },
      commits: [
        {
          id: "ae126156979eaf45ca048c3b86051968798123b2",
          message: "fix: corrige cálculo de tiempo de resolución (#11)",
          timestamp: "2026-08-21T11:45:00-05:00",
          author: {
            name: "Andrea Castillo Ramos",
            username: "acastillo"
          },
          added: [
            "src/auth/token.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(339),
            deletions: NumberInt(127)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-21T19:45:13-05:00"),
    payload: {
      ref: "refs/heads/fix/login",
      after: "4c0655448dbbc7c274ef1e56c37c869d62254d05",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "4c0655448dbbc7c274ef1e56c37c869d62254d05",
          message: "fix: corrige validación de token (#11)",
          timestamp: "2026-08-21T19:45:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "README.md"
          ],
          modified: [
            "src/auth/token.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(283),
            deletions: NumberInt(128)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-21T20:45:37-05:00"),
    payload: {
      ref: "refs/heads/fix/login",
      after: "d4c29c742c1f76432fd21043d69c34595e314dff",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "acastillo"
      },
      commits: [
        {
          id: "d4c29c742c1f76432fd21043d69c34595e314dff",
          message: "feat: historial de estados de incidencia (#11)",
          timestamp: "2026-08-21T20:45:00-05:00",
          author: {
            name: "Andrea Castillo Ramos",
            username: "acastillo"
          },
          added: [
            "tests/issues.spec.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(127),
            deletions: NumberInt(102)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-08-23T15:45:14-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(11),
      pull_request: {
        title: "Asignar desarrolladores a un proyecto (#11)",
        state: "open",
        merged: false,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "feature/reportes"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-08-23T15:45:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-08-23T22:45:07-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "acastillo"
        },
        submitted_at: "2026-08-23T22:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(11),
        title: "Asignar desarrolladores a un proyecto (#11)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-24T01:45:13-05:00"),
    payload: {
      ref: "refs/heads/feature/metricas",
      after: "1613fa27d1e58496e3813016f81dce0f32176caf",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "1613fa27d1e58496e3813016f81dce0f32176caf",
          message: "chore: actualiza dependencias (#11)",
          timestamp: "2026-08-24T01:45:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/db/queries.sql"
          ],
          removed: [],
          stats: {
            additions: NumberInt(178),
            deletions: NumberInt(95)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-08-25T13:45:17-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(11),
      pull_request: {
        title: "Asignar desarrolladores a un proyecto (#11)",
        state: "closed",
        merged: true,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "feature/reportes"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-08-23T15:45:00-05:00",
        merged_at: "2026-08-25T13:45:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-26T08:15:11-05:00"),
    payload: {
      ref: "refs/heads/feature/webhooks",
      after: "fac1e0581dabd72d7480754a4c05253cc4cf9231",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "vchavez"
      },
      commits: [
        {
          id: "fac1e0581dabd72d7480754a4c05253cc4cf9231",
          message: "docs: actualiza README (#14)",
          timestamp: "2026-08-26T08:15:00-05:00",
          author: {
            name: "Valeria Chávez Soto",
            username: "vchavez"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "src/routes/webhooks.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(53),
            deletions: NumberInt(79)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-08-30T23:00:02-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/pagos-qr",
      checkout_sha: "6f956d32b27dda404df7a4ba8a17af0642396e8e",
      user_username: "fgutierrez",
      user_name: "Fiorella Gutiérrez Luna",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "6f956d32b27dda404df7a4ba8a17af0642396e8e",
          message: "chore: actualiza dependencias (#27)",
          timestamp: "2026-08-30T23:00:00-05:00",
          author: {
            name: "Fiorella Gutiérrez Luna",
            email: "fgutierrez@nexodev.pe"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-06T12:45:26-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(3),
      pull_request: {
        title: "Notificación duplicada al cambiar de estado (#13)",
        state: "open",
        merged: false,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "feature/metricas"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-09-06T12:45:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-06T12:45:36-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(8),
      pull_request: {
        title: "Notificación duplicada al cambiar de estado (#13)",
        state: "open",
        merged: false,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "develop"
        },
        base: {
          ref: "main"
        },
        created_at: "2026-09-06T12:45:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-06T15:45:11-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "cvargas"
        },
        submitted_at: "2026-09-06T15:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(8),
        title: "Notificación duplicada al cambiar de estado (#13)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-06T16:45:33-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "vchavez"
        },
        submitted_at: "2026-09-06T16:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(3),
        title: "Notificación duplicada al cambiar de estado (#13)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-06T19:45:37-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "acastillo"
        },
        submitted_at: "2026-09-06T19:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(3),
        title: "Notificación duplicada al cambiar de estado (#13)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-07T19:45:29-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(3),
      pull_request: {
        title: "Notificación duplicada al cambiar de estado (#13)",
        state: "closed",
        merged: true,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "feature/metricas"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-09-06T12:45:00-05:00",
        merged_at: "2026-09-07T19:45:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-07T23:45:10-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(8),
      pull_request: {
        title: "Notificación duplicada al cambiar de estado (#13)",
        state: "closed",
        merged: true,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "develop"
        },
        base: {
          ref: "main"
        },
        created_at: "2026-09-06T12:45:00-05:00",
        merged_at: "2026-09-07T23:45:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-08T11:30:06-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "kramirez",
        name: "Kevin Ramírez Tello"
      },
      object_attributes: {
        iid: NumberInt(15),
        title: "Exportar reporte mensual en PDF (#25)",
        state: "opened",
        action: "open",
        source_branch: "feature/pagos-qr",
        target_branch: "develop"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-08T13:30:35-05:00"),
    payload: {
      object_kind: "note",
      user: {
        username: "gsalas",
        name: "Gerardo Salas Huamán"
      },
      object_attributes: {
        note: "Falta manejar el caso de error y agregar pruebas.",
        noteable_type: "MergeRequest"
      },
      merge_request: {
        iid: NumberInt(15),
        title: "Exportar reporte mensual en PDF (#25)"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-08T21:30:05-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "gsalas",
        name: "Gerardo Salas Huamán"
      },
      object_attributes: {
        iid: NumberInt(15),
        title: "Exportar reporte mensual en PDF (#25)",
        action: "approved"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-09T09:30:32-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "kramirez",
        name: "Kevin Ramírez Tello"
      },
      object_attributes: {
        iid: NumberInt(15),
        title: "Exportar reporte mensual en PDF (#25)",
        state: "merged",
        action: "merge",
        source_branch: "feature/pagos-qr",
        target_branch: "develop"
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-09-10T09:45:25-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "2f9ac342d04d235774cc76b622249ce0edb893e4",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "vchavez"
      },
      commits: [
        {
          id: "2f9ac342d04d235774cc76b622249ce0edb893e4",
          message: "feat: agrega endpoint de sincronización (#13)",
          timestamp: "2026-09-10T09:45:00-05:00",
          author: {
            name: "Valeria Chávez Soto",
            username: "vchavez"
          },
          added: [
            "README.md"
          ],
          modified: [
            "src/db/queries.sql"
          ],
          removed: [],
          stats: {
            additions: NumberInt(198),
            deletions: NumberInt(12)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-11T07:30:04-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "kramirez",
        name: "Kevin Ramírez Tello"
      },
      object_attributes: {
        iid: NumberInt(12),
        title: "Exportar reporte mensual en PDF (#25)",
        state: "opened",
        action: "open",
        source_branch: "develop",
        target_branch: "main"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-11T12:30:16-05:00"),
    payload: {
      object_kind: "note",
      user: {
        username: "gsalas",
        name: "Gerardo Salas Huamán"
      },
      object_attributes: {
        note: "Falta manejar el caso de error y agregar pruebas.",
        noteable_type: "MergeRequest"
      },
      merge_request: {
        iid: NumberInt(12),
        title: "Exportar reporte mensual en PDF (#25)"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-11T15:30:14-05:00"),
    payload: {
      object_kind: "note",
      user: {
        username: "gsalas",
        name: "Gerardo Salas Huamán"
      },
      object_attributes: {
        note: "La solución no corresponde al alcance de la incidencia.",
        noteable_type: "MergeRequest"
      },
      merge_request: {
        iid: NumberInt(12),
        title: "Exportar reporte mensual en PDF (#25)"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-12T20:30:07-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "kramirez",
        name: "Kevin Ramírez Tello"
      },
      object_attributes: {
        iid: NumberInt(12),
        title: "Exportar reporte mensual en PDF (#25)",
        state: "closed",
        action: "close",
        source_branch: "develop",
        target_branch: "main"
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-19T18:30:11-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(10),
      pull_request: {
        title: "Configurar pipeline de CI en GitHub Actions (#7)",
        state: "open",
        merged: false,
        user: {
          login: "vchavez"
        },
        head: {
          ref: "feature/tablero"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-09-19T18:30:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-09-19T19:30:22-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "097bfe90081d3403ddcb0998d000653f96265567",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "acastillo"
      },
      commits: [
        {
          id: "097bfe90081d3403ddcb0998d000653f96265567",
          message: "feat: agrega endpoint de sincronización (#7)",
          timestamp: "2026-09-19T19:30:00-05:00",
          author: {
            name: "Andrea Castillo Ramos",
            username: "acastillo"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "docker-compose.yml"
          ],
          removed: [],
          stats: {
            additions: NumberInt(313),
            deletions: NumberInt(81)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-19T20:15:02-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(18),
      pull_request: {
        title: "Visualizar métricas DORA del equipo (#36)",
        state: "open",
        merged: false,
        user: {
          login: "cvargas"
        },
        head: {
          ref: "hotfix/fechas"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-09-19T20:15:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-20T01:30:08-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "acastillo"
        },
        submitted_at: "2026-09-20T01:30:00-05:00"
      },
      pull_request: {
        number: NumberInt(10),
        title: "Configurar pipeline de CI en GitHub Actions (#7)"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-20T03:15:31-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "odelgado"
        },
        submitted_at: "2026-09-20T03:15:00-05:00"
      },
      pull_request: {
        number: NumberInt(18),
        title: "Visualizar métricas DORA del equipo (#36)"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-20T06:15:28-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "dmendoza"
        },
        submitted_at: "2026-09-20T06:15:00-05:00"
      },
      pull_request: {
        number: NumberInt(18),
        title: "Visualizar métricas DORA del equipo (#36)"
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-20T13:30:17-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(10),
      pull_request: {
        title: "Configurar pipeline de CI en GitHub Actions (#7)",
        state: "closed",
        merged: true,
        user: {
          login: "vchavez"
        },
        head: {
          ref: "feature/tablero"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-09-19T18:30:00-05:00",
        merged_at: "2026-09-20T13:30:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-21T09:15:15-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(18),
      pull_request: {
        title: "Visualizar métricas DORA del equipo (#36)",
        state: "closed",
        merged: true,
        user: {
          login: "cvargas"
        },
        head: {
          ref: "hotfix/fechas"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-09-19T20:15:00-05:00",
        merged_at: "2026-09-21T09:15:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(4),
    plataforma: "github",
    repositorio: {
      nombre: "portal-clientes",
      url: "https://github.com/nexodev/portal-clientes"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-09-22T09:15:05-05:00"),
    payload: {
      ref: "refs/heads/feature/portal",
      after: "2ef5290914e82613438b995c807dfaff92b6537c",
      repository: {
        name: "portal-clientes",
        full_name: "nexodev/portal-clientes"
      },
      pusher: {
        name: "odelgado"
      },
      commits: [
        {
          id: "2ef5290914e82613438b995c807dfaff92b6537c",
          message: "fix: corrige validación de token (#36)",
          timestamp: "2026-09-22T09:15:00-05:00",
          author: {
            name: "Óscar Delgado Pinto",
            username: "odelgado"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/routes/webhooks.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(157),
            deletions: NumberInt(40)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-09-22T10:45:26-05:00"),
    payload: {
      ref: "refs/heads/feature/metricas",
      after: "56c818a4f05432f40a264284a78b150f2c3e6dc5",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "acastillo"
      },
      commits: [
        {
          id: "56c818a4f05432f40a264284a78b150f2c3e6dc5",
          message: "fix: corrige validación de token (#4)",
          timestamp: "2026-09-22T10:45:00-05:00",
          author: {
            name: "Andrea Castillo Ramos",
            username: "acastillo"
          },
          added: [
            "src/auth/token.ts"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(420),
            deletions: NumberInt(68)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-09-23T15:45:10-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "36cf64bf504f380bdf78bccfb1a4dedfc96d40b4",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "36cf64bf504f380bdf78bccfb1a4dedfc96d40b4",
          message: "chore: actualiza dependencias (#4)",
          timestamp: "2026-09-23T15:45:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/auth/token.ts"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(341),
            deletions: NumberInt(111)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-24T20:45:08-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(4),
      pull_request: {
        title: "Auditoría de acciones críticas (#4)",
        state: "open",
        merged: false,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "feature/webhooks"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-09-24T20:45:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-25T04:45:29-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "acastillo"
        },
        submitted_at: "2026-09-25T04:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(4),
        title: "Auditoría de acciones críticas (#4)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-25T12:45:29-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "rparedes"
        },
        submitted_at: "2026-09-25T12:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(4),
        title: "Auditoría de acciones críticas (#4)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-09-26T01:45:34-05:00"),
    payload: {
      ref: "refs/heads/feature/webhooks",
      after: "c0b71eb71504da89f747fe37e786b496d3261820",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "acastillo"
      },
      commits: [
        {
          id: "c0b71eb71504da89f747fe37e786b496d3261820",
          message: "docs: actualiza README (#4)",
          timestamp: "2026-09-26T01:45:00-05:00",
          author: {
            name: "Andrea Castillo Ramos",
            username: "acastillo"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "src/auth/token.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(294),
            deletions: NumberInt(134)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-26T15:45:02-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(4),
      pull_request: {
        title: "Auditoría de acciones críticas (#4)",
        state: "closed",
        merged: true,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "feature/webhooks"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-09-24T20:45:00-05:00",
        merged_at: "2026-09-26T15:45:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-09-29T23:00:21-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "jhuamani",
        name: "José Huamaní Ríos"
      },
      object_attributes: {
        iid: NumberInt(22),
        title: "Dockerizar servicio de métricas (#45)",
        state: "opened",
        action: "open",
        source_branch: "feature/sync-erp",
        target_branch: "develop"
      }
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-09-30T04:00:19-05:00"),
    payload: {
      object_kind: "note",
      user: {
        username: "dflores",
        name: "Dayana Flores Ccori"
      },
      object_attributes: {
        note: "Falta manejar el caso de error y agregar pruebas.",
        noteable_type: "MergeRequest"
      },
      merge_request: {
        iid: NumberInt(22),
        title: "Dockerizar servicio de métricas (#45)"
      }
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-02T22:45:24-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/sync-erp",
      checkout_sha: "1fcf7abef3b90610a907834022a3d94426a5f0cc",
      user_username: "jhuamani",
      user_name: "José Huamaní Ríos",
      project: {
        name: "erp-integration",
        web_url: "https://gitlab.com/nexodev/erp-integration"
      },
      commits: [
        {
          id: "1fcf7abef3b90610a907834022a3d94426a5f0cc",
          message: "refactor: separa servicio de métricas (#44)",
          timestamp: "2026-10-02T22:45:00-05:00",
          author: {
            name: "José Huamaní Ríos",
            email: "jhuamani@nexodev.pe"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-04T03:15:05-05:00"),
    payload: {
      ref: "refs/heads/fix/login",
      after: "aceb286c3b316e098306036a76490b06708e7ee8",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "cvargas"
      },
      commits: [
        {
          id: "aceb286c3b316e098306036a76490b06708e7ee8",
          message: "test: agrega pruebas de integración (#8)",
          timestamp: "2026-10-04T03:15:00-05:00",
          author: {
            name: "Camila Vargas León",
            username: "cvargas"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(216),
            deletions: NumberInt(12)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-05T08:45:30-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "jhuamani",
        name: "José Huamaní Ríos"
      },
      object_attributes: {
        iid: NumberInt(21),
        title: "Configurar pipeline de CI en GitHub Actions (#44)",
        state: "opened",
        action: "open",
        source_branch: "develop",
        target_branch: "main"
      }
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-05T11:45:30-05:00"),
    payload: {
      object_kind: "note",
      user: {
        username: "dflores",
        name: "Dayana Flores Ccori"
      },
      object_attributes: {
        note: "Falta manejar el caso de error y agregar pruebas.",
        noteable_type: "MergeRequest"
      },
      merge_request: {
        iid: NumberInt(21),
        title: "Configurar pipeline de CI en GitHub Actions (#44)"
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-06T05:15:07-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "6788f9080340f093c8f3c322a28b5f5de843c753",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "6788f9080340f093c8f3c322a28b5f5de843c753",
          message: "chore: actualiza dependencias (#8)",
          timestamp: "2026-10-06T05:15:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(380),
            deletions: NumberInt(37)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-07T10:45:36-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(9),
      pull_request: {
        title: "Control de acceso por roles (#15)",
        state: "open",
        merged: false,
        user: {
          login: "acastillo"
        },
        head: {
          ref: "feature/reportes"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-10-07T10:45:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-07T11:45:40-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "rparedes"
        },
        submitted_at: "2026-10-07T11:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(9),
        title: "Control de acceso por roles (#15)"
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-07T19:45:03-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "La solución no corresponde al alcance de la incidencia.",
        user: {
          login: "dmendoza"
        },
        submitted_at: "2026-10-07T19:45:00-05:00"
      },
      pull_request: {
        number: NumberInt(9),
        title: "Control de acceso por roles (#15)"
      }
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-08T04:15:19-05:00"),
    payload: {
      ref: "refs/heads/feature/reportes",
      after: "bad25e4dc520de3e2eb82c995cf6b9d3f33434b6",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "cvargas"
      },
      commits: [
        {
          id: "bad25e4dc520de3e2eb82c995cf6b9d3f33434b6",
          message: "feat: historial de estados de incidencia (#8)",
          timestamp: "2026-10-08T04:15:00-05:00",
          author: {
            name: "Camila Vargas León",
            username: "cvargas"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(244),
            deletions: NumberInt(47)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-08T05:15:13-05:00"),
    payload: {
      ref: "refs/heads/develop",
      after: "3152c7168660376a0ca7875b6f7d4b65f0ada48b",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "vchavez"
      },
      commits: [
        {
          id: "3152c7168660376a0ca7875b6f7d4b65f0ada48b",
          message: "test: agrega pruebas de integración (#8)",
          timestamp: "2026-10-08T05:15:00-05:00",
          author: {
            name: "Valeria Chávez Soto",
            username: "vchavez"
          },
          added: [
            "tests/issues.spec.ts"
          ],
          modified: [
            "src/auth/token.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(294),
            deletions: NumberInt(90)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-08T09:45:38-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(9),
      pull_request: {
        title: "Control de acceso por roles (#15)",
        state: "closed",
        merged: false,
        user: {
          login: "acastillo"
        },
        head: {
          ref: "feature/reportes"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-10-07T10:45:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(5),
    plataforma: "gitlab",
    repositorio: {
      nombre: "erp-integration",
      url: "https://gitlab.com/nexodev/erp-integration"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-08T13:15:27-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/sync-erp",
      checkout_sha: "62aabeeff088019b1213bf07e436571dc47a99a5",
      user_username: "jhuamani",
      user_name: "José Huamaní Ríos",
      project: {
        name: "erp-integration",
        web_url: "https://gitlab.com/nexodev/erp-integration"
      },
      commits: [
        {
          id: "62aabeeff088019b1213bf07e436571dc47a99a5",
          message: "feat: agrega endpoint de sincronización (#43)",
          timestamp: "2026-10-08T13:15:00-05:00",
          author: {
            name: "José Huamaní Ríos",
            email: "jhuamani@nexodev.pe"
          },
          added: [
            "src/auth/token.ts"
          ],
          modified: [
            "docker-compose.yml"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-10T22:45:08-05:00"),
    payload: {
      ref: "refs/heads/feature/webhooks",
      after: "226c212b83e72d3de71599502ae20a8b2b725a9e",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "226c212b83e72d3de71599502ae20a8b2b725a9e",
          message: "feat: agrega filtro por tecnología (#15)",
          timestamp: "2026-10-10T22:45:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(410),
            deletions: NumberInt(29)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-12T08:30:23-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "jhuamani",
        name: "José Huamaní Ríos"
      },
      object_attributes: {
        iid: NumberInt(16),
        title: "Error al fusionar PR con conflictos (#19)",
        state: "opened",
        action: "open",
        source_branch: "feature/pagos-qr",
        target_branch: "develop"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-12T12:30:18-05:00"),
    payload: {
      object_kind: "note",
      user: {
        username: "kramirez",
        name: "Kevin Ramírez Tello"
      },
      object_attributes: {
        note: "Falta manejar el caso de error y agregar pruebas.",
        noteable_type: "MergeRequest"
      },
      merge_request: {
        iid: NumberInt(16),
        title: "Error al fusionar PR con conflictos (#19)"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-12T19:30:12-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "sortiz",
        name: "Sebastián Ortiz Palacios"
      },
      object_attributes: {
        iid: NumberInt(16),
        title: "Error al fusionar PR con conflictos (#19)",
        action: "approved"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-13T03:30:21-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/develop",
      checkout_sha: "cb76b9ab71ffa2895ee14bbb93026179bea0bca9",
      user_username: "fgutierrez",
      user_name: "Fiorella Gutiérrez Luna",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "cb76b9ab71ffa2895ee14bbb93026179bea0bca9",
          message: "chore: actualiza dependencias (#19)",
          timestamp: "2026-10-13T03:30:00-05:00",
          author: {
            name: "Fiorella Gutiérrez Luna",
            email: "fgutierrez@nexodev.pe"
          },
          added: [
            "src/routes/webhooks.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-14T07:30:11-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "jhuamani",
        name: "José Huamaní Ríos"
      },
      object_attributes: {
        iid: NumberInt(16),
        title: "Error al fusionar PR con conflictos (#19)",
        state: "merged",
        action: "merge",
        source_branch: "feature/pagos-qr",
        target_branch: "develop"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-15T17:15:09-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(1),
      pull_request: {
        title: "Fuga de memoria en el servicio de sincronización (#10)",
        state: "open",
        merged: false,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "develop"
        },
        base: {
          ref: "main"
        },
        created_at: "2026-10-15T17:15:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-15T22:15:32-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "vchavez"
        },
        submitted_at: "2026-10-15T22:15:00-05:00"
      },
      pull_request: {
        number: NumberInt(1),
        title: "Fuga de memoria en el servicio de sincronización (#10)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-16T06:15:30-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "rparedes"
        },
        submitted_at: "2026-10-16T06:15:00-05:00"
      },
      pull_request: {
        number: NumberInt(1),
        title: "Fuga de memoria en el servicio de sincronización (#10)"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-16T11:00:38-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/feature/pagos-qr",
      checkout_sha: "c129125bf1fc6d8ee7e4f6ffc425c61045b4c46e",
      user_username: "jhuamani",
      user_name: "José Huamaní Ríos",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "c129125bf1fc6d8ee7e4f6ffc425c61045b4c46e",
          message: "refactor: separa servicio de métricas (#18)",
          timestamp: "2026-10-16T11:00:00-05:00",
          author: {
            name: "José Huamaní Ríos",
            email: "jhuamani@nexodev.pe"
          },
          added: [
            "docker-compose.yml"
          ],
          modified: [
            "src/services/metrics.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-16T11:15:31-05:00"),
    payload: {
      ref: "refs/heads/feature/metricas",
      after: "fb13e093a15e1667e35fc4a155a22c56acfce185",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "fb13e093a15e1667e35fc4a155a22c56acfce185",
          message: "fix: corrige cálculo de tiempo de resolución (#10)",
          timestamp: "2026-10-16T11:15:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "src/auth/token.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(227),
            deletions: NumberInt(42)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-16T11:15:38-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(1),
      pull_request: {
        title: "Fuga de memoria en el servicio de sincronización (#10)",
        state: "closed",
        merged: true,
        user: {
          login: "dmendoza"
        },
        head: {
          ref: "develop"
        },
        base: {
          ref: "main"
        },
        created_at: "2026-10-15T17:15:00-05:00",
        merged_at: "2026-10-16T11:15:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-16T16:15:22-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(7),
      pull_request: {
        title: "Fuga de memoria en el servicio de sincronización (#10)",
        state: "open",
        merged: false,
        user: {
          login: "acastillo"
        },
        head: {
          ref: "fix/login"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-10-16T16:15:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-16T17:15:15-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "cvargas"
        },
        submitted_at: "2026-10-16T17:15:00-05:00"
      },
      pull_request: {
        number: NumberInt(7),
        title: "Fuga de memoria en el servicio de sincronización (#10)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-17T04:15:18-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(7),
      pull_request: {
        title: "Fuga de memoria en el servicio de sincronización (#10)",
        state: "closed",
        merged: true,
        user: {
          login: "acastillo"
        },
        head: {
          ref: "fix/login"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-10-16T16:15:00-05:00",
        merged_at: "2026-10-17T04:15:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-20T06:00:08-05:00"),
    payload: {
      ref: "refs/heads/fix/login",
      after: "71ea34de825ae59d643fbe740b1b2de3b4ff3121",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "acastillo"
      },
      commits: [
        {
          id: "71ea34de825ae59d643fbe740b1b2de3b4ff3121",
          message: "feat: agrega endpoint de sincronización (#6)",
          timestamp: "2026-10-20T06:00:00-05:00",
          author: {
            name: "Andrea Castillo Ramos",
            username: "acastillo"
          },
          added: [
            "src/auth/token.ts"
          ],
          modified: [
            "src/routes/webhooks.ts"
          ],
          removed: [],
          stats: {
            additions: NumberInt(419),
            deletions: NumberInt(54)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-21T22:00:08-05:00"),
    payload: {
      ref: "refs/heads/feature/webhooks",
      after: "93035c5823c0baf8d46633739f112e5392e0b98a",
      repository: {
        name: "pulso-backend",
        full_name: "nexodev/pulso-backend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "93035c5823c0baf8d46633739f112e5392e0b98a",
          message: "feat: historial de estados de incidencia (#6)",
          timestamp: "2026-10-21T22:00:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/app.ts"
          ],
          modified: [
            "docker-compose.yml"
          ],
          removed: [],
          stats: {
            additions: NumberInt(34),
            deletions: NumberInt(36)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-23T10:15:09-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/develop",
      checkout_sha: "6d1631ee7c8cad7d1df7b0518572b919d5802df0",
      user_username: "kramirez",
      user_name: "Kevin Ramírez Tello",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "6d1631ee7c8cad7d1df7b0518572b919d5802df0",
          message: "feat: agrega endpoint de sincronización (#17)",
          timestamp: "2026-10-23T10:15:00-05:00",
          author: {
            name: "Kevin Ramírez Tello",
            email: "kramirez@nexodev.pe"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "docker-compose.yml"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(2),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-frontend",
      url: "https://github.com/nexodev/pulso-frontend"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-23T16:00:09-05:00"),
    payload: {
      ref: "refs/heads/feature/tablero",
      after: "fec3e87a4e5277dde0badf57be656db5b893b89c",
      repository: {
        name: "pulso-frontend",
        full_name: "nexodev/pulso-frontend"
      },
      pusher: {
        name: "dmendoza"
      },
      commits: [
        {
          id: "fec3e87a4e5277dde0badf57be656db5b893b89c",
          message: "test: agrega pruebas de integración (#6)",
          timestamp: "2026-10-23T16:00:00-05:00",
          author: {
            name: "Diego Mendoza Arce",
            username: "dmendoza"
          },
          added: [
            "src/services/metrics.ts"
          ],
          modified: [
            "README.md"
          ],
          removed: [],
          stats: {
            additions: NumberInt(351),
            deletions: NumberInt(47)
          }
        }
      ]
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-25T10:00:19-05:00"),
    payload: {
      object_kind: "merge_request",
      user: {
        username: "kramirez",
        name: "Kevin Ramírez Tello"
      },
      object_attributes: {
        iid: NumberInt(13),
        title: "Filtrar incidencias por tecnología (#22)",
        state: "opened",
        action: "open",
        source_branch: "fix/timeout",
        target_branch: "develop"
      }
    }
  },
  {
    id_repository: NumberInt(3),
    plataforma: "gitlab",
    repositorio: {
      nombre: "pagos-mobile",
      url: "https://gitlab.com/nexodev/pagos-mobile"
    },
    tipo_evento: "push",
    fecha_recepcion: ISODate("2026-10-26T18:00:03-05:00"),
    payload: {
      object_kind: "push",
      event_name: "push",
      ref: "refs/heads/fix/timeout",
      checkout_sha: "00092be3a7666de19107097398c15640048094f9",
      user_username: "fgutierrez",
      user_name: "Fiorella Gutiérrez Luna",
      project: {
        name: "pagos-mobile",
        web_url: "https://gitlab.com/nexodev/pagos-mobile"
      },
      commits: [
        {
          id: "00092be3a7666de19107097398c15640048094f9",
          message: "fix: corrige cálculo de tiempo de resolución (#26)",
          timestamp: "2026-10-26T18:00:00-05:00",
          author: {
            name: "Fiorella Gutiérrez Luna",
            email: "fgutierrez@nexodev.pe"
          },
          added: [
            "src/routes/webhooks.ts"
          ],
          modified: [
            "tests/issues.spec.ts"
          ],
          removed: []
        }
      ],
      total_commits_count: NumberInt(1)
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-28T08:15:09-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(6),
      pull_request: {
        title: "Documentar API de webhooks (#5)",
        state: "open",
        merged: false,
        user: {
          login: "cvargas"
        },
        head: {
          ref: "feature/webhooks"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-10-28T08:15:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-28T11:15:06-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "vchavez"
        },
        submitted_at: "2026-10-28T11:15:00-05:00"
      },
      pull_request: {
        number: NumberInt(6),
        title: "Documentar API de webhooks (#5)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-28T14:15:28-05:00"),
    payload: {
      action: "opened",
      number: NumberInt(2),
      pull_request: {
        title: "Documentar API de webhooks (#5)",
        state: "open",
        merged: false,
        user: {
          login: "acastillo"
        },
        head: {
          ref: "feature/webhooks"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-10-28T14:15:00-05:00",
        merged_at: null
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-28T15:15:21-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "changes_requested",
        body: "Falta manejar el caso de error y agregar pruebas.",
        user: {
          login: "cvargas"
        },
        submitted_at: "2026-10-28T15:15:00-05:00"
      },
      pull_request: {
        number: NumberInt(2),
        title: "Documentar API de webhooks (#5)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "code_review",
    fecha_recepcion: ISODate("2026-10-28T23:15:37-05:00"),
    payload: {
      action: "submitted",
      review: {
        state: "approved",
        body: "Código claro y con pruebas. Aprobado.",
        user: {
          login: "rparedes"
        },
        submitted_at: "2026-10-28T23:15:00-05:00"
      },
      pull_request: {
        number: NumberInt(2),
        title: "Documentar API de webhooks (#5)"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-30T02:15:14-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(2),
      pull_request: {
        title: "Documentar API de webhooks (#5)",
        state: "closed",
        merged: true,
        user: {
          login: "acastillo"
        },
        head: {
          ref: "feature/webhooks"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-10-28T14:15:00-05:00",
        merged_at: "2026-10-30T02:15:00-05:00"
      }
    }
  },
  {
    id_repository: NumberInt(1),
    plataforma: "github",
    repositorio: {
      nombre: "pulso-backend",
      url: "https://github.com/nexodev/pulso-backend"
    },
    tipo_evento: "pull_request",
    fecha_recepcion: ISODate("2026-10-30T05:15:23-05:00"),
    payload: {
      action: "closed",
      number: NumberInt(6),
      pull_request: {
        title: "Documentar API de webhooks (#5)",
        state: "closed",
        merged: true,
        user: {
          login: "cvargas"
        },
        head: {
          ref: "feature/webhooks"
        },
        base: {
          ref: "develop"
        },
        created_at: "2026-10-28T08:15:00-05:00",
        merged_at: "2026-10-30T05:15:00-05:00"
      }
    }
  }
]);

/* ---------------------------------------------------------------------
   4. Carga de documentos: issue_activity_logs (46 documentos)
   Subset Pattern: solo las 10 actividades más recientes por incidencia.
   El historial completo está en Issue_Comment e Issue_Status_History.
   --------------------------------------------------------------------- */
db.issue_activity_logs.insertMany([
  {
    id_issue: NumberInt(1),
    id_project: NumberInt(1),
    titulo: "Crear índices para consultas de reportes",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-09-03T20:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-01T16:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-02T17:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(10),
        contenido: "Ya está desplegado en staging.",
        fecha: ISODate("2026-09-03T01:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-09-03T05:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(1),
        contenido: "Se identificó la causa raíz en el módulo de autenticación.",
        fecha: ISODate("2026-09-03T19:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(8),
        contenido: "Listo para revisión de código.",
        fecha: ISODate("2026-09-03T19:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(1),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-09-03T20:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(2),
    id_project: NumberInt(1),
    titulo: "Paginación rota en listado de incidencias",
    total_actividades: NumberInt(4),
    ultima_actividad: ISODate("2026-09-04T09:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(1),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-01T15:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-02T04:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Se requiere validar con el cliente antes de cerrar.",
        fecha: ISODate("2026-09-02T09:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(1),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-09-04T09:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(3),
    id_project: NumberInt(1),
    titulo: "Configurar caché con Redis",
    total_actividades: NumberInt(3),
    ultima_actividad: ISODate("2026-09-22T02:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-19T13:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-19T20:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(6),
        contenido: "Pendiente revisión del Tech Lead.",
        fecha: ISODate("2026-09-22T02:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(4),
    id_project: NumberInt(1),
    titulo: "Auditoría de acciones críticas",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-09-26T01:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-21T17:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(6),
        contenido: "Commit 56c818a sincronizado desde pulso-backend: fix: corrige validación de token",
        fecha: ISODate("2026-09-22T10:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(14),
        contenido: "Agrego pruebas unitarias para este caso.",
        fecha: ISODate("2026-09-23T08:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 36cf64b sincronizado desde pulso-frontend: chore: actualiza dependencias",
        fecha: ISODate("2026-09-23T15:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(6),
        contenido: "Commit c0b71eb sincronizado desde pulso-backend: docs: actualiza README",
        fecha: ISODate("2026-09-26T01:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(5),
    id_project: NumberInt(1),
    titulo: "Documentar API de webhooks",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-10-30T21:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(8),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-27T16:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(8),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-10-28T01:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(10),
        contenido: "Reproduzco el error en ambiente de pruebas.",
        fecha: ISODate("2026-10-29T00:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-29T02:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-10-30T13:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Se actualizó la documentación de la API.",
        fecha: ISODate("2026-10-30T15:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-30T21:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(6),
    id_project: NumberInt(1),
    titulo: "Filtrar incidencias por tecnología",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-10-23T16:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-19T15:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-19T19:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(6),
        contenido: "Se actualizó la documentación de la API.",
        fecha: ISODate("2026-10-19T19:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(1),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-10-20T02:00:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(6),
        contenido: "Commit 71ea34d sincronizado desde pulso-backend: feat: agrega endpoint de sincronización",
        fecha: ISODate("2026-10-20T06:00:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 93035c5 sincronizado desde pulso-backend: feat: historial de estados de incidencia",
        fecha: ISODate("2026-10-21T22:00:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit fec3e87 sincronizado desde pulso-frontend: test: agrega pruebas de integración",
        fecha: ISODate("2026-10-23T16:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(7),
    id_project: NumberInt(1),
    titulo: "Configurar pipeline de CI en GitHub Actions",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-09-19T19:30:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(1),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-17T13:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-18T03:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-09-18T06:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(14),
        contenido: "Listo para revisión de código.",
        fecha: ISODate("2026-09-18T17:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(6),
        contenido: "Agrego pruebas unitarias para este caso.",
        fecha: ISODate("2026-09-18T17:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(1),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-09-18T17:30:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(6),
        contenido: "Commit 097bfe9 sincronizado desde pulso-frontend: feat: agrega endpoint de sincronización",
        fecha: ISODate("2026-09-19T19:30:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(8),
    id_project: NumberInt(1),
    titulo: "Cálculo incorrecto del tiempo de resolución",
    total_actividades: NumberInt(11),
    ultima_actividad: ISODate("2026-10-08T05:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-03T18:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(8),
        contenido: "Se identificó la causa raíz en el módulo de autenticación.",
        fecha: ISODate("2026-10-03T19:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(10),
        contenido: "Commit aceb286 sincronizado desde pulso-backend: test: agrega pruebas de integración",
        fecha: ISODate("2026-10-04T03:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(8),
        contenido: "Pendiente revisión del Tech Lead.",
        fecha: ISODate("2026-10-04T05:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-10-04T07:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(7),
        contenido: "Se identificó la causa raíz en el módulo de autenticación.",
        fecha: ISODate("2026-10-04T22:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-05T08:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 6788f90 sincronizado desde pulso-frontend: chore: actualiza dependencias",
        fecha: ISODate("2026-10-06T05:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(10),
        contenido: "Commit bad25e4 sincronizado desde pulso-frontend: feat: historial de estados de incidencia",
        fecha: ISODate("2026-10-08T04:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(8),
        contenido: "Commit 3152c71 sincronizado desde pulso-frontend: test: agrega pruebas de integración",
        fecha: ISODate("2026-10-08T05:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(9),
    id_project: NumberInt(1),
    titulo: "Comentar una incidencia",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-08-21T01:30:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(8),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-18T10:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(8),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-08-18T21:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(7),
        contenido: "Ya está desplegado en staging.",
        fecha: ISODate("2026-08-20T08:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(8),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-08-20T13:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(7),
        contenido: "Pendiente revisión del Tech Lead.",
        fecha: ISODate("2026-08-21T01:30:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(10),
    id_project: NumberInt(1),
    titulo: "Fuga de memoria en el servicio de sincronización",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-10-17T15:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-15T10:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-15T15:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit fb13e09 sincronizado desde pulso-backend: fix: corrige cálculo de tiempo de resolución",
        fecha: ISODate("2026-10-16T11:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-10-16T12:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(8),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-10-16T17:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Ya está desplegado en staging.",
        fecha: ISODate("2026-10-17T11:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-17T15:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(11),
    id_project: NumberInt(1),
    titulo: "Asignar desarrolladores a un proyecto",
    total_actividades: NumberInt(8),
    ultima_actividad: ISODate("2026-08-24T01:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(1),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-20T11:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-08-21T05:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(6),
        contenido: "Commit ae12615 sincronizado desde pulso-backend: fix: corrige cálculo de tiempo de resolución",
        fecha: ISODate("2026-08-21T11:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(7),
        contenido: "Reproduzco el error en ambiente de pruebas.",
        fecha: ISODate("2026-08-21T16:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 4c06554 sincronizado desde pulso-backend: fix: corrige validación de token",
        fecha: ISODate("2026-08-21T19:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(6),
        contenido: "Commit d4c29c7 sincronizado desde pulso-backend: feat: historial de estados de incidencia",
        fecha: ISODate("2026-08-21T20:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-08-22T08:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 1613fa2 sincronizado desde pulso-backend: chore: actualiza dependencias",
        fecha: ISODate("2026-08-24T01:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(12),
    id_project: NumberInt(1),
    titulo: "Exportar reporte mensual en PDF",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-08-21T05:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-18T17:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(8),
        contenido: "Reproduzco el error en ambiente de pruebas.",
        fecha: ISODate("2026-08-20T03:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(6),
        contenido: "Se requiere validar con el cliente antes de cerrar.",
        fecha: ISODate("2026-08-20T08:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 6770818 sincronizado desde pulso-backend: perf: optimiza consulta de reportes",
        fecha: ISODate("2026-08-20T17:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(10),
        contenido: "Reproduzco el error en ambiente de pruebas.",
        fecha: ISODate("2026-08-21T05:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(13),
    id_project: NumberInt(1),
    titulo: "Notificación duplicada al cambiar de estado",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-09-10T09:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-05T14:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-05T20:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-09-07T19:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-09-08T14:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(8),
        contenido: "Commit 2f9ac34 sincronizado desde pulso-frontend: feat: agrega endpoint de sincronización",
        fecha: ISODate("2026-09-10T09:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(14),
    id_project: NumberInt(1),
    titulo: "Registrar pagos con QR",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-08-26T08:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(8),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-21T17:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-08-22T04:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(6),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-08-22T22:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Ya está desplegado en staging.",
        fecha: ISODate("2026-08-23T01:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(6),
        contenido: "Listo para revisión de código.",
        fecha: ISODate("2026-08-23T01:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(1),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-08-23T02:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(8),
        contenido: "Commit fac1e05 sincronizado desde pulso-backend: docs: actualiza README",
        fecha: ISODate("2026-08-26T08:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(15),
    id_project: NumberInt(1),
    titulo: "Control de acceso por roles",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-10-10T22:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(8),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-06T15:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-07T02:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(6),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-10-07T14:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(14),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-10-07T18:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 226c212 sincronizado desde pulso-backend: feat: agrega filtro por tecnología",
        fecha: ISODate("2026-10-10T22:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(16),
    id_project: NumberInt(1),
    titulo: "Dockerizar servicio de métricas",
    total_actividades: NumberInt(2),
    ultima_actividad: ISODate("2026-08-05T23:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-04T10:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 79f020f sincronizado desde pulso-backend: chore: actualiza dependencias",
        fecha: ISODate("2026-08-05T23:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(17),
    id_project: NumberInt(2),
    titulo: "Fallo de conexión intermitente con la base de datos",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-10-24T14:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(5),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-21T11:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(13),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-22T12:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(13),
        contenido: "Commit 6d1631e sincronizado desde pagos-mobile: feat: agrega endpoint de sincronización",
        fecha: ISODate("2026-10-23T10:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(13),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-10-24T00:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(2),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-24T14:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(18),
    id_project: NumberInt(2),
    titulo: "Error 500 al iniciar sesión con token expirado",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-10-16T11:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(2),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-12T14:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(9),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-10-12T17:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(5),
        contenido: "Listo para revisión de código.",
        fecha: ISODate("2026-10-13T07:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(11),
        contenido: "Se identificó la causa raíz en el módulo de autenticación.",
        fecha: ISODate("2026-10-14T07:00:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(9),
        contenido: "Commit c129125 sincronizado desde pagos-mobile: refactor: separa servicio de métricas",
        fecha: ISODate("2026-10-16T11:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(19),
    id_project: NumberInt(2),
    titulo: "Error al fusionar PR con conflictos",
    total_actividades: NumberInt(8),
    ultima_actividad: ISODate("2026-10-16T08:30:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(12),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-11T10:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(5),
        contenido: "Reproduzco el error en ambiente de pruebas.",
        fecha: ISODate("2026-10-12T01:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(11),
        contenido: "Pendiente revisión del Tech Lead.",
        fecha: ISODate("2026-10-12T19:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(11),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-13T01:30:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(12),
        contenido: "Commit cb76b9a sincronizado desde pagos-mobile: chore: actualiza dependencias",
        fecha: ISODate("2026-10-13T03:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(11),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-10-13T08:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(11),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-10-15T15:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(2),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-16T08:30:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(20),
    id_project: NumberInt(2),
    titulo: "Registrar pagos con QR",
    total_actividades: NumberInt(3),
    ultima_actividad: ISODate("2026-08-30T07:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(11),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-28T14:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(9),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-08-29T16:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(5),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-08-30T07:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(21),
    id_project: NumberInt(2),
    titulo: "Cálculo incorrecto del tiempo de resolución",
    total_actividades: NumberInt(2),
    ultima_actividad: ISODate("2026-10-07T21:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(13),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-06T15:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(11),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-07T21:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(22),
    id_project: NumberInt(2),
    titulo: "Filtrar incidencias por tecnología",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-10-27T02:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(2),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-24T16:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(12),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-26T01:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(11),
        contenido: "Ya está desplegado en staging.",
        fecha: ISODate("2026-10-26T07:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(12),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-10-26T17:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(5),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-27T02:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(23),
    id_project: NumberInt(2),
    titulo: "Duplicado de commits al reprocesar webhook",
    total_actividades: NumberInt(3),
    ultima_actividad: ISODate("2026-08-18T11:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-17T10:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(9),
        contenido: "Commit 4e01730 sincronizado desde pagos-mobile: fix: corrige validación de token",
        fecha: ISODate("2026-08-17T23:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(11),
        contenido: "Ya está desplegado en staging.",
        fecha: ISODate("2026-08-18T11:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(24),
    id_project: NumberInt(2),
    titulo: "Ver historial de estados de una incidencia",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-08-16T13:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-13T14:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(11),
        contenido: "Pendiente revisión del Tech Lead.",
        fecha: ISODate("2026-08-14T09:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(13),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-08-14T17:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        contenido: "Commit 64edfd6 sincronizado desde pagos-mobile: feat: historial de estados de incidencia",
        fecha: ISODate("2026-08-15T12:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(11),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-08-16T13:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(25),
    id_project: NumberInt(2),
    titulo: "Exportar reporte mensual en PDF",
    total_actividades: NumberInt(4),
    ultima_actividad: ISODate("2026-09-10T02:30:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(13),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-07T13:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(13),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-07T19:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(5),
        contenido: "Reproduzco el error en ambiente de pruebas.",
        fecha: ISODate("2026-09-08T05:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(9),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-09-10T02:30:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(26),
    id_project: NumberInt(2),
    titulo: "Control de acceso por roles",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-10-27T04:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-24T16:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(12),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-25T09:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(5),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-10-26T02:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(12),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-10-26T03:00:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(12),
        contenido: "Commit 00092be sincronizado desde pagos-mobile: fix: corrige cálculo de tiempo de resolución",
        fecha: ISODate("2026-10-26T18:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(2),
        contenido: "Se actualizó la documentación de la API.",
        fecha: ISODate("2026-10-27T03:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(2),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-27T04:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(27),
    id_project: NumberInt(2),
    titulo: "Auditoría de acciones críticas",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-08-31T16:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-28T16:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(13),
        contenido: "Se actualizó la documentación de la API.",
        fecha: ISODate("2026-08-29T12:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(13),
        contenido: "Se actualizó la documentación de la API.",
        fecha: ISODate("2026-08-29T16:00:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(12),
        contenido: "Commit 6f956d3 sincronizado desde pagos-mobile: chore: actualiza dependencias",
        fecha: ISODate("2026-08-30T23:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(5),
        contenido: "Se actualizó la documentación de la API.",
        fecha: ISODate("2026-08-31T16:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(28),
    id_project: NumberInt(2),
    titulo: "Configurar pipeline de CI en GitHub Actions",
    total_actividades: NumberInt(3),
    ultima_actividad: ISODate("2026-08-14T17:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(13),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-12T14:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(11),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-08-12T21:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(9),
        contenido: "Ya está desplegado en staging.",
        fecha: ISODate("2026-08-14T17:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(29),
    id_project: NumberInt(2),
    titulo: "Vincular commits a incidencias automáticamente",
    total_actividades: NumberInt(6),
    ultima_actividad: ISODate("2026-10-15T20:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(13),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-13T12:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(12),
        contenido: "Agrego pruebas unitarias para este caso.",
        fecha: ISODate("2026-10-14T11:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(9),
        contenido: "Agrego pruebas unitarias para este caso.",
        fecha: ISODate("2026-10-14T13:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-10-15T02:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-10-15T12:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(2),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-15T20:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(30),
    id_project: NumberInt(3),
    titulo: "Ver historial de estados de una incidencia",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-07-15T04:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-07-13T09:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-07-13T18:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-07-14T13:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "Se actualizó la documentación de la API.",
        fecha: ISODate("2026-07-15T03:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-07-15T04:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(31),
    id_project: NumberInt(3),
    titulo: "Duplicado de commits al reprocesar webhook",
    total_actividades: NumberInt(4),
    ultima_actividad: ISODate("2026-09-09T10:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-07T10:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-07T15:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-09-09T00:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-09-09T10:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(32),
    id_project: NumberInt(3),
    titulo: "Timeout en consulta de métricas por sprint",
    total_actividades: NumberInt(8),
    ultima_actividad: ISODate("2026-07-24T08:30:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-07-23T13:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-07-23T18:30:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(10),
        contenido: "Commit f4b2166 sincronizado desde portal-clientes: refactor: separa servicio de métricas",
        fecha: ISODate("2026-07-24T00:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-07-24T02:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "Listo para revisión de código.",
        fecha: ISODate("2026-07-24T08:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(7),
        contenido: "Se requiere validar con el cliente antes de cerrar.",
        fecha: ISODate("2026-07-24T08:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-07-24T08:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-07-24T08:30:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(33),
    id_project: NumberInt(3),
    titulo: "Configurar caché con Redis",
    total_actividades: NumberInt(8),
    ultima_actividad: ISODate("2026-08-12T12:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-07T13:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(10),
        contenido: "Listo para revisión de código.",
        fecha: ISODate("2026-08-07T15:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Se requiere validar con el cliente antes de cerrar.",
        fecha: ISODate("2026-08-07T17:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(15),
        contenido: "Commit d55a3b6 sincronizado desde portal-clientes: fix: corrige cálculo de tiempo de resolución",
        fecha: ISODate("2026-08-08T13:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-08-08T16:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-08-09T11:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-08-10T02:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        contenido: "Commit 40b147d sincronizado desde portal-clientes: chore: actualiza dependencias",
        fecha: ISODate("2026-08-12T12:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(34),
    id_project: NumberInt(3),
    titulo: "Actualizar dependencias del frontend",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-07-30T09:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-07-27T13:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-07-27T20:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-07-29T13:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(10),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-07-29T14:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-07-30T09:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(35),
    id_project: NumberInt(3),
    titulo: "Registrar pagos con QR",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-08-30T08:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-26T14:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-08-27T00:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Se actualizó la documentación de la API.",
        fecha: ISODate("2026-08-27T17:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(7),
        contenido: "Se requiere validar con el cliente antes de cerrar.",
        fecha: ISODate("2026-08-28T23:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-08-29T04:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-08-29T11:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-08-30T08:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(36),
    id_project: NumberInt(3),
    titulo: "Visualizar métricas DORA del equipo",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-09-22T09:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-17T17:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-18T23:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "Pendiente revisión del Tech Lead.",
        fecha: ISODate("2026-09-19T03:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-09-19T19:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(15),
        contenido: "Se identificó la causa raíz en el módulo de autenticación.",
        fecha: ISODate("2026-09-20T04:15:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-09-20T23:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(15),
        contenido: "Commit 2ef5290 sincronizado desde portal-clientes: fix: corrige validación de token",
        fecha: ISODate("2026-09-22T09:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(37),
    id_project: NumberInt(3),
    titulo: "Error 500 al iniciar sesión con token expirado",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-09-18T05:30:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-16T10:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-17T12:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-09-17T18:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "Se identificó la causa raíz en el módulo de autenticación.",
        fecha: ISODate("2026-09-18T04:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Agrego pruebas unitarias para este caso.",
        fecha: ISODate("2026-09-18T05:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(4),
        contenido: "Se requiere validar con el cliente antes de cerrar.",
        fecha: ISODate("2026-09-18T05:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-09-18T05:30:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(38),
    id_project: NumberInt(3),
    titulo: "Dockerizar servicio de métricas",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-07-13T11:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-07-11T13:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-07-12T07:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-07-12T11:00:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(15),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-07-13T10:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(4),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-07-13T11:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(39),
    id_project: NumberInt(3),
    titulo: "Validación de correo acepta dominios inválidos",
    total_actividades: NumberInt(6),
    ultima_actividad: ISODate("2026-07-12T06:30:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-07-08T14:30:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(15),
        contenido: "Commit 881f472 sincronizado desde portal-clientes: refactor: separa servicio de métricas",
        fecha: ISODate("2026-07-08T20:30:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(10),
        contenido: "Commit 06e73ff sincronizado desde portal-clientes: fix: corrige cálculo de tiempo de resolución",
        fecha: ISODate("2026-07-09T04:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-07-09T06:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(15),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-07-11T01:30:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-07-12T06:30:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(40),
    id_project: NumberInt(3),
    titulo: "Cálculo incorrecto del tiempo de resolución",
    total_actividades: NumberInt(7),
    ultima_actividad: ISODate("2026-08-12T18:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(10),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-09T14:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(15),
        contenido: "Se requiere validar con el cliente antes de cerrar.",
        fecha: ISODate("2026-08-09T16:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-08-11T01:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "Agrego pruebas unitarias para este caso.",
        fecha: ISODate("2026-08-11T01:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(7),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-08-11T12:45:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-08-11T23:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(7),
        contenido: "Commit 9830e4d sincronizado desde portal-clientes: docs: actualiza README",
        fecha: ISODate("2026-08-12T18:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(41),
    id_project: NumberInt(4),
    titulo: "Fuga de memoria en el servicio de sincronización",
    total_actividades: NumberInt(2),
    ultima_actividad: ISODate("2026-10-05T17:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-05T16:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "El cambio impacta también en el reporte mensual.",
        fecha: ISODate("2026-10-05T17:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(42),
    id_project: NumberInt(4),
    titulo: "Duplicado de commits al reprocesar webhook",
    total_actividades: NumberInt(2),
    ultima_actividad: ISODate("2026-08-19T16:30:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-18T15:30:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-08-19T16:30:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(43),
    id_project: NumberInt(4),
    titulo: "Control de acceso por roles",
    total_actividades: NumberInt(5),
    ultima_actividad: ISODate("2026-10-08T13:15:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-05T14:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "Agrego pruebas unitarias para este caso.",
        fecha: ISODate("2026-10-06T00:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(3),
        contenido: "Se identificó la causa raíz en el módulo de autenticación.",
        fecha: ISODate("2026-10-06T10:15:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(5),
        contenido: "Se identificó la causa raíz en el módulo de autenticación.",
        fecha: ISODate("2026-10-07T14:15:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(9),
        contenido: "Commit 62aabee sincronizado desde erp-integration: feat: agrega endpoint de sincronización",
        fecha: ISODate("2026-10-08T13:15:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(44),
    id_project: NumberInt(4),
    titulo: "Configurar pipeline de CI en GitHub Actions",
    total_actividades: NumberInt(3),
    ultima_actividad: ISODate("2026-10-02T22:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(3),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-10-02T10:45:00-05:00")
      },
      {
        tipo: "comentario",
        id_developer: NumberInt(5),
        contenido: "Bloqueado por dependencia con otro equipo.",
        fecha: ISODate("2026-10-02T20:45:00-05:00")
      },
      {
        tipo: "sincronizacion",
        id_developer: NumberInt(9),
        contenido: "Commit 1fcf7ab sincronizado desde erp-integration: refactor: separa servicio de métricas",
        fecha: ISODate("2026-10-02T22:45:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(45),
    id_project: NumberInt(4),
    titulo: "Dockerizar servicio de métricas",
    total_actividades: NumberInt(4),
    ultima_actividad: ISODate("2026-10-01T03:00:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(5),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-09-29T14:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_anterior: "Por hacer",
        estado_nuevo: "En progreso",
        fecha: ISODate("2026-09-30T02:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_anterior: "En progreso",
        estado_nuevo: "En revisión",
        fecha: ISODate("2026-09-30T19:00:00-05:00")
      },
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(5),
        estado_anterior: "En revisión",
        estado_nuevo: "Finalizado",
        fecha: ISODate("2026-10-01T03:00:00-05:00")
      }
    ]
  },
  {
    id_issue: NumberInt(46),
    id_project: NumberInt(4),
    titulo: "Configurar caché con Redis",
    total_actividades: NumberInt(1),
    ultima_actividad: ISODate("2026-08-22T16:45:00-05:00"),
    actividad_reciente: [
      {
        tipo: "cambio_estado",
        id_developer: NumberInt(9),
        estado_nuevo: "Por hacer",
        fecha: ISODate("2026-08-22T16:45:00-05:00")
      }
    ]
  }
]);

/* ---------------------------------------------------------------------
   5. Verificación
   --------------------------------------------------------------------- */
print("webhook_events: " + db.webhook_events.countDocuments());
print("issue_activity_logs: " + db.issue_activity_logs.countDocuments());

// Prueba de la validación: este documento debe ser rechazado
// (plataforma no permitida e id_repository como texto)
try {
  db.webhook_events.insertOne({
    id_repository: "1",
    plataforma: "bitbucket",
    tipo_evento: "push",
    fecha_recepcion: new Date(),
    payload: {}
  });
} catch (e) {
  print("Documento rechazado por la validación de esquema: " + e.message);
}
