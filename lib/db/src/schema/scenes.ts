import {
  boolean,
  doublePrecision,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import {
  assets3d,
  materialVariants,
  products,
  productVariants,
} from "./catalog";
import { designs, designVersions, rooms } from "./designs";
import {
  hotspotTypeEnum,
  measurementSourceEnum,
  panoramaProjectionEnum,
  panoramaSourceTypeEnum,
} from "./enums";

export const scenes = pgTable(
  "scenes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    designId: uuid("design_id")
      .notNull()
      .references(() => designs.id, { onDelete: "cascade" }),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    title: text("title").notNull().default("Interior (1)"),
    sortOrder: integer("sort_order").notNull().default(0),
    initialYawRad: doublePrecision("initial_yaw_rad").notNull().default(0),
    initialPitchRad: doublePrecision("initial_pitch_rad")
      .notNull()
      .default(-0.05),
    initialFovDeg: doublePrecision("initial_fov_deg").notNull().default(72),
    minFovDeg: doublePrecision("min_fov_deg").notNull().default(30),
    maxFovDeg: doublePrecision("max_fov_deg").notNull().default(95),
    cameraPosXM: doublePrecision("camera_pos_x_m").notNull().default(0),
    cameraPosYM: doublePrecision("camera_pos_y_m").notNull().default(1.65),
    cameraPosZM: doublePrecision("camera_pos_z_m").notNull().default(1.8),
    autorotateEnabled: boolean("autorotate_enabled").notNull().default(false),
    cameraConstraints: jsonb("camera_constraints").$type<
      Record<string, unknown>
    >(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("scenes_design_id_idx").on(table.designId),
    index("scenes_room_id_idx").on(table.roomId),
    index("scenes_room_id_design_id_idx").on(table.roomId, table.designId),
    foreignKey({
      name: "scenes_room_design_fk",
      columns: [table.roomId, table.designId],
      foreignColumns: [rooms.id, rooms.designId],
    }).onDelete("cascade"),
  ],
);

export const sceneObjects = pgTable(
  "scene_objects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sceneId: uuid("scene_id")
      .notNull()
      .references(() => scenes.id, { onDelete: "cascade" }),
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
    asset3dId: uuid("asset_3d_id").references(() => assets3d.id, {
      onDelete: "set null",
    }),
    label: text("label").notNull(),
    positionXM: doublePrecision("position_x_m").notNull().default(0),
    positionYM: doublePrecision("position_y_m").notNull().default(0),
    positionZM: doublePrecision("position_z_m").notNull().default(0),
    rotationYRad: doublePrecision("rotation_y_rad").notNull().default(0),
    scaleX: doublePrecision("scale_x").notNull().default(1),
    scaleY: doublePrecision("scale_y").notNull().default(1),
    scaleZ: doublePrecision("scale_z").notNull().default(1),
    widthM: doublePrecision("width_m"),
    depthM: doublePrecision("depth_m"),
    heightM: doublePrecision("height_m"),
    measurementSource: measurementSourceEnum("measurement_source")
      .notNull()
      .default("default"),
    colorHex: varchar("color_hex", { length: 16 }),
    isVisible: boolean("is_visible").notNull().default(true),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("scene_objects_scene_id_idx").on(table.sceneId)],
);

export const panoramas = pgTable(
  "panoramas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sceneId: uuid("scene_id")
      .notNull()
      .references(() => scenes.id, { onDelete: "cascade" }),
    designVersionId: uuid("design_version_id").references(
      () => designVersions.id,
      { onDelete: "set null" },
    ),
    sourceType: panoramaSourceTypeEnum("source_type").notNull(),
    projection: panoramaProjectionEnum("projection")
      .notNull()
      .default("equirectangular"),
    assetKey: text("asset_key").notNull(),
    tileManifestKey: text("tile_manifest_key"),
    resolutionWidth: integer("resolution_width"),
    resolutionHeight: integer("resolution_height"),
    generatedVersion: integer("generated_version").notNull().default(1),
    relatedDesignVersion: integer("related_design_version").notNull().default(1),
    isPrimary: boolean("is_primary").notNull().default(true),
    generatedAt: timestamp("generated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("panoramas_scene_id_idx").on(table.sceneId)],
);

export const hotspots = pgTable(
  "hotspots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sceneId: uuid("scene_id")
      .notNull()
      .references(() => scenes.id, { onDelete: "cascade" }),
    hotspotType: hotspotTypeEnum("hotspot_type").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    positionYawRad: doublePrecision("position_yaw_rad").notNull(),
    positionPitchRad: doublePrecision("position_pitch_rad").notNull(),
    icon: varchar("icon", { length: 64 }),
    isVisible: boolean("is_visible").notNull().default(true),
    targetSceneId: uuid("target_scene_id").references(() => scenes.id, {
      onDelete: "set null",
    }),
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    sceneObjectId: uuid("scene_object_id").references(() => sceneObjects.id, {
      onDelete: "set null",
    }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("hotspots_scene_id_idx").on(table.sceneId)],
);

export type Scene = typeof scenes.$inferSelect;
export type NewScene = typeof scenes.$inferInsert;
export type SceneObject = typeof sceneObjects.$inferSelect;
export type NewSceneObject = typeof sceneObjects.$inferInsert;
export type Panorama = typeof panoramas.$inferSelect;
export type NewPanorama = typeof panoramas.$inferInsert;
export type Hotspot = typeof hotspots.$inferSelect;
export type NewHotspot = typeof hotspots.$inferInsert;
