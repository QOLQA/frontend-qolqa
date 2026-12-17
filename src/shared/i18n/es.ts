import type { TranslationShape } from "./en";

export const es = {
  landing: {
    hero: {
      badge: "Análisis de Esquemas en Tiempo Real",
      title: "Diseña, Evalúa y Optimiza Esquemas NoSQL",
      subtitle:
        "Herramienta visual de diseño guiada por métricas para bases de datos NoSQL orientadas a documentos.",
      ctaPrimary: "Log In",
      ctaSecondary: "Explorar Métricas",
    },
    features: {
      tag: "Capacidades del Sistema",
      title: "Arquitectura Diseñada para Rendimiento y Precisión",
      canvas: {
        title: "Editor Visual en Grafo",
        desc: "Modela relaciones entre documentos, tablas anidadas y colecciones mediante un lienzo interactivo basado en React Flow.",
      },
      queries: {
        title: "Motor de Consultas en Lenguaje Natural",
        desc: "Escribe requerimientos en texto libre; nuestro algoritmo de coincidencia por prefijo de 3 caracteres vincula automáticamente tus tablas.",
      },
      versioning: {
        title: "Matriz de Comparación de Versiones",
        desc: "Ramifica estados del lienzo y compara el impacto de tus cambios en tiempo real mediante gráficos de barras y tablas de decisión.",
      },
    },
    metrics: {
      tag: "Métricas de Evaluación",
      title: "4 Pilares de Calidad de Esquema",
      accessPattern: {
        name: "Patrón de Acceso",
        subtitle: "Complejidad de Navegación",
        description:
          "Evalúa la profundidad de anidamiento y la conectividad del nodo más atado (40% profundidad, 60% relaciones).",
        formula: "accessPattern = (maxDepth × 0.4) + (maxRelations × 0.6)",
      },
      recoveryCost: {
        name: "Costo de Recuperación",
        subtitle: "Esfuerzo de Extracción",
        description:
          "Estima el costo de extraer información combinando campos simples, estructuras complejas y la complejidad de acceso.",
        formula:
          "recoveryCost = (totalAttributes × 0.51) + (totalNestedTables × 0.49) + accessPattern",
      },
      redundancy: {
        name: "Redundancia",
        subtitle: "Duplicación de Entidades",
        description:
          "Detecta colisiones exactas de nombres de tablas a lo largo del esquema para prevenir duplicaciones no deseadas.",
        formula: "redundancy = ∑(count - 1)",
      },
      completitud: {
        name: "Completitud",
        subtitle: "Cobertura de Consultas",
        description:
          "Utiliza Búsqueda en Anchura (BFS) en un grafo de adyacencia para verificar si el esquema resuelve todas tus consultas.",
        formula: "completude = (handledQueries / totalQueries) × 100",
      },
    },
    team: {
      tag: "Equipo de Desarrollo",
      title: "Creado por Ingenieros",
      subtitle:
        "El equipo detrás del motor de análisis y evaluación en tiempo real de Qolqa.",
    },
    donation: {
      tag: "Iniciativa Académica",
      title: "Apoya el Proyecto Qolqa",
      description:
        "Qolqa es una herramienta académica y de ingeniería de acceso libre. Si te ha sido útil para optimizar tus esquemas, considera apoyar su desarrollo continuo.",
      cta: "Donar con PayPal",
    },
  },
  // Common buttons
  common: {
    accept: "Aceptar",
    cancel: "Cancelar",
    save: "Guardar",
    delete: "Eliminar",
    edit: "Editar",
    create: "Crear",
    confirm: "Confirmar",
    close: "Cerrar",
    loading: "Cargando...",
    update: "Actualizar",
    next: "Siguiente",
    logOut: "Cerrar sesión",
    tryAgain: "Intentar de nuevo",
  },

  // Database Diagram
  databaseDiagram: {
    changingVersion: "Cambiando versión...",
    newCollection: "Nueva Colección",
    relationshipExists: "Ya existe una relación entre estas tablas",
  },

  // Modals
  modals: {
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda los cambios de la versión actual antes de continuar o sigue editando.",
      keepEditing: "Seguir editando",
      saveAndContinue: "Guardar y continuar",
      saving: "Guardando...",
    },
    createCollection: {
      title: "Crear colección",
      nameLabel: "Nombre",
      creating: "Creando colección...",
      nameTooShort: "El nombre debe tener al menos 4 caracteres.",
    },
    error: {
      accept: "Aceptar",
    },
    addProject: {
      title: "Nuevo proyecto",
      nameLabel: "Nombre del proyecto:",
      creating: "Creando proyecto...",
      nameTooShort: "El nombre debe tener al menos 4 caracteres.",
    },
    createFromTemplate: {
      title: "Empezar con una plantilla",
      nameLabel: "Nombre del proyecto",
      namePlaceholder: "Elige una plantilla o escribe un nombre",
      subtitle: "Cada plantilla trae dos diseños de base de datos y sus consultas, listos para comparar.",
      recommended: "Recomendada",
      compares: "Compara",
      versus: "vs",
      showDetail: "Ver esquema y consultas",
      hideDetail: "Ocultar esquema y consultas",
      templatesLabel: "Elige una plantilla",
      loading: "Cargando plantillas...",
      empty: "Todavía no hay plantillas disponibles.",
      errorTitle: "No pudimos cargar las plantillas.",
      errorBody: "Revisa tu conexión e inténtalo de nuevo.",
      retry: "Intentar de nuevo",
      detailLoading: "Cargando detalle de la plantilla...",
      detailErrorTitle: "No pudimos cargar el detalle de la plantilla.",
      detailRetry: "Recargar detalle",
      opensOnCreate: "Se abre al crear",
      queriesLabel: "Consultas de ejemplo",
      fields: "campos",
      schemaAlt: "Esquema de {name}",
      creating: "Creando proyecto...",
      createError: "No pudimos crear el proyecto. Inténtalo de nuevo.",
      meta: {
        oneVersion: "1 versión",
        manyVersions: "{count} versiones",
        oneTable: "1 tabla",
        manyTables: "{count} tablas",
        oneQuery: "1 consulta",
        manyQueries: "{count} consultas",
        separator: " · ",
      },
    },
    editProject: {
      title: "Editar proyecto",
      nameLabel: "Nombre del proyecto:",
      creating: "Actualizando proyecto...",
      updating: "Actualizando proyecto...",
    },
    deleteProject: {
      title: "Eliminar proyecto",
      description: "¿Estás seguro de que quieres eliminar este proyecto?",
      confirmMessage: "¿Estás seguro de que deseas eliminar",
      irreversibleAction: "Esta acción es irreversible.",
      defaultProjectName: "este proyecto",
      deleting: "Eliminando proyecto...",
    },
    deleteVersion: {
      title: "Eliminar versión",
      confirmMessage: "¿Estás seguro de que deseas eliminar",
      irreversibleAction: "Esta acción es irreversible.",
      defaultVersionName: "esta versión",
      deleting: "Eliminando versión...",
      cannotDeleteLast: "No se puede eliminar la única versión.",
    },
    deleteEdge: {
      title: "Eliminar Relación",
      confirmMessage: "¿Estás seguro de que deseas eliminar esta relación?",
      irreversibleAction:
        "Esta acción no se puede deshacer y eliminará la columna de clave foránea.",
      deleteButtonAriaLabel: "Eliminar relación",
    },
    newQuery: {
      title: "Nueva consulta",
      queryLabel: "Consulta:",
      queryPlaceholder: "Escribe tu consulta aquí...",
      error: "La consulta no puede estar vacía.",
    },
    document: {
      createTitle: "Crear documento",
      nameLabel: "Nombre",
      nameRequired: "El nombre es obligatorio.",
    },
    attributes: {
      addTitle: "Agregar atributo",
      editTitle: "Editar atributo",
      namePlaceholder: "Nombre del atributo",
    },
  },

  // Login
  login: {
    title: "¡Bienvenido de nuevo!",
    description:
      "Inicia sesión para continuar trabajando en tus proyectos de base de datos.",
    emailLabel: "Correo electrónico",
    passwordLabel: "Contraseña",
    loginButton: "Iniciar sesión",
    registerPrompt: "¿No tienes una cuenta?",
    registerLink: "Regístrate aquí",
  },

  // Projects
  projects: {
    title: "Tus proyectos",
    newProjectButton: "Nuevo proyecto",
    createWithTemplateButton: "Crear con plantilla",
    lastModified: "Última modificación:",
  },

  // Other
  other: {
    involvedCollections: "Colecciones involucradas:",
    querySatisfied: "Cumplida por el esquema actual",
    queryNotSatisfied: "Aún no cumplida",
    newProject: "Nuevo proyecto",
    yourProjects: "Tus proyectos",
    lastEdited: "Última edición:",
    noImage: "Sin imagen",
    emptyProject: "Proyecto vacío",
    moreTables: "tablas más",
    newAttribute: "Nuevo atributo",
    addAttributes: "Agregar atributos",
    addDocuments: "Agregar documentos",
  },

  // Header
  header: {
    duplicateVersion: "Duplicar esta versión",
    saveChanges: "Guardar cambios",
    switchProject: "Cambiar de proyecto",
    noOtherProjects: "No tienes otros proyectos",
    addNewVersion: "Agregar nueva versión",
    editVersionName: "Editar nombre de la versión",
  },

  // Toasts
  toasts: {
    canvasSaved: "Canvas guardado correctamente.",
    errorSavingCanvas: "Error al guardar el canvas.",
    versionDuplicated: "Versión duplicada correctamente.",
    errorDuplicatingVersion: "Error al duplicar la versión.",
    versionDeleted: "Versión eliminada correctamente.",
    errorDeletingVersion: "Error al eliminar la versión.",
    versionCreated: "Nueva versión creada correctamente.",
    errorCreatingVersion: "Error al crear la versión.",
    versionRenamed: "Nombre de la versión actualizado correctamente.",
    errorRenamingVersion: "Error al actualizar el nombre de la versión.",
    versionNameEmpty: "El nombre de la versión no puede estar vacío.",
    versionNameTooLong:
      "El nombre de la versión es demasiado largo (máx. 500 caracteres).",
    canvasPersistenceFailed:
      "No pudimos guardar tus cambios en este navegador. Guardá la versión para no perderlos.",
  },

  tour: {
    chapters: {
      collection: "Primera colección",
      attributes: "Atributos",
      nested: "Colección anidada",
      another: "Otra colección",
      query: "Consultas",
      metrics: "Métricas",
      version: "Versiones",
      experiment: "Experimenta en la copia",
      compare: "Comparación",
      schema: "Tu esquema",
      versions: "Dos versiones",
      queries: "Las consultas",
      tryIt: "Pruébalo",
    },
    ui: {
      stepOf: "Paso {current} de {total}",
      start: "¡Empecemos!",
      notNow: "Ahora no",
      next: "Siguiente",
      back: "Atrás",
      skipStep: "Omitir este paso",
      minimize: "Minimizar tutorial",
      close: "Cerrar tutorial",
      resume: "Tutorial en pausa · Continuar",
      continueInProject: "Continuar el tutorial · paso {current} de {total}",
      continueExample: "Continuar el ejemplo · paso {current} de {total}",
      doIt: "Tu turno: hazlo en el elemento resaltado y continuaré automáticamente.",
      lost: "No encuentro ese elemento ahora. Verifica que el panel esté abierto o vuelve un paso atrás.",
      chapterDone: "¡Bien! \"{name}\" completado",
      restart: "Repetir tutorial",
      finish: "Seguir diseñando",
      launcher: "Tutorial guiado",
      continueTutorial: "Continuar tutorial",
      bannerTitle: "¿Nuevo en QOLQA?",
      bannerBody: "Crea un proyecto de práctica y aprende todo el flujo en unos 5 minutos: colecciones, consultas, métricas y versiones.",
      bannerCta: "Empezar tutorial",
      bannerDismiss: "Descartar",
      practiceProjectName: "Mi primer diseño (tutorial)",
      exampleKeepExploring: "Seguir explorando este ejemplo",
      exampleOwnProject: "Crear mi propio proyecto",
      exampleLearnFromScratch: "Tutorial completo: aprende a modelar desde cero (~5 min)",
    },
    firstVisit: {
      title: "Te damos la bienvenida a QOLQA",
      subtitle: "Diseña esquemas de MongoDB y descubre cuál responde mejor a tus consultas.",
      exampleBadge: "Recomendado para empezar",
      exampleTitle: "Explora un ejemplo: {name}",
      exampleBody: "Un proyecto ya armado con dos diseños de base de datos y sus consultas.",
      learnSchema: "Mira cómo se ve un esquema real en el lienzo",
      learnCompare: "Compara dos formas de guardar los mismos datos",
      learnWhy: "Descubre cuál responde mejor y por qué",
      exampleTime: "Recorrido guiado · unos 2 minutos",
      exampleCta: "Explorar el ejemplo",
      exampleCreating: "Preparando el ejemplo...",
      tutorialBadge: "Aprende paso a paso",
      tutorialTitle: "Aprende a modelar desde cero",
      tutorialBody: "Construye tú mismo el esquema de una pequeña tienda en línea: colecciones, atributos, consultas, métricas y versiones. El tutorial te guía en cada paso.",
      tutorialTime: "Tutorial completo · unos 5 minutos",
      tutorialCta: "Empezar el tutorial",
      tutorialCreating: "Preparando el tutorial...",
      moreTemplates: "Ver otras plantillas",
      createError: "No pudimos crear el proyecto. Inténtalo de nuevo.",
    },
    verdict: {
      metrics: {
        accessPattern: {
          name: "Patrón de acceso",
          meaning: "menos significa menos niveles de documentos anidados y menos relaciones juntas en una colección: el esquema es más simple de recorrer.",
        },
        recoveryCost: {
          name: "Costo de recuperación",
          meaning: "menos significa menos atributos, documentos anidados y listas que leer.",
        },
        redundancy: {
          name: "Redundancia",
          meaning: "menos significa menos nombres de colección repetidos en el esquema.",
        },
        completude: {
          name: "Consultas cubiertas",
          meaning: "más es mejor: el esquema puede responder más de tus consultas.",
        },
        total: {
          name: "Costo total",
        },
      },
      winner: "Ganador: {name}",
      reasonQueries: "Gana porque responde más de tus consultas: {winner} frente a {other}. Un esquema que no puede responder una consulta no sirve, por barato que sea.",
      reasonCost: "Ambas responden {queries} de tus consultas, así que desempata el costo: su total (acceso + recuperación + redundancia) es menor, {winner} frente a {other}.",
      metric: "Métrica",
      legend: "Verde: mejor que la otra versión. Rojo: el precio que se paga por esta estructura.",
      needVersions: "Crea al menos dos versiones para ver un ganador.",
    },
    steps: {
      welcome: {
        title: "¡Bienvenido a QOLQA!",
        body: "En unos minutos diseñarás el esquema de una pequeña tienda online: usuarios con su dirección embebida y sus pedidos.\n\nAprenderás a modelar colecciones, describir cómo tu app lee los datos con consultas, medir el diseño y comparar versiones.",
      },
      collectionOpen: {
        title: "Crea tu primera colección",
        body: "Una colección agrupa documentos del mismo tipo, como una tabla en SQL. Haz clic en \"New Collection\".",
      },
      collectionFill: {
        title: "Ponle un nombre",
        body: "Escribe el nombre de la colección y presiona \"Create\".",
        hint: "Prueba con \"usuarios\". El nombre necesita al menos 4 caracteres.",
      },
      collectionCreated: {
        title: "¡Tu primera colección!",
        body: "QOLQA agregó automáticamente una clave primaria (usuarios_id). El color del encabezado indica a qué submodelo pertenece.\n\nTip: puedes arrastrar la tarjeta por el lienzo.",
      },
      attributesMenu: {
        title: "Abre el menú de la colección",
        body: "Cada colección tiene un menú ⋯ con sus acciones. Ábrelo.",
      },
      attributesOption: {
        title: "Agrega atributos",
        body: "Elige \"Add attributes\".",
      },
      attributesFill: {
        title: "Describe tus datos",
        body: "Cada atributo tiene nombre y tipo (string, integer, double, boolean, date, array). Usa \"New attribute\" para agregar más filas y presiona \"Create\".",
        hint: "Prueba con nombre (string), email (string) y fecha_registro (date).",
      },
      nestedMenu: {
        title: "Ahora, un documento embebido",
        body: "En bases documentales puedes guardar datos relacionados dentro del documento padre en lugar de otra colección. Así evitas joins cuando siempre los lees juntos. Abre otra vez el menú ⋯.",
      },
      nestedOption: {
        title: "Agrega un documento",
        body: "Elige \"Add documents\" para crear una colección anidada.",
      },
      nestedFill: {
        title: "Nombra la colección anidada",
        body: "Escribe un nombre y presiona \"Create\". Aparecerá dentro de la colección padre.",
        hint: "Prueba con \"direccion\": la dirección de un usuario casi siempre se lee junto al usuario.",
      },
      nestedCardinality: {
        title: "Cardinalidad",
        body: "Este selector indica cuántos documentos embebidos tiene cada padre: uno (1...1) o muchos (1...n). Afecta a las métricas, así que elige el que refleje la realidad.",
      },
      secondOpen: {
        title: "Una colección más",
        body: "Los pedidos crecen sin límite, por eso es mejor tenerlos en su propia colección. Haz clic otra vez en \"New Collection\".",
      },
      secondFill: {
        title: "Ponle nombre",
        body: "Escribe el nombre y presiona \"Create\".",
        hint: "Prueba con \"pedidos\".",
      },
      connect: {
        title: "Conéctalas (opcional)",
        body: "Arrastra desde el punto del lado derecho de una colección hacia la otra para crear una referencia (clave foránea). Las colecciones conectadas comparten submodelo y color.",
      },
      queriesOpen: {
        title: "¿Cómo leerá tu app los datos?",
        body: "Un buen diseño NoSQL parte de sus consultas. Abre el panel \"Queries\".",
      },
      queryAdd: {
        title: "Agrega una consulta",
        body: "Haz clic en \"Add Query\".",
      },
      queryText: {
        title: "Escríbela en lenguaje natural",
        body: "Describe lo que tu app necesita leer y presiona \"Next\".",
        hint: "Prueba con \"Obtener los pedidos de un usuario\". Las palabras que coinciden con tus colecciones se detectan automáticamente.",
      },
      queryDocs: {
        title: "Elige las colecciones involucradas",
        body: "Selecciona las colecciones que toca esta consulta (las palabras detectadas aparecen como botones) y presiona \"Create\".",
      },
      metricsOpen: {
        title: "Mide tu diseño",
        body: "Abre el panel \"Metrics\" para ver qué tan bueno es este esquema.",
      },
      metricsQueries: {
        title: "Consultas cubiertas",
        body: "Este gráfico muestra cuántas de tus consultas puede responder el esquema. Apunta al 100%.",
      },
      metricsScores: {
        title: "Métricas del diseño",
        body: "Patrón de acceso: qué tan anidado y conectado está el esquema.\nCosto de recuperación: cuánto hay que leer (atributos, documentos anidados, listas).\nRedundancia: cuántos nombres de colección se repiten.\n\nMenor suele ser mejor, pero hay un equilibrio: embeber baja el costo y sube la redundancia.",
      },
      versionDuplicate: {
        title: "Crea una versión",
        body: "Una versión es una foto de tu diseño para probar una alternativa sin perder esta. Haz clic en \"Duplicar versión\" (primero guarda).",
      },
      versionRenameOpen: {
        title: "Ahora estás en la copia",
        body: "La versión original está a salvo. Ponle a esta copia un nombre que diga qué vas a probar en ella: abre el selector de versiones.",
      },
      versionRenameEdit: {
        title: "Renombra la copia",
        body: "El check marca la versión que estás editando. Haz clic en el lápiz que está a su lado para renombrarla (si haces clic en el nombre, cambias de versión y se cierra esta lista).",
      },
      versionRenameFill: {
        title: "Ponle nombre",
        body: "Escribe el nuevo nombre y presiona Enter.",
        hint: "Prueba con \"project version 2\": en la comparación distinguirás ambas versiones de un vistazo.",
      },
      embedMenu: {
        title: "Experimento: embebe los pedidos",
        body: "En lugar de tener los pedidos en su propia colección, los guardaremos dentro de cada usuario. Abre el menú ⋯ de la primera colección.",
      },
      embedOption: {
        title: "Agrega un documento",
        body: "Elige \"Add documents\".",
      },
      embedFill: {
        title: "Embebe los pedidos",
        body: "Ponle nombre a la colección anidada y presiona \"Create\".",
        hint: "Usa el mismo nombre que tu segunda colección, por ejemplo \"pedidos\".",
      },
      embedDeleteMenu: {
        title: "Elimina la colección separada",
        body: "Los pedidos ahora viven dentro de usuarios, así que la colección separada sobra. Abre su menú ⋯.",
      },
      embedDeleteOption: {
        title: "Elimínala",
        body: "Elige \"Delete\".",
      },
      embedSave: {
        title: "Guarda esta versión",
        body: "La comparación usa las versiones guardadas. Haz clic en el botón de guardar para registrar los cambios de esta copia.",
      },
      compareMetricsOpen: {
        title: "Vuelve a las métricas",
        body: "Haz clic otra vez en el icono \"Metrics\": el botón para comparar tus versiones está en ese panel.",
      },
      compareOpen: {
        title: "Compara tus versiones",
        body: "Haz clic en \"Compare schemas\" para ver todas las versiones lado a lado.",
      },
      comparisonCharts: {
        title: "Métricas por versión",
        body: "Compara tu original (pedidos referenciados) con la copia (pedidos embebidos). Embeber suele bajar el patrón de acceso y el costo de recuperación, pero sube la redundancia.\n\nA la izquierda, las métricas intrínsecas; a la derecha, qué tan bien atiende cada versión a tus consultas.",
      },
      comparisonTable: {
        title: "Tabla comparativa",
        body: "Cada fila es una versión (despliégala para ver sus submodelos). Marca una fila para filtrar los gráficos y comparar solo las que te interesan.",
      },
      exampleSchema: {
        title: "Este es el esquema del ejemplo",
        body: "Cada caja es una colección de MongoDB y cada línea indica qué documento apunta a cuál. No tuviste que construir nada: la plantilla lo trajo listo.",
      },
      exampleVersions: {
        title: "Los mismos datos, guardados de dos formas",
        body: "El proyecto tiene dos versiones. La primera guarda cada cosa en su propia colección y las une con referencias. La segunda embebe los datos relacionados dentro del documento que los usa.",
      },
      exampleQueriesOpen: {
        title: "Abre las consultas",
        body: "Cada icono de la izquierda abre un panel. Haz clic en el icono \"Queries\" para ver qué necesita preguntar esta app a sus datos.",
      },
      exampleQueries: {
        title: "Lo que la app necesita preguntar",
        body: "Estas consultas describen cómo la app lee sus datos. QOLQA mide cada versión frente a ellas: un esquema solo es bueno o malo para un conjunto de consultas.",
      },
      exampleMetricsOpen: {
        title: "Abre las métricas",
        body: "Ahora haz clic en el icono \"Metrics\": puntúa la versión abierta frente a esas consultas.",
      },
      exampleMetrics: {
        title: "¿Qué tan bien responde esta versión?",
        body: "El anillo muestra cuántas de las consultas puede responder esta versión. Los recuadros miden la forma del esquema: qué tan anidado y conectado está, cuánto hay que leer y cuántos nombres se repiten. Menos es mejor. Usa el \u24d8 junto a cada métrica para ver cómo funciona.",
      },
      exampleSwitch: {
        title: "Tu turno: cambia de versión",
        body: "Abre el selector de versiones y elige la otra versión. Fíjate en los puntajes.",
      },
      exampleSwitchResult: {
        title: "Mismas consultas, otros puntajes",
        body: "Cambiar cómo se guardan los datos cambió los puntajes, aun con las mismas consultas. Casi nunca un diseño gana en todas las métricas: QOLQA te muestra el equilibrio para que elijas.",
      },
      exampleCompareOpen: {
        title: "Compáralas lado a lado",
        body: "Abre la comparación para ver todas las versiones juntas.",
      },
      exampleComparison: {
        title: "¿Cuál conviene más?",
        body: "Cada gráfico pone las versiones una al lado de la otra, métrica por métrica. Los costos más bajos son mejores; más consultas resueltas, también.",
      },
      exampleFinish: {
        title: "Ya sabes cómo funciona QOLQA",
        body: "Viste un esquema, sus consultas y cómo puntúan dos diseños frente a ellas. Así se lee el resultado:",
      },
      finish: {
        title: "¡Lo lograste! 🎉",
        body: "Modelaste colecciones, documentos embebidos y consultas, creaste una versión con otra estructura y comparaste ambas. Así se lee el resultado:",
      },
    },
  },

  // Comparison
  metricsGuide: {
    openInfo: "¿Qué significa {metric}?",
    higherIsBetter: "Más es mejor",
    lowerIsBetter: "Menos es mejor",
    completude: {
      name: "Completitud",
      intro: "Qué parte de tus consultas puede responder el esquema. Una consulta cuenta cuando todas las colecciones que usa existen y están conectadas entre sí. Dos colecciones están conectadas si:",
      parts: {
        line: { term: "las une una línea de relación,", text: "o" },
        nested: { term: "una está anidada como documento", text: "dentro de la otra." },
      },
      outro: "Si falta una colección o quedan sueltas, la consulta no cuenta.",
    },
    accessPattern: {
      name: "Patrón de acceso",
      intro: "Cuántos \u201csaltos\u201d hay que dar para llegar a los datos. Junta dos cosas:",
      parts: {
        nesting: { term: "Anidamiento:", text: "cada documento metido dentro de otro es un nivel más. Se suman los niveles extra de todas las colecciones." },
        relations: { term: "Relaciones:", text: "se busca la colección con más líneas de relación y se cuentan sus líneas." },
      },
      outro: "Las relaciones pesan un poco más que los niveles. Un esquema plano y con pocas líneas por colección tiene un patrón de acceso bajo.",
    },
    recoveryCost: {
      name: "Costo de recuperación",
      intro: "Cuánta información hay que leer en el esquema. Es como contar piezas, y se suman tres cosas:",
      parts: {
        attributes: { term: "Cada atributo", text: "(id, status, total\u2026), también los que están dentro de documentos anidados." },
        structures: { term: "Cada documento anidado o lista", text: "(atributo de tipo arreglo)." },
        accessPattern: { term: "El patrón de acceso", text: "del esquema." },
      },
      outro: "Atributos y estructuras pesan casi lo mismo. Más campos y más cosas metidas dentro de otras hacen más costoso leer.",
    },
    redundancy: {
      name: "Redundancia",
      intro: "Cuántas veces se repite el nombre de una colección o documento anidado en el esquema. Solo compara nombres: customer y customers cuentan como distintos.",
    },
    total: {
      name: "Total",
      intro: "La suma del patrón de acceso, el costo de recuperación y la redundancia. Sirve para comparar versiones de un vistazo. La completitud no entra: revísala aparte, porque un esquema que no responde tus consultas no sirve aunque su total sea bajo.",
    },
    illustration: {
      queryUses: "Consulta que usa orders y payments",
      line: "línea",
      nested: "anidada",
      apart: "sueltas",
      apartNote: "sin línea ni anidamiento: no se responde",
      nesting: "Anidamiento",
      relations: "Relaciones",
      extraLevels: "2 niveles extra",
      firstLevel: "(orders ya es el nivel 1)",
      relationCount: "3 relaciones",
      mostLinked: "(de la que más tiene)",
      nestedTag: "(anidado)",
      attributeCount: "5 atributos",
      nestedCount: "1 anidado",
      plusAccess: "patrón",
      pattern: "de acceso",
      resultLine1: "= costo de",
      resultLine2: "recuperación",
      repeatedName: "mismo nombre 2 veces \u2192 la redundancia sube 1",
      access: "acceso",
      recovery: "recuperación",
      redundancyShort: "redund.",
      total: "= total",
    },
  },
  comparison: {
    completudeUnavailable:
      "La completitud de queries no está disponible en este momento.",
  },

  errors: {
    somethingWentWrong: "Algo salió mal. Por favor, inténtalo de nuevo.",
  },

  apiErrors: {
    sessionExpired: "Sesión expirada o credenciales inválidas",
    noPermission: "No tienes permiso para realizar esta acción",
    notFound: "Recurso no encontrado",
    alreadyExists: "El recurso ya existe",
    invalidData: "Datos de entrada inválidos",
    tooManyRequests: "Demasiadas solicitudes. Inténtalo de nuevo más tarde",
    serverError: "Error interno del servidor",
    unknownError: "Ocurrió un error desconocido",
  },
} as const satisfies TranslationShape;
