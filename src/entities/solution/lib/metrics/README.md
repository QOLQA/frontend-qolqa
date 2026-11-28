# metrics

Métricas del dominio **Solution/Diagram**.

## Alcance

Esta librería contiene cálculos de métricas sobre el diagrama/modelo:

- redundancia
- recovery cost
- access pattern
- completude / porcentaje de queries manejadas

## Qué se permite agregar

- Cálculos determinísticos basados en `Node<TableData>[]`, `Edge[]` y/o `Query[]`.
- Optimización interna siempre que no cambie la semántica.
- Memoización en el consumidor (hooks con snapshot estructural), no en esta librería.

## Sin caché interna

Las funciones exportadas calculan en cada llamada y no guardan estado a nivel de
módulo: quién decide cuándo recalcular es el consumidor (`useStructuralNodes` en
`schema-metrics-calculation`). Los singleton caches con hash `JSON.stringify` se
eliminaron porque costaban 12-15x el cálculo real en cada llamada
(`odd/tasks/optimize-metrics-calculation.md`, L10/L13).

## Qué NO se permite agregar

- Llamadas a red / API.
- Lógica de UI.
- Dependencias a features/pages.

## Ejemplos

```ts
import { getRedundancyMetrics } from "@fsd/entities/solution/lib/metrics";

const redundancy = getRedundancyMetrics(nodes);
```
