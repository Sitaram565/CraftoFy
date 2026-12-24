import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { materialVariants } from "./catalog";
import {
  designStatusEnum,
  flowTypeEnum,
  measurementSourceEnum,
} from "./enums";
import { users } from "./users";

export const designs = pgTable(
  "designs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    guestToken: text("guest_token"),
    title: text("title").notNull().default("Untitled Room Design"),
    flowType: flowTypeEnum("flow_type").notNull().default("ai_room_design"),
    status: designStatusEnum("status").notNull().default("draft"),
    currentVersion: integer("current_version").notNull().default(1),
    style: varchar("style", { length: 64 }),
    palette: varchar("palette", { length: 64 }),
    sourceMediaKey: text("source_media_key"),
    draftMetadata: jsonb("draft_metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("designs_user_id_idx").on(table.userId)],
);

export const designVersions = pgTable(
  "design_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    designId: uuid("design_id")
      .notNull()
      .references(() => designs.id, { onDelete: "cascade" }),
    versionNumber: integer("version_number").notNull(),
    isImmutable: boolean("is_immutable").notNull().default(true),
    label: text("label"),
    snapshotData: jsonb("snapshot_data")
      .$type<Record<string, unknown>>()
      .notNull(),
    createdByUserId: uuid("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("design_versions_design_version_uidx").on(
      table.designId,
      table.versionNumber,
    ),
  ],
);

export const rooms = pgTable(
  "rooms",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    designId: uuid("design_id")
      .notNull()
      .references(() => designs.id, { onDelete: "cascade" }),
    name: text("name").notNull().default("Main Room"),
    roomType: varchar("room_type", { length: 64 }).notNull().default("living"),
    lengthM: doublePrecision("length_m").notNull().default(6.0),
    widthM: doublePrecision("width_m").notNull().default(5.0),
    heightM: doublePrecision("height_m").notNull().default(2.8),
    measurementSource: measurementSourceEnum("measurement_source")
      .notNull()
      .default("default"),
    wallColorHex: varchar("wall_color_hex", { length: 16 }),
    floorMaterialVariantId: uuid("floor_material_variant_id").references(
      () => materialVariants.id,
      { onDelete: "set null" },
    ),
    ceilingColorHex: varchar("ceiling_color_hex", { length: 16 }),
    geometryJson: jsonb("geometry_json").$type<Record<string, unknown>>(),
    lightingJson: jsonb("lighting_json").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("rooms_design_id_idx").on(table.designId),
    unique("rooms_id_design_id_unique").on(table.id, table.designId),
  ],
);

export type Design = typeof designs.$inferSelect;
export type NewDesign = typeof designs.$inferInsert;
export type DesignVersion = typeof designVersions.$inferSelect;
export type NewDesignVersion = typeof designVersions.$inferInsert;
export type Room = typeof rooms.$inferSelect;
export type NewRoom = typeof rooms.$inferInsert;
