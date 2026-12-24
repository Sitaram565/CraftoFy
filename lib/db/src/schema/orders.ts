import {
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { materialVariants, products, productVariants } from "./catalog";
import { designs, designVersions } from "./designs";
import {
  estimatePackageEnum,
  flowTypeEnum,
  orderItemTypeEnum,
  orderStatusEnum,
} from "./enums";
import { users } from "./users";

export const estimates = pgTable(
  "estimates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    designId: uuid("design_id").references(() => designs.id, {
      onDelete: "set null",
    }),
    designVersionId: uuid("design_version_id").references(
      () => designVersions.id,
      { onDelete: "set null" },
    ),
    packageTier: estimatePackageEnum("package_tier")
      .notNull()
      .default("premium"),
    currency: varchar("currency", { length: 8 }).notNull().default("INR"),
    furnitureSubtotalPaise: integer("furniture_subtotal_paise").notNull(),
    designFeePaise: integer("design_fee_paise").notNull().default(0),
    installationFeePaise: integer("installation_fee_paise").notNull().default(0),
    gstPaise: integer("gst_paise").notNull().default(0),
    discountPaise: integer("discount_paise").notNull().default(0),
    totalPaise: integer("total_paise").notNull(),
    breakdownSnapshot: jsonb("breakdown_snapshot")
      .$type<Record<string, unknown>>()
      .notNull(),
    validUntil: timestamp("valid_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("estimates_user_id_idx").on(table.userId),
    index("estimates_design_id_idx").on(table.designId),
  ],
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    flowType: flowTypeEnum("flow_type").notNull(),
    designId: uuid("design_id").references(() => designs.id, {
      onDelete: "set null",
    }),
    designVersionId: uuid("design_version_id").references(
      () => designVersions.id,
      { onDelete: "set null" },
    ),
    estimateId: uuid("estimate_id").references(() => estimates.id, {
      onDelete: "set null",
    }),
    currentStep: orderStatusEnum("current_step").notNull().default("accepted"),
    currency: varchar("currency", { length: 8 }).notNull().default("INR"),
    subtotalPaise: integer("subtotal_paise").notNull(),
    gstPaise: integer("gst_paise").notNull().default(0),
    deliveryPaise: integer("delivery_paise").notNull().default(0),
    discountPaise: integer("discount_paise").notNull().default(0),
    totalPaise: integer("total_paise").notNull(),
    customerName: text("customer_name").notNull(),
    customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
    customerEmail: text("customer_email").notNull(),
    deliveryAddress: text("delivery_address"),
    timeline: varchar("timeline", { length: 64 }),
    /** Immutable snapshot of design/panorama state at order placement time (enforced NOT NULL + trigger). */
    designSnapshot: jsonb("design_snapshot")
      .$type<Record<string, unknown>>()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("orders_user_id_idx").on(table.userId)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    itemType: orderItemTypeEnum("item_type").notNull(),
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    productVariantId: uuid("product_variant_id").references(
      () => productVariants.id,
      { onDelete: "set null" },
    ),
    materialVariantId: uuid("material_variant_id").references(
      () => materialVariants.id,
      { onDelete: "set null" },
    ),
    title: text("title").notNull(),
    quantity: integer("quantity").notNull().default(1),
    unitPricePaise: integer("unit_price_paise").notNull(),
    lineTotalPaise: integer("line_total_paise").notNull(),
    widthM: doublePrecision("width_m"),
    depthM: doublePrecision("depth_m"),
    heightM: doublePrecision("height_m"),
    configurationSnapshot: jsonb("configuration_snapshot").$type<
      Record<string, unknown>
    >(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("order_items_order_id_idx").on(table.orderId)],
);

export type Estimate = typeof estimates.$inferSelect;
export type NewEstimate = typeof estimates.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;
