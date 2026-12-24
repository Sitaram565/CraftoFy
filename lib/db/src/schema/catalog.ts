import {
  boolean,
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
import { assetFormatEnum } from "./enums";

export const assets3d = pgTable("assets_3d", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  format: assetFormatEnum("format").notNull().default("glb"),
  assetKey: text("asset_key").notNull(),
  previewImageKey: text("preview_image_key"),
  dracoCompressed: boolean("draco_compressed").notNull().default(true),
  ktx2Textures: boolean("ktx2_textures").notNull().default(false),
  boundingWidthM: doublePrecision("bounding_width_m"),
  boundingDepthM: doublePrecision("bounding_depth_m"),
  boundingHeightM: doublePrecision("bounding_height_m"),
  fileSizeBytes: integer("file_size_bytes"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const materialVariants = pgTable("material_variants", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  category: varchar("category", { length: 64 }).notNull(),
  colorHex: varchar("color_hex", { length: 16 }).notNull(),
  roughness: doublePrecision("roughness").notNull().default(0.5),
  metalness: doublePrecision("metalness").notNull().default(0.0),
  /** Basis points multiplier (10000 = 1.00x) for exact integer arithmetic. */
  priceMultiplierBps: integer("price_multiplier_bps").notNull().default(10000),
  baseColorMapKey: text("base_color_map_key"),
  normalMapKey: text("normal_map_key"),
  roughnessMapKey: text("roughness_map_key"),
  aoMapKey: text("ao_map_key"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sku: text("sku").notNull().unique(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description"),
    category: varchar("category", { length: 80 }).notNull(),
    roomType: varchar("room_type", { length: 64 }),
    /** INR base price in exact integer minor units (paise: 1 INR = 100 paise). */
    basePricePaise: integer("base_price_paise").notNull(),
    defaultAsset3dId: uuid("default_asset_3d_id").references(() => assets3d.id, {
      onDelete: "set null",
    }),
    defaultMaterialVariantId: uuid("default_material_variant_id").references(
      () => materialVariants.id,
      { onDelete: "set null" },
    ),
    widthM: doublePrecision("width_m").notNull().default(1.0),
    depthM: doublePrecision("depth_m").notNull().default(0.8),
    heightM: doublePrecision("height_m").notNull().default(0.8),
    thumbnailKey: text("thumbnail_key"),
    isCustomizable: boolean("is_customizable").notNull().default(true),
    isActive: boolean("is_active").notNull().default(true),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("products_category_idx").on(table.category)],
);

export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").notNull().unique(),
    name: text("name").notNull(),
    materialVariantId: uuid("material_variant_id").references(
      () => materialVariants.id,
      { onDelete: "set null" },
    ),
    asset3dId: uuid("asset_3d_id").references(() => assets3d.id, {
      onDelete: "set null",
    }),
    /** INR variant delta in exact integer minor units (paise). */
    priceDeltaPaise: integer("price_delta_paise").notNull().default(0),
    widthM: doublePrecision("width_m"),
    depthM: doublePrecision("depth_m"),
    heightM: doublePrecision("height_m"),
    colorHex: varchar("color_hex", { length: 16 }),
    isDefault: boolean("is_default").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("product_variants_product_id_idx").on(table.productId)],
);

export type Asset3d = typeof assets3d.$inferSelect;
export type NewAsset3d = typeof assets3d.$inferInsert;
export type MaterialVariant = typeof materialVariants.$inferSelect;
export type NewMaterialVariant = typeof materialVariants.$inferInsert;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type ProductVariant = typeof productVariants.$inferSelect;
export type NewProductVariant = typeof productVariants.$inferInsert;
