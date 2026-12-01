# Pulso — NexoDev | Trabajo Final 1ASI0400

Pulso es una plataforma que centraliza la información generada durante el desarrollo de software: proyectos, equipos, incidencias, repositorios, commits, pull requests, tecnologías y métricas. El proyecto combina un modelo relacional en SQL Server con un modelo de documentos en MongoDB.

## Datos del curso

- **Curso:** 1ASI0400 Base de Datos
- **NRC:** 8850
- **Periodo:** 2026-02
- **Docente:** Walter Juan Requejo Chaname
- **Startup:** NexoDev
- **Producto:** Pulso

## Equipo

| Apellidos y nombres | Código de alumno | Carrera |
| --- | --- | --- |
| Espinoza Rios Marilyn Areli | U202322909 | Ingeniería de Sistemas de Información |
| Lagos Guillen Jhean Carlos | U202326315 | Ingeniería de Sistemas de Información |
| Mina Huanachin Esneider Johan | U202421046 | Ingeniería de Sistemas de Información |
| More Vasquez Brenda Yanina | U20231f442 | Ingeniería de Sistemas de Información |
| Rodriguez Espinoza Daniel Kevin | U20221B150 | Ingeniería de Software |
| Sarmiento Mendoza Alessandro Franco | U202215537 | Ingeniería de Software |

## Estructura del repositorio

```text
pulso-nexodev-tf1/
├── README.md
├── LEEME.txt
├── .gitignore
├── docs/
│   └── informe/
│       └── upc-pre-202602-1ASI0400-8850-NexoDev-report-tf1.docx
├── sql/
│   ├── 01_pulso_create.sql
│   ├── 02_pulso_insert.sql
│   └── 03_pulso_consultas.sql
├── mongo/
│   ├── 04_mongo_create_insert.js
│   └── 05_mongo_consultas.js
├── erd/
│   ├── 01_pulso_create.erd
│   └── logico.png
├── presentacion/
│   └── upc-pre-202602-1ASI0400-8850-NexoDev-keynote-tf1.pptx
├── performance/
│   └── upc-pre-202602-1ASI0400-8850-NexoDev-performance-tf1.docx
└── videos/
    └── README.md
```

## Orden de ejecución

### SQL Server

Ejecutar en SSMS, en este orden:

1. `sql/01_pulso_create.sql`: crea la base Pulso, las 21 tablas, restricciones y consultas de verificación.
2. `sql/02_pulso_insert.sql`: carga los 590 registros de prueba.
3. `sql/03_pulso_consultas.sql`: crea las consultas, procedimientos, función, vistas, triggers e índices.

> `01_pulso_create.sql` elimina y vuelve a crear la base `Pulso`. No lo ejecutes si necesitas conservar datos que no estén en los scripts.

### MongoDB

Ejecutar en `mongosh` o en la pestaña `mongosh` de MongoDB Compass:

1. `mongo/04_mongo_create_insert.js`: crea las colecciones con validación de esquema, índices y 174 documentos.
2. `mongo/05_mongo_consultas.js`: ejecuta las consultas M01 a M12.

## Requisitos

- SQL Server 2019 o superior y SQL Server Management Studio (SSMS).
- MongoDB 5.0 o superior, `mongosh` y MongoDB Compass.
- ERD Editor de Visual Studio Code para el archivo `erd/01_pulso_create.erd`.
- Hackolade para el diagrama de documentos.

## Documentación

- **Informe final:** `docs/informe/upc-pre-202602-1ASI0400-8850-NexoDev-report-tf1.docx`.
- **PDF del informe:** se agrega en `docs/informe/` antes de la entrega final.
- **Presentación:** `presentacion/upc-pre-202602-1ASI0400-8850-NexoDev-keynote-tf1.pptx`. El `.pdf` se exporta antes de la entrega.
- **Reporte de participación:** `performance/upc-pre-202602-1ASI0400-8850-NexoDev-performance-tf1.docx`. El `.pdf` se exporta antes de la entrega.
- **Videos:** los enlaces se registran en `videos/README.md`.
- **Diagramas:** el archivo de ERD Editor y la imagen lógica están en `erd/`. El archivo de Hackolade se agrega en `erd/` antes de la entrega final.

## Estado de los entregables

| Entregable | Estado |
| --- | --- |
| Informe en `.docx` | Incluido |
| Informe en `.pdf` | Pendiente de exportación |
| Presentación `.pptx` | Incluida |
| Presentación `.pdf` | Pendiente de exportación |
| Reporte de participación `.docx` | Incluido |
| Reporte de participación `.pdf` | Pendiente de exportación |
| Video de exposición | Pendiente de URL privada |
| Video About-the-Team | Pendiente de URL privada |
| Scripts SQL y MongoDB | Incluidos |
| ERD Editor | Incluido |
| Hackolade | Pendiente |
| ZIP de entrega | Pendiente |

## Notas

- El informe incluye el detalle de entrevistas, requisitos, modelo relacional, modelo de documentos, scripts, consultas, conclusiones y anexos.
- Los datos de prueba son 590 registros en SQL Server y 174 documentos en MongoDB.
- El período del proyecto es 2026-02.
