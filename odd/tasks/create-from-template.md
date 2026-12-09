# Create project from template

Add a "Crear con plantilla" button on the projects screen that opens a template
picker modal (design `design/template-picker/01-grid-cards.html`, states from
`04-states.html`). Creating sends the template slug to `POST /solutions` and then
follows the normal open-project flow. Backend is external; contract below.

## Specs

- S1: "agregar en la pantalla donde se selecciona al proyecto para que el usuario tenga un boton extra que sea para crear con plantilla, esta opcion le abrira algo asi como un modal siguiendo los estilos de los demas modales que me parece que tiene un componente separado para eso"
- S2: "dentro de ese modal abra plantillas que permita al usuario hacer una prueba rapida, cada uno de esas plantillas que por ahora estoy pensando que podria se para un ecomerce simple, otro para un pagina de una agencia de turismo y un par mas" — the list comes from the backend, the front does not hardcode templates.
- S3: "en cuanto a la forma se me imagina un titulo y debajo una lista de iconos que represente base de datos y debajo su titulo de que es la plantilla y asi con cada plantilla, por ultimo una forma de seleccionar, debajo de todo un boton para que le de al usuario la opcion de cancelar o de crear"
- S4: "una vez que el usuario presione el boton de crear que siga el proceso normal cuando abre un poryecto la diferencia es que el usuario mandara una peticion para crear el proyecto con una plantilla" — after success navigate to `/projects/<_id>/modeling`, same as the normal create.
- S5: "agregar una opcion opcional para que el front a travez de esa opcion mandde el id de la plantilla que quiere usar, si en caso no mande esa opcion entonces que se cree de forma normal" — agreed later to send the slug: request `POST /solutions` body `{ "name": "Mi tienda", "template": "ecommerce" }`; without `template` the body stays exactly `{ "name": ... }` as today.
- S6: "abria una nueva api para en listar la lista de plantillas dispoinibles" — agreed contract `GET /templates` → `200` `[{ "slug": "ecommerce", "name": "E-commerce simple", "description": "Productos, clientes, pedidos y pagos", "versions_count": 2, "queries_count": 6 }]`.
- S7: "quiero que implementes en otra rama con el diseno 1 con sus pantallas de carga y de error que esta en la 4" — grid of icon cards (01) plus loading skeleton, creating state and error with retry (04). Project name input prefilled with the selected template name, editable; Crear disabled until a template is selected.
- S8: "quiero que agregues al gitignore eso de disign para que no se commitee" — `design/` ignored by git.

## Tasks

| ID | Spec | Task | Route | Commit |
| --- | --- | --- | --- | --- |
| T1 | S8 | Ignore `design/` in `.gitignore` | gentle-ai-worker | 11028eb |
| T2 | S6 | `entities/template`: types + list templates API (`GET /templates`) with tests | gentle-ai-worker | 3278cca |
| T3 | S4, S5 | `createSolution` accepts optional template slug, sends `template` only when present, tests | gentle-ai-worker | 6531dbc |
| T4 | S1-S4, S7 | Template picker modal (design 01 + 04 states), header button in `ProjectsPage`, i18n en/es, tests | gentle-ai-worker | c14e456, 080306a, 4fb8a9a |

| T5 | S7 | Fix the 6 review advisories of lineage review-9eb66dfe432f7d04 (L8) | gentle-ai-worker | 4b964f0 |

## Log

