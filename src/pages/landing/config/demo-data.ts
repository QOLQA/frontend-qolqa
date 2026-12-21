// Generated from backend-qolqa/seeds/templates (the same data the app's templates use).
import type { Query, TableData } from "@fsd/entities/solution";

export interface DemoNode {
  table: TableData;
  /** Tailwind classes that place the node on the demo canvas */
  positionClassName: string;
}

export interface DemoEdge {
  id: string;
  source: string;
  target: string;
  cardinality: string;
}

export interface DemoSchema {
  nodes: DemoNode[];
  edges: DemoEdge[];
}

export interface DemoTemplate {
  slug: string;
  name: string;
  description: string;
  versionCount: number;
  queryCount: number;
  recommended: boolean;
  tables: TableData[];
}

export interface DemoQuery {
  query: Query;
  handledInV2: boolean;
}

export const ECOMMERCE_V1: DemoSchema = {
  nodes: [
    { table: {"id":"v1-customers","label":"customers","columns":[{"id":"v1-customers-id","name":"id","type":"PK"},{"id":"v1-customers-email","name":"email","type":"string"},{"id":"v1-customers-full-name","name":"full_name","type":"string"},{"id":"v1-customers-phone","name":"phone","type":"string"},{"id":"v1-customers-created-at","name":"created_at","type":"datetime"}]}, positionClassName: "left-[0rem] top-[0rem]" },
    { table: {"id":"v1-orders","label":"orders","columns":[{"id":"v1-orders-id","name":"id","type":"PK"},{"id":"v1-orders-customer-id","name":"customer_id","type":"ref"},{"id":"v1-orders-status","name":"status","type":"string"},{"id":"v1-orders-ordered-at","name":"ordered_at","type":"datetime"},{"id":"v1-orders-total","name":"total","type":"decimal"}]}, positionClassName: "left-[28rem] top-[0rem]" },
    { table: {"id":"v1-payments","label":"payments","columns":[{"id":"v1-payments-id","name":"id","type":"PK"},{"id":"v1-payments-order-id","name":"order_id","type":"ref"},{"id":"v1-payments-method","name":"method","type":"string"},{"id":"v1-payments-status","name":"status","type":"string"},{"id":"v1-payments-amount","name":"amount","type":"decimal"},{"id":"v1-payments-paid-at","name":"paid_at","type":"datetime"}]}, positionClassName: "left-[56rem] top-[0rem]" },
    { table: {"id":"v1-products","label":"products","columns":[{"id":"v1-products-id","name":"id","type":"PK"},{"id":"v1-products-sku","name":"sku","type":"string"},{"id":"v1-products-name","name":"name","type":"string"},{"id":"v1-products-category","name":"category","type":"string"},{"id":"v1-products-unit-price","name":"unit_price","type":"decimal"},{"id":"v1-products-stock","name":"stock","type":"int"}]}, positionClassName: "left-[0rem] top-[27.875rem]" },
    { table: {"id":"v1-order-items","label":"order_items","columns":[{"id":"v1-order-items-id","name":"id","type":"PK"},{"id":"v1-order-items-order-id","name":"order_id","type":"ref"},{"id":"v1-order-items-product-id","name":"product_id","type":"ref"},{"id":"v1-order-items-quantity","name":"quantity","type":"int"},{"id":"v1-order-items-unit-price","name":"unit_price","type":"decimal"},{"id":"v1-order-items-line-total","name":"line_total","type":"decimal"}]}, positionClassName: "left-[28rem] top-[27.875rem]" },
  ],
  edges: [
    {"id":"v1-edge-customers-orders","source":"v1-customers","target":"v1-orders","cardinality":"1 ... n"},
    {"id":"v1-edge-orders-payments","source":"v1-orders","target":"v1-payments","cardinality":"1 ... n"},
    {"id":"v1-edge-orders-order-items","source":"v1-orders","target":"v1-order-items","cardinality":"1 ... n"},
    {"id":"v1-edge-products-order-items","source":"v1-products","target":"v1-order-items","cardinality":"1 ... n"},
  ],
};

