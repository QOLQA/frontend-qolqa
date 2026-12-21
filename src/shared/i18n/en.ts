export const en = {
  landing: {
    nav: {
      problem: "Why Qolqa",
      howItWorks: "How it works",
      metrics: "Metrics",
      templates: "Templates",
      login: "Log in",
      home: "Qolqa, home",
      language: "Language",
    },
    hero: {
      badgeTag: "New",
      badge: "Start from real templates",
      titleStart: "Stop",
      titleStrike: "guessing",
      titleAccent: "Measure",
      titleEnd: "your schema.",
      lead: "Model your document-oriented NoSQL database on a visual canvas, describe the queries you need and compare versions with objective metrics until you find the best design.",
      ctaPrimary: "Try an example",
      ctaSecondary: "See how it works",
      metaNoInstall: "Nothing to install",
      metaTutorial: "Guided tutorial",
      metaMetrics: "4 live metrics",
      windowTab: "Qolqa · Modeling",
    },
    problem: {
      eyebrow: "The problem",
      manifestoStart: "Your schema works. But",
      manifestoQuestion: "is it the best one you could have?",
      manifestoEnd: "And how would you know?",
      pain1Title: "There is no single answer",
      pain1Text: "In a document database the same data allows many designs: embedding, referencing or both. No normal form tells you which one is right.",
      pain2Title: "They all look fine on paper",
      pain2Text: "We choose by intuition or habit. Without a measure, comparing two alternatives is a debate of opinions.",
      pain3Title: "The cost shows up late",
      pain3Text: "Queries the schema cannot answer, duplicated data drifting apart, migrations with the app already in production.",
      designsTitle: "Same store, two designs. Which one would you pick?",
      designsText: "Customers, orders, products and payments, with the same 6 queries. They are the two versions of Qolqa's E-commerce template.",
      best: "Best option",
      normalized: "Normalized",
      denormalized: "Denormalized",
      totalLabel: "Total · lower is better",
      completudeLabel: "Completude · higher is better",
      bridgeStart: "Embedding everything looked simpler, but it answers only 2 of the 6 queries. Qolqa turns intuition into",
      bridgeAccent: "evidence",
    },
    how: {
      eyebrow: "How it works",
      title: "From an idea to the best schema, in four steps.",
      lead: "All in the same app: from the canvas to the comparison, without leaving Qolqa.",
      modelTitle: "Model",
      modelText: "Create collections, embed documents and connect references on the canvas.",
      modelMeta: "collections|embedded 1…N|references",
      modelTab: "Canvas",
      askTitle: "Ask",
      askText: "Write the queries your application needs in plain language. Qolqa tells you which ones your schema covers.",
      askMeta: "6 queries|2 covered",
      askTab: "Queries",
      measureTitle: "Measure",
      measureText: "The four metrics are computed instantly with every change to the schema.",
      measureMeta: "completude|access pattern|recovery cost|redundancy",
      measureTab: "Metrics",
      compareTitle: "Compare",
      compareText: "Save another version and compare them side by side in Statistics. Keep the best one.",
      compareMeta: "v1.0 vs v2.0|▼ 13% total",
      compareTab: "Statistics",
    },
    metrics: {
      eyebrow: "The metrics",
      title: "Four numbers that speak for your schema.",
      lead: "Each metric answers a concrete question. Together they tell you whether a change improves or worsens your design.",
      higherBetter: "Higher is better",
      lowerBetter: "Lower is better",
      completudeText: "Which share of your queries the schema can answer: the collections exist and are connected, by embedding or by reference.",
      completudeOf: "of",
      completudeAnswered: "exist · related",
      completudeMissing: "no reviews",
      query1: "Orders of a customer",
      query2: "Products of an order",
      query3: "Reviews of a product",
      accessPatternText: "How the schema is structured: how many nesting levels and how many referenced relationships you go through to reach the data, each with its own weight.",
      accessPatternFormula: "2 levels × 0.4 + 1 relationship × 0.6 = 1.4",
      accessPatternRelation: "+1 relationship",
      recoveryCostText: "How much it costs to retrieve the data: every simple attribute, every complex attribute (embedded document or array) and the access pattern.",
      recoveryAttributes: "3 simple × 0.51",
      recoveryStructures: "1 complex × 0.49",
      recoveryAccess: "+ access pattern",
      redundancyCount: "orders ×2 → +1",
      redundancyText: "How many collections repeat across the schema: the same collection stored in more than one place, for example on its own and also embedded inside another.",
      totalTitle: "Total",
      totalText: "A single number to compare versions at a glance.",
    },
    compare: {
      eyebrow: "Versions",
      title: "Try another idea. Keep the best one.",
      lead: "Save each alternative as a version and compare them side by side on the statistics screen.",
      tab: "Statistics",
      fact1Text: "Total of v1.0 against v2.0 (17.88 vs 20.66)",
      fact2Text: "Queries covered by v1.0, against 33.33% for v2.0",
      fact3Value: "2 versions",
      fact3Text: "The same template, two design decisions, one objective comparison",
    },
    templates: {
      eyebrow: "Templates",
      title: "Start from a real case.",
      recommended: "RECOMMENDED",
      versions: "versions",
      queries: "queries",
      ctaTitle: "Rather learn from scratch?",
      ctaText: "The full tutorial guides you step by step, from the first collection to the first comparison.",
      ctaButton: "Start the tutorial",
    },
    academic: {
      eyebrow: "Academic backing",
      title: "Metrics with foundations, not opinions.",
      lead: "Qolqa started as a thesis at the Universidad Nacional de San Antonio Abad del Cusco. Its metrics implement the article published at SBBD 2024:",
      published: "Published in",
      pages: "pp.",
      readArticle: "Read the article",
      downloadPdf: "Download PDF",
      item1Title: "Queries and schema at once",
      item1Text: "Completude checks whether the schema answers the queries; access pattern, recovery cost and redundancy evaluate the schema.",
      item2Title: "Weights that reflect real complexity",
      item2Text: "Referenced and embedded relationships, and simple and complex attributes, have their own weighting coefficients.",
      item3Title: "More than one schema per problem",
      item3Text: "Compare several valid solutions: the lowest score, with completude verified, points to the most suitable one.",
    },
    final: {
      title: "Which is your best schema?",
      text: "Find out in minutes with a guided example.",
      cta: "Try an example",
    },
    footer: {
      description: "Metrics-driven design and evaluation of document-oriented NoSQL schemas.",
      product: "Product",
      account: "Account",
      supportStart: "Qolqa is free. If it helps you, you can",
      supportLink: "support the project",
    },
  },
  // Common buttons
  common: {
    accept: "Accept",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    create: "Create",
    confirm: "Confirm",
    close: "Close",
    loading: "Loading...",
    update: "Update",
    next: "Next",
    logOut: "Log out",
    tryAgain: "Try again",
  },

  // Database Diagram
  databaseDiagram: {
    changingVersion: "Changing version...",
    newCollection: "New Collection",
    relationshipExists: "A relationship already exists between these tables",
  },

  // Modals
  modals: {
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save your changes to the current version before continuing, or keep editing.",
      keepEditing: "Keep editing",
      saveAndContinue: "Save and continue",
      saving: "Saving...",
    },
    createCollection: {
      title: "Create collection",
      nameLabel: "Name",
      creating: "Creating collection...",
      nameTooShort: "Name must be at least 4 characters long.",
    },
    error: {
      accept: "Accept",
    },
    addProject: {
      title: "New project",
      nameLabel: "Project Name:",
      creating: "Creating project...",
      nameTooShort: "Name must be at least 4 characters long.",
    },
    editProject: {
      title: "Edit project",
      nameLabel: "Project Name:",
      creating: "Updating project...",
      updating: "Updating project...",
    },
    deleteProject: {
      title: "Delete project",
      description: "Are you sure you want to delete this project?",
      confirmMessage: "Are you sure you want to delete",
      irreversibleAction: "This action is irreversible.",
      defaultProjectName: "this project",
      deleting: "Deleting project...",
    },
    deleteVersion: {
      title: "Delete version",
      confirmMessage: "Are you sure you want to delete",
      irreversibleAction: "This action is irreversible.",
      defaultVersionName: "this version",
      deleting: "Deleting version...",
      cannotDeleteLast: "Cannot delete the only version.",
    },
    deleteEdge: {
      title: "Delete Relationship",
      confirmMessage: "Are you sure you want to delete this relationship?",
      irreversibleAction:
        "This action cannot be undone and will remove the foreign key column.",
      deleteButtonAriaLabel: "Delete relationship",
    },
    newQuery: {
      title: "New query",
      queryLabel: "Query:",
      queryPlaceholder: "Write your query here...",
      error: "The query cannot be empty.",
    },
    document: {
      createTitle: "Create document",
      nameLabel: "Name",
      nameRequired: "Name is required.",
    },
    attributes: {
      addTitle: "Add attribute",
      editTitle: "Edit attribute",
      namePlaceholder: "Attribute name",
    },
  },

  // Login
  login: {
    title: "Welcome back!",
    description: "Log in to continue working on your database projects.",
    emailLabel: "Email",
    passwordLabel: "Password",
    loginButton: "Log in",
    registerPrompt: "Don't have an account?",
    registerLink: "Register here",
  },

  // Projects
  projects: {
    title: "Your projects",
    newProjectButton: "New project",
    lastModified: "Last modified:",
  },

  // Other
  other: {
    involvedCollections: "Involved collections:",
    querySatisfied: "Satisfied by current schema",
    queryNotSatisfied: "Not satisfied yet",
    newProject: "New project",
    yourProjects: "Your projects",
    lastEdited: "Last edited:",
    noImage: "No image",
    emptyProject: "Empty project",
    moreTables: "more tables",
    newAttribute: "New attribute",
    addAttributes: "Add attributes",
    addDocuments: "Add documents",
  },

  // Header
  header: {
    duplicateVersion: "Duplicate this version",
    saveChanges: "Save changes",
    switchProject: "Switch project",
    noOtherProjects: "You have no other projects",
    addNewVersion: "Add new version",
    editVersionName: "Edit version name",
  },

  // Toasts
  toasts: {
    canvasSaved: "Canvas saved successfully.",
    errorSavingCanvas: "Error saving canvas.",
    versionDuplicated: "Version duplicated successfully.",
    errorDuplicatingVersion: "Error duplicating version.",
    versionDeleted: "Version deleted successfully.",
    errorDeletingVersion: "Error deleting version.",
    versionCreated: "New version created successfully.",
    errorCreatingVersion: "Error creating version.",
    versionRenamed: "Version name updated successfully.",
    errorRenamingVersion: "Error updating version name.",
    versionNameEmpty: "Version name cannot be empty.",
    versionNameTooLong: "Version name is too long (max 500 characters).",
    canvasPersistenceFailed:
      "Your changes could not be saved in this browser. Save the version to keep them.",
  },

  tour: {
    chapters: {
      collection: "First collection",
      attributes: "Attributes",
      nested: "Nested collection",
      another: "Another collection",
      query: "Queries",
      metrics: "Metrics",
      version: "Versions",
      experiment: "Experiment in the copy",
      compare: "Comparison",
    },
    ui: {
      stepOf: "Step {current} of {total}",
      start: "Let's go",
      notNow: "Not now",
      next: "Next",
      back: "Back",
      skipStep: "Skip this step",
      minimize: "Minimize tutorial",
      close: "Close tutorial",
      resume: "Tutorial paused · Continue",
      continueInProject: "Continue the tutorial in your project",
      doIt: "Your turn: do it on the highlighted element and I'll continue automatically.",
      lost: "I can't find that element right now. Make sure the panel is open or go back one step.",
      chapterDone: "Nice! \"{name}\" completed",
      restart: "Repeat tutorial",
      finish: "Keep designing",
      launcher: "Guided tutorial",
      continueTutorial: "Continue tutorial",
      bannerTitle: "New to QOLQA?",
      bannerBody: "Create a practice project and learn the whole flow in about 5 minutes: collections, queries, metrics and versions.",
      bannerCta: "Start tutorial",
      bannerDismiss: "Dismiss",
      practiceProjectName: "My first design (tutorial)",
    },
    verdict: {
      metrics: {
        accessPattern: {
          name: "Access pattern",
          meaning: "less means each query visits fewer collections, so reads are simpler and faster.",
        },
        recoveryCost: {
          name: "Recovery cost",
          meaning: "less means less work to assemble the data a query needs.",
        },
        redundancy: {
          name: "Redundancy",
          meaning: "less means less duplicated data, so updates are cheaper and stay consistent.",
        },
        completude: {
          name: "Queries covered",
          meaning: "more is better: the schema can answer more of your queries.",
        },
        total: {
          name: "Total cost",
        },
      },
      winner: "Winner: {name}",
      reasonQueries: "It wins because it answers more of your queries: {winner} vs {other}. A schema that can't answer a query is not useful, however cheap it is.",
      reasonCost: "Both answer {queries} of your queries, so the tie is broken by cost: its total (access + recovery + redundancy) is lower, {winner} vs {other}.",
      metric: "Metric",
      legend: "Green: better than the other version. Red: the price paid for this structure.",
      needVersions: "Create at least two versions to see a winner.",
    },
    steps: {
      welcome: {
        title: "Welcome to QOLQA!",
        body: "In a few minutes you'll design a small online store schema: users with an embedded address and their orders.\n\nYou'll learn to model collections, describe how your app reads data with queries, measure the design and compare versions.",
      },
      collectionOpen: {
        title: "Create your first collection",
        body: "A collection groups documents of the same kind, like a table in SQL. Click \"New Collection\".",
      },
      collectionFill: {
        title: "Give it a name",
        body: "Type the name of the collection and press \"Create\".",
        hint: "Try \"users\". Names need at least 4 characters.",
      },
      collectionCreated: {
        title: "Your first collection!",
        body: "QOLQA added a primary key (users_id) automatically. The header color shows which submodel it belongs to.\n\nTip: you can drag the card around the canvas.",
      },
      attributesMenu: {
        title: "Open the collection menu",
        body: "Every collection has a ⋯ menu with its actions. Open it.",
      },
      attributesOption: {
        title: "Add attributes",
        body: "Choose \"Add attributes\".",
      },
      attributesFill: {
        title: "Describe your data",
        body: "Each attribute has a name and a type (string, integer, double, boolean, date, array). Use \"New attribute\" to add more rows and press \"Create\".",
        hint: "Try name (string), email (string) and created_at (date).",
      },
      nestedMenu: {
        title: "Now, an embedded document",
        body: "In document databases you can store related data inside the parent document instead of another collection. This avoids joins when you always read them together. Open the ⋯ menu again.",
      },
      nestedOption: {
        title: "Add a document",
        body: "Choose \"Add documents\" to create a nested collection.",
      },
      nestedFill: {
        title: "Name the nested collection",
        body: "Type a name and press \"Create\". It will appear inside the parent collection.",
        hint: "Try \"address\": a user's address is almost always read together with the user.",
      },
      nestedCardinality: {
        title: "Cardinality",
        body: "This selector says how many embedded documents each parent has: one (1...1) or many (1...n). It affects the metrics, so pick the one that matches reality.",
      },
      secondOpen: {
        title: "One more collection",
        body: "Orders grow without limit, so they are better in their own collection. Click \"New Collection\" again.",
      },
      secondFill: {
        title: "Name it",
        body: "Type the name and press \"Create\".",
        hint: "Try \"orders\".",
      },
      connect: {
        title: "Connect them (optional)",
        body: "Drag from the dot on the right side of one collection to the other to create a reference (foreign key). Connected collections share a submodel and color.",
      },
      queriesOpen: {
        title: "How will your app read the data?",
        body: "A good NoSQL design starts from its queries. Open the \"Queries\" panel.",
      },
      queryAdd: {
        title: "Add a query",
        body: "Click \"Add Query\".",
      },
      queryText: {
        title: "Write it in plain language",
        body: "Describe what your app needs to read, then press \"Next\".",
        hint: "Try \"Get the orders of a user\". Words that match your collection names are detected automatically.",
      },
      queryDocs: {
        title: "Choose the collections involved",
        body: "Select the collections this query touches (detected words appear as buttons) and press \"Create\".",
      },
      metricsOpen: {
        title: "Measure your design",
        body: "Open the \"Metrics\" panel to see how good this schema is.",
      },
      metricsQueries: {
        title: "Queries covered",
        body: "This chart shows how many of your queries the schema can answer. Aim for 100%.",
      },
      metricsScores: {
        title: "Design metrics",
        body: "Access pattern: how many collections a query has to visit.\nRecovery cost: how expensive it is to read the data.\nRedundancy: how much data is duplicated.\n\nLower is usually better, but it's a trade-off: embedding lowers cost and raises redundancy.",
      },
      versionDuplicate: {
        title: "Create a version",
        body: "A version is a snapshot of your design, so you can try an alternative without losing this one. Click \"Duplicate version\" (it saves first).",
      },
      versionRenameOpen: {
        title: "You're now in the copy",
        body: "The original version is safe. Give this copy a name that says what you'll try in it: open the version selector.",
      },
      versionRenameEdit: {
        title: "Rename the copy",
        body: "The check marks the version you're editing. Click the pencil next to it to rename it (clicking the name switches versions and closes this list).",
      },
      versionRenameFill: {
        title: "Name it",
        body: "Type the new name and press Enter.",
        hint: "Try \"project version 2\": in the comparison you'll tell both versions apart at a glance.",
      },
      embedMenu: {
        title: "Experiment: embed the orders",
        body: "Instead of keeping orders in their own collection, we'll store them inside each user. Open the ⋯ menu of the first collection.",
      },
      embedOption: {
        title: "Add a document",
        body: "Choose \"Add documents\".",
      },
      embedFill: {
        title: "Embed the orders",
        body: "Name the nested collection and press \"Create\".",
        hint: "Use the same name as your second collection, e.g. \"orders\".",
      },
      embedDeleteMenu: {
        title: "Remove the separate collection",
        body: "The orders now live inside users, so the separate collection is redundant. Open its ⋯ menu.",
      },
      embedDeleteOption: {
        title: "Delete it",
        body: "Choose \"Delete\".",
      },
      embedSave: {
        title: "Save this version",
        body: "The comparison uses saved versions. Click the save button to store the changes of this copy.",
      },
      compareOpen: {
        title: "Compare your versions",
        body: "Click \"Compare schemas\" to see every version side by side.",
      },
      comparisonCharts: {
        title: "Metrics per version",
        body: "Compare your original (referenced orders) with the copy (embedded orders). Embedding usually lowers the access pattern and recovery cost, but raises redundancy.\n\nOn the left, intrinsic metrics; on the right, how well each version serves your queries.",
      },
      comparisonTable: {
        title: "Comparison table",
        body: "Each row is a version (expand it to see its submodels). Tick a row to filter the charts and compare only the ones you care about.",
      },
      finish: {
        title: "You did it! 🎉",
        body: "You modeled collections, embedded documents and queries, created a version with a different structure and compared both. This is how to read the result:",
      },
    },
  },

  // Comparison
  comparison: {
    completudeUnavailable: "Query completeness is unavailable right now.",
  },

  errors: {
    somethingWentWrong: "Something went wrong. Please try again.",
  },

  apiErrors: {
    sessionExpired: "Session expired or invalid credentials",
    noPermission: "You don't have permission to perform this action",
    notFound: "Resource not found",
    alreadyExists: "Resource already exists",
    invalidData: "Invalid input data",
    tooManyRequests: "Too many requests. Please try again later",
    serverError: "Internal server error",
    unknownError: "An unknown error occurred",
  },
} as const;

export type TranslationKeys = typeof en;

type DeepStringValues<T> = {
  [K in keyof T]: T[K] extends Record<string, unknown>
    ? DeepStringValues<T[K]>
    : string;
};
export type TranslationShape = DeepStringValues<TranslationKeys>;
