import type { TranslationShape } from "./en";

export const es = {
  landing: {
    nav: {
      problem: "Por qué Qolqa",
      howItWorks: "Cómo funciona",
      metrics: "Métricas",
      templates: "Plantillas",
      login: "Iniciar sesión",
      home: "Qolqa, inicio",
      language: "Idioma",
    },
    hero: {
      badgeTag: "Nuevo",
      badge: "Empieza desde plantillas reales",
      titleStart: "Deja de",
      titleStrike: "adivinar",
      titleAccent: "Mide",
      titleEnd: "tu esquema.",
      lead: "Modela tu base de datos NoSQL orientada a documentos en un canvas visual, describe las consultas que necesitas y compara versiones con métricas objetivas hasta encontrar el mejor diseño.",
      ctaPrimary: "Probar con un ejemplo",
      ctaSecondary: "Ver cómo funciona",
      metaNoInstall: "Sin instalar nada",
      metaTutorial: "Tutorial guiado",
      metaMetrics: "4 métricas en vivo",
      windowTab: "Qolqa · Modelado",
    },
    problem: {
      eyebrow: "El problema",
      manifestoStart: "Tu esquema funciona. Pero,",
      manifestoQuestion: "¿es el mejor que podrías tener?",
      manifestoEnd: "¿Y cómo lo sabrías?",
      pain1Title: "No existe una única respuesta",
      pain1Text: "En una base de datos de documentos el mismo dato admite muchos diseños: anidar, referenciar o combinar ambos. No hay una forma normal que diga cuál es correcto.",
      pain2Title: "Todos se ven bien en el papel",
      pain2Text: "Elegimos por intuición o costumbre. Sin una medida, comparar dos alternativas es una discusión de opiniones.",
      pain3Title: "El costo aparece tarde",
      pain3Text: "Consultas que el esquema no puede responder, datos duplicados que se desincronizan, migraciones con la app ya en producción.",
      designsTitle: "La misma tienda, dos diseños. ¿Cuál elegirías?",
      designsText: "Clientes, pedidos, productos y pagos, con las mismas 6 consultas. Son las dos versiones de la plantilla E-commerce de Qolqa.",
      best: "Mejor opción",
      normalized: "Normalizada",
      denormalized: "Desnormalizada",
      totalLabel: "Total · menos es mejor",
      completudeLabel: "Completude · más es mejor",
      bridgeStart: "Todo anidado parecía más directo, pero solo responde 2 de las 6 consultas. Qolqa convierte la intuición en",
      bridgeAccent: "evidencia",
    },
    how: {
      eyebrow: "Cómo funciona",
      title: "De la idea al mejor esquema, en cuatro pasos.",
      lead: "Todo en la misma app: del canvas a la comparación, sin salir de Qolqa.",
      modelTitle: "Modela",
      modelText: "Crea colecciones, anida documentos y conecta referencias en el canvas.",
      modelMeta: "colecciones|anidados 1…N|referencias",
      modelTab: "Canvas",
      askTitle: "Pregunta",
      askText: "Escribe en lenguaje natural las consultas que tu aplicación necesita. Qolqa te dice cuáles cubre tu esquema.",
      askMeta: "6 consultas|2 cubiertas",
      askTab: "Consultas",
      measureTitle: "Mide",
      measureText: "Las cuatro métricas se calculan al instante con cada cambio del esquema.",
      measureMeta: "completude|access pattern|recovery cost|redundancy",
      measureTab: "Métricas",
      compareTitle: "Compara",
      compareText: "Guarda otra versión y compáralas lado a lado en Estadísticas. Quédate con la mejor.",
      compareMeta: "v1.0 vs v2.0|▼ 13% total",
      compareTab: "Estadísticas",
    },
    metrics: {
      eyebrow: "Las métricas",
      title: "Cuatro números que hablan por tu esquema.",
      lead: "Cada métrica responde una pregunta concreta. Juntas te dicen si un cambio mejora o empeora tu diseño.",
      higherBetter: "Más es mejor",
      lowerBetter: "Menos es mejor",
      completudeText: "Qué porcentaje de tus consultas puede responder el esquema: las colecciones existen y están conectadas, por anidamiento o por referencia.",
      completudeOf: "de",
      completudeAnswered: "existen · relacionadas",
      completudeMissing: "falta reviews",
      query1: "Pedidos de un cliente",
      query2: "Productos de un pedido",
      query3: "Reseñas de un producto",
      accessPatternText: "Cómo está estructurado el esquema: cuántos niveles de anidamiento y cuántas relaciones por referencia hay que recorrer para llegar a los datos, cada uno con su peso.",
      accessPatternFormula: "2 niveles × 0.4 + 1 relación × 0.6 = 1.4",
      accessPatternRelation: "+1 relación",
      recoveryCostText: "Cuánto cuesta recuperar los datos: cada atributo simple, cada atributo complejo (documento anidado o array) y el patrón de acceso.",
      recoveryAttributes: "3 simples × 0.51",
      recoveryStructures: "1 complejo × 0.49",
      recoveryAccess: "+ patrón de acceso",
      redundancyCount: "orders ×2 → +1",
      redundancyText: "Cuántas colecciones se repiten en el esquema: la misma colección guardada en más de un lugar, por ejemplo como colección propia y además anidada dentro de otra.",
      totalTitle: "Total",
      totalText: "Un solo número para comparar versiones de un vistazo.",
    },
    compare: {
      eyebrow: "Versiones",
      title: "Prueba otra idea. Quédate con la mejor.",
      lead: "Guarda cada alternativa como una versión y compáralas lado a lado en la pantalla de estadísticas.",
      tab: "Estadísticas",
      fact1Text: "Total de la v1.0 frente a la v2.0 (17.88 vs 20.66)",
      fact2Text: "Consultas cubiertas por la v1.0, frente al 33.33% de la v2.0",
      fact3Value: "2 versiones",
      fact3Text: "La misma plantilla, dos decisiones de diseño, una comparación objetiva",
    },
    templates: {
      eyebrow: "Plantillas",
      title: "Empieza desde un caso real.",
      recommended: "RECOMENDADA",
      versions: "versiones",
      queries: "consultas",
      ctaTitle: "¿Prefieres aprender desde cero?",
      ctaText: "El tutorial completo te guía paso a paso, de la primera colección a la primera comparación.",
      ctaButton: "Empezar el tutorial",
    },
    academic: {
      eyebrow: "Respaldo académico",
      title: "Métricas con fundamento, no opiniones.",
      lead: "Qolqa nace como tesis en la Universidad Nacional de San Antonio Abad del Cusco. Sus métricas implementan el artículo publicado en el SBBD 2024:",
      published: "Publicado en",
      pages: "págs.",
      readArticle: "Ver el artículo",
      downloadPdf: "Descargar PDF",
      item1Title: "Consultas y esquema a la vez",
      item1Text: "Completude evalúa si el esquema responde las consultas; patrón de acceso, costo de recuperación y redundancia evalúan el esquema.",
      item2Title: "Pesos que reflejan la complejidad real",
      item2Text: "Relaciones referenciadas y anidadas, y atributos simples y complejos, tienen coeficientes de ponderación propios.",
      item3Title: "Más de un esquema por problema",
      item3Text: "Compara varias soluciones válidas: el puntaje más bajo, con la completude verificada, señala la más adecuada.",
    },
    final: {
      title: "¿Cuál es tu mejor esquema?",
      text: "Descúbrelo en minutos con un ejemplo guiado.",
      cta: "Probar con un ejemplo",
    },
    footer: {
      description: "Diseño y evaluación de esquemas NoSQL orientados a documentos, guiado por métricas.",
      product: "Producto",
      account: "Cuenta",
      supportStart: "Qolqa es gratuito. Si te ayuda, puedes",
      supportLink: "apoyar el proyecto",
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
      continueInProject: "Continuar el tutorial en tu proyecto",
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
    },
    verdict: {
      metrics: {
        accessPattern: {
          name: "Patrón de acceso",
          meaning: "menos significa que cada consulta visita menos colecciones: lecturas más simples y rápidas.",
        },
        recoveryCost: {
          name: "Costo de recuperación",
          meaning: "menos significa menos trabajo para armar los datos que pide una consulta.",
        },
        redundancy: {
          name: "Redundancia",
          meaning: "menos significa menos datos duplicados: actualizar es más barato y todo se mantiene consistente.",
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
        body: "Patrón de acceso: cuántas colecciones debe visitar una consulta.\nCosto de recuperación: qué tan caro es leer los datos.\nRedundancia: cuántos datos están duplicados.\n\nMenor suele ser mejor, pero hay un equilibrio: embeber baja el costo y sube la redundancia.",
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
      finish: {
        title: "¡Lo lograste! 🎉",
        body: "Modelaste colecciones, documentos embebidos y consultas, creaste una versión con otra estructura y comparaste ambas. Así se lee el resultado:",
      },
    },
  },

  // Comparison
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