export const ECOMMERCE_V2: DemoSchema = {
  nodes: [
    { table: {"id":"v2-orders","label":"orders","columns":[{"id":"v2-orders-id","name":"id","type":"PK"},{"id":"v2-orders-status","name":"status","type":"string"},{"id":"v2-orders-ordered-at","name":"ordered_at","type":"datetime"},{"id":"v2-orders-total","name":"total","type":"decimal"}],"nestedTables":[{"id":"v2-orders-items","label":"items","columns":[{"id":"v2-orders-items-product-id","name":"product_id","type":"ref"},{"id":"v2-orders-items-product-name","name":"product_name","type":"string"},{"id":"v2-orders-items-unit-price","name":"unit_price","type":"decimal"},{"id":"v2-orders-items-quantity","name":"quantity","type":"int"},{"id":"v2-orders-items-line-total","name":"line_total","type":"decimal"}],"cardinality":"1 ... n"},{"id":"v2-orders-customer","label":"customer","columns":[{"id":"v2-orders-customer-id","name":"customer_id","type":"ref"},{"id":"v2-orders-customer-full-name","name":"full_name","type":"string"},{"id":"v2-orders-customer-email","name":"email","type":"string"},{"id":"v2-orders-customer-phone","name":"phone","type":"string"}],"nestedTables":[{"id":"v2-orders-customer-shipping-address","label":"shipping_address","columns":[{"id":"v2-orders-customer-shipping-street","name":"street","type":"string"},{"id":"v2-orders-customer-shipping-city","name":"city","type":"string"},{"id":"v2-orders-customer-shipping-country","name":"country","type":"string"},{"id":"v2-orders-customer-shipping-zip","name":"zip","type":"string"}],"cardinality":"1 ... 1"}],"cardinality":"1 ... 1"},{"id":"v2-orders-payment","label":"payment","columns":[{"id":"v2-orders-payment-id","name":"payment_id","type":"ref"},{"id":"v2-orders-payment-method","name":"method","type":"string"},{"id":"v2-orders-payment-status","name":"status","type":"string"},{"id":"v2-orders-payment-amount","name":"amount","type":"decimal"},{"id":"v2-orders-payment-paid-at","name":"paid_at","type":"datetime"}],"cardinality":"1 ... 1"}]}, positionClassName: "left-[0rem] top-[0rem]" },
    { table: {"id":"v2-customers","label":"customers","columns":[{"id":"v2-customers-id","name":"id","type":"PK"},{"id":"v2-customers-email","name":"email","type":"string"},{"id":"v2-customers-full-name","name":"full_name","type":"string"},{"id":"v2-customers-phone","name":"phone","type":"string"}],"nestedTables":[{"id":"v2-customers-addresses","label":"addresses","columns":[{"id":"v2-customers-addresses-label","name":"label","type":"string"},{"id":"v2-customers-addresses-street","name":"street","type":"string"},{"id":"v2-customers-addresses-city","name":"city","type":"string"},{"id":"v2-customers-addresses-country","name":"country","type":"string"},{"id":"v2-customers-addresses-zip","name":"zip","type":"string"}],"cardinality":"1 ... n"}]}, positionClassName: "left-[75.75rem] top-[0rem]" },
  ],
  edges: [

  ],
};