- L1: "mira ahora tengo la idea de poder agregar en la pantalla donde se selecciona al proyecto para que el usuario tenga un boton extra que sea para crear con plantilla, esta opcion le abrira algo asi como un modal siguiendo los estilos de los demas modales que me parece que tiene un componente separado para eso, dentro de ese modal abra plantillas que permita al usuario hacer una prueba rapida, cada uno de esas plantillas que por ahora estoy pensando que podria se para un ecomerce simple, otro para un pagina de una agencia de turismo y un par mas; cada uno de estas plantillas tendra por defecto 2 versiones de base de datos ademas que tendra las queries ya definidas, esto por dos motivos uno para que el usuario pueda probar rapidamente la aplicacion y pueda ver el funcionamiento de las metricas y otra es para que el usuario en caso no tenga idea ps ya le demos un grafico inicial con sus dos versiones para que pueda hacer sus propios disenos pero no desde cero. en cuanto a la forma se me imagina un titulo y debajo una lista de iconos que represente base de datos y debajo su titulo de que es la plantilla y asi con cada plantilla, por ultimo una forma de seleccionar, debajo de todo un boton para que le de al usuario la opcion de cancelar o de crear, una vez que el usuario presione el boton de crear que siga el proceso normal cuando abre un poryecto la diferencia es que el usuario mandara una peticion para crear el proyecto con una plantilla, para este ultimo estoy pensando en crear una nueva colleccion para que se guarde las plantillas y agregar una opcion opcional para que el front a travez de esa opcion mandde el id de la plantilla que quiere usar, si en caso no mande esa opcion entonces que se cree de forma normal, adema claro que abria una nueva api para en listar la lista de plantillas dispoinibles con id y su nombre noma, para el diseno del modal y del bton usa \gentle disign, y tambien dame un reporte de como seria la salida esperada de los nuevos api y los cambios necesario para las api para que funcione esta funcion, si tienes alguna mejor forma de mejorar esta parte me lo haces saber"
- L2: Design produced at `design/template-picker/` (01-grid-cards, 02-list-preview, 03-radio-rows, 04-states); user chose 01 with the 04 states. Others are alternatives.
- L3: Decision: identify templates by immutable `slug` instead of `_id` ("me parece mejor esa idea"); `GET /templates` omits `_id`; `POST /solutions` takes `template` (slug).
- L4: "me parece mejor esa idea con eso genra nuevamente el reporte para el backend, ademas quiero que agregues al gitignore eso de disign para que no se commitee, por parte del front quiero que implementes en otra rama con el diseno 1 con sus pantallas de carga y de error que esta en la 4"
- L5: Branch `feat/create-from-template` created from `main` (4903b66).
- L6: T1-T3 done (11028eb, 3278cca, 6531dbc); spot check `vitest run src/entities/template src/pages/projects` 45/45 with `--localstorage-file` workaround. Pre-existing env issues: Node 26 global localStorage breaks vitest.setup.ts without the flag; `tsc --noEmit` fails on stale `.next/types` and missing `@monaco-editor/react` install. Slice boundary 1 = T1-T3 (~477 lines); T4 is slice 2.
- L7: T4 done: shared Modal `submitDisabled`/`isBusy` (c14e456), picker modal + header button + i18n (080306a), design-fidelity notes/aria from verifier advisories (4fb8a9a). Independent verifier: S1-S8 met, full suite 775/775 (with localstorage workaround). Slice 2 = c5f2aaf..4fb8a9a.
- L8: Native review lineage review-9eb66dfe432f7d04 over c5f2aaf..4fb8a9a (lenses risk, reliability, readability): approved and acknowledged. 6 non-blocking advisories left as follow-up (2 WARNING: unhandled rejection in getTemplates effect and in create submit; 4 SUGGESTION: submit flags readability, templates gate, tests assert literal strings, create-failure recovery untested).
- L9: "arregla las 6 observaciones" — T5 opened for the L8 advisories.
- L10: T5 done (4b964f0): rejection handling for load and submit, SubmitOutcome object, hasTemplates gate, dictionary-derived test copy + en/es parity test, failure-recovery tests. 97/97 tests.
- L11: Design iteration (request: show more info, e.g. table names): new directions design/template-picker/05-grid-detail, 06-master-detail, 07-rich-cards; 01-04 kept. Any of them requires extending the template contract (tables/versions/queries detail).
