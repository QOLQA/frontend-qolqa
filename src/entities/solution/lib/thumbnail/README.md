# thumbnail

Geometría de la miniatura de un proyecto a partir del `preview` que devuelve el backend
(`GET /solutions`).

## Alcance

- Convertir un `SolutionPreview` (posición, submodelo y número de filas de cada tabla, y
  pares de relaciones) en cajas, líneas de fila, aristas y un `viewBox` listos para dibujar
  en SVG.
- Decidir el nivel de detalle (ocultar filas cuando quedarían demasiado finas).

## Qué se permite agregar

- Funciones puras sobre `SolutionPreview` y la geometría de la miniatura.
- Constantes de tamaño alineadas con el lienzo del editor.

## Qué NO se permite agregar

- Componentes React, colores o clases de estilo (viven en `ui/solution-thumbnail.tsx`).
- Llamadas a la API o acceso a stores.

## Ejemplos

```ts
import { layoutThumbnail } from "@fsd/entities/solution/lib/thumbnail";

const layout = layoutThumbnail(solution.preview);
if (layout) {
	const { x, y, width, height } = layout.viewBox;
	// <svg viewBox={`${x} ${y} ${width} ${height}`}> ... layout.tables / layout.edges
}
```

```ts
// Proyecto grande: el backend recortó la preview a 100 tablas
layoutThumbnail(preview)?.hiddenTables; // p. ej. 12 → la tarjeta muestra "+12"
```