export const DEMO_QUERIES: DemoQuery[] = [
  { query: {"_id":"ecommerce-q1","full_query":"Ver el detalle de un pedido con sus ítems, su cliente y su pago en una sola lectura.","collections":["orders"],"highlighted_words":["pedido","ítems","cliente","pago"]}, handledInV2: true },
  { query: {"_id":"ecommerce-q2","full_query":"Listar los pedidos entregados y pagados del mes para el tablero de despacho.","collections":["orders"],"highlighted_words":["pedidos","entregados","pagados"]}, handledInV2: true },
  { query: {"_id":"ecommerce-q3","full_query":"Obtener los pedidos de un cliente con sus productos.","collections":["orders","customers"],"highlighted_words":["pedidos","cliente","productos"]}, handledInV2: false },
  { query: {"_id":"ecommerce-q4","full_query":"Actualizar el precio unitario de un producto por su código SKU.","collections":["products"],"highlighted_words":["precio","producto"]}, handledInV2: false },
  { query: {"_id":"ecommerce-q5","full_query":"Calcular el ranking de productos más vendidos a partir de los ítems de pedido.","collections":["order_items","products"],"highlighted_words":["productos","ítems","pedido"]}, handledInV2: false },
  { query: {"_id":"ecommerce-q6","full_query":"Buscar los pedidos con pago rechazado para reintentar el cobro.","collections":["orders","payments"],"highlighted_words":["pedidos","pago","rechazado"]}, handledInV2: false },
];

export const DEMO_TEMPLATES: DemoTemplate[] = [
  {
    slug: "ecommerce",
    name: "E-commerce simple",
    description: "Productos, clientes, pedidos y pagos",
    versionCount: 2,
    queryCount: 6,
    recommended: true,
    tables: [{"id":"v1-orders","label":"orders","columns":[{"id":"v1-orders-id","name":"id","type":"PK"},{"id":"v1-orders-customer-id","name":"customer_id","type":"ref"},{"id":"v1-orders-status","name":"status","type":"string"},{"id":"v1-orders-ordered-at","name":"ordered_at","type":"datetime"},{"id":"v1-orders-total","name":"total","type":"decimal"}]},{"id":"v1-order-items","label":"order_items","columns":[{"id":"v1-order-items-id","name":"id","type":"PK"},{"id":"v1-order-items-order-id","name":"order_id","type":"ref"},{"id":"v1-order-items-product-id","name":"product_id","type":"ref"},{"id":"v1-order-items-quantity","name":"quantity","type":"int"},{"id":"v1-order-items-unit-price","name":"unit_price","type":"decimal"},{"id":"v1-order-items-line-total","name":"line_total","type":"decimal"}]},{"id":"v1-products","label":"products","columns":[{"id":"v1-products-id","name":"id","type":"PK"},{"id":"v1-products-sku","name":"sku","type":"string"},{"id":"v1-products-name","name":"name","type":"string"},{"id":"v1-products-category","name":"category","type":"string"},{"id":"v1-products-unit-price","name":"unit_price","type":"decimal"},{"id":"v1-products-stock","name":"stock","type":"int"}]}],
  },
  {
    slug: "travel-agency",
    name: "Agencia de turismo",
    description: "Paquetes, destinos, reservas y clientes",
    versionCount: 2,
    queryCount: 5,
    recommended: false,
    tables: [{"id":"v1-packages","label":"packages","columns":[{"id":"v1-packages-id","name":"id","type":"PK"},{"id":"v1-packages-code","name":"code","type":"string"},{"id":"v1-packages-name","name":"name","type":"string"},{"id":"v1-packages-destination-id","name":"destination_id","type":"ref"},{"id":"v1-packages-start-date","name":"start_date","type":"datetime"},{"id":"v1-packages-end-date","name":"end_date","type":"datetime"},{"id":"v1-packages-base-price","name":"base_price","type":"decimal"},{"id":"v1-packages-capacity","name":"capacity","type":"int"}]},{"id":"v1-bookings","label":"bookings","columns":[{"id":"v1-bookings-id","name":"id","type":"PK"},{"id":"v1-bookings-customer-id","name":"customer_id","type":"ref"},{"id":"v1-bookings-package-id","name":"package_id","type":"ref"},{"id":"v1-bookings-status","name":"status","type":"string"},{"id":"v1-bookings-travelers","name":"travelers","type":"int"},{"id":"v1-bookings-booked-at","name":"booked_at","type":"datetime"},{"id":"v1-bookings-total","name":"total","type":"decimal"}]},{"id":"v1-destinations","label":"destinations","columns":[{"id":"v1-destinations-id","name":"id","type":"PK"},{"id":"v1-destinations-name","name":"name","type":"string"},{"id":"v1-destinations-country","name":"country","type":"string"},{"id":"v1-destinations-city","name":"city","type":"string"},{"id":"v1-destinations-season","name":"season","type":"string"}]}],
  },
  {
    slug: "blog-cms",
    name: "Blog / CMS",
    description: "Autores, publicaciones, categorías y comentarios",
    versionCount: 2,
    queryCount: 6,
    recommended: false,
    tables: [{"id":"v1-posts","label":"posts","columns":[{"id":"v1-posts-id","name":"id","type":"PK"},{"id":"v1-posts-author-id","name":"author_id","type":"ref"},{"id":"v1-posts-category-id","name":"category_id","type":"ref"},{"id":"v1-posts-slug","name":"slug","type":"string"},{"id":"v1-posts-title","name":"title","type":"string"},{"id":"v1-posts-status","name":"status","type":"string"},{"id":"v1-posts-published-at","name":"published_at","type":"datetime"},{"id":"v1-posts-views","name":"views","type":"int"}]},{"id":"v1-users","label":"users","columns":[{"id":"v1-users-id","name":"id","type":"PK"},{"id":"v1-users-email","name":"email","type":"string"},{"id":"v1-users-display-name","name":"display_name","type":"string"},{"id":"v1-users-role","name":"role","type":"string"},{"id":"v1-users-created-at","name":"created_at","type":"datetime"}]},{"id":"v1-comments","label":"comments","columns":[{"id":"v1-comments-id","name":"id","type":"PK"},{"id":"v1-comments-post-id","name":"post_id","type":"ref"},{"id":"v1-comments-author-id","name":"author_id","type":"ref"},{"id":"v1-comments-body","name":"body","type":"string"},{"id":"v1-comments-created-at","name":"created_at","type":"datetime"}]}],
  },
  {
    slug: "restaurant",
    name: "Restaurante",
    description: "Menú, mesas, pedidos y clientes",
    versionCount: 2,
    queryCount: 6,
    recommended: false,
    tables: [{"id":"v1-orders","label":"orders","columns":[{"id":"v1-orders-id","name":"id","type":"PK"},{"id":"v1-orders-customer-id","name":"customer_id","type":"ref"},{"id":"v1-orders-table-id","name":"table_id","type":"ref"},{"id":"v1-orders-status","name":"status","type":"string"},{"id":"v1-orders-ordered-at","name":"ordered_at","type":"datetime"},{"id":"v1-orders-total","name":"total","type":"decimal"}]},{"id":"v1-order-items","label":"order_items","columns":[{"id":"v1-order-items-id","name":"id","type":"PK"},{"id":"v1-order-items-order-id","name":"order_id","type":"ref"},{"id":"v1-order-items-dish-id","name":"dish_id","type":"ref"},{"id":"v1-order-items-quantity","name":"quantity","type":"int"},{"id":"v1-order-items-unit-price","name":"unit_price","type":"decimal"},{"id":"v1-order-items-line-total","name":"line_total","type":"decimal"}]},{"id":"v1-dishes","label":"dishes","columns":[{"id":"v1-dishes-id","name":"id","type":"PK"},{"id":"v1-dishes-name","name":"name","type":"string"},{"id":"v1-dishes-category","name":"category","type":"string"},{"id":"v1-dishes-price","name":"price","type":"decimal"},{"id":"v1-dishes-status","name":"status","type":"string"}]}],
  },
];

/** Where each of the three collections of a template card sits */
export const TEMPLATE_STACK_POSITIONS = ["left-0 top-[4.375rem]","left-[21.25rem] top-0","left-[42.5rem] top-[8.125rem]"] as const;
