import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["customer", "admin"]);

export const flowTypeEnum = pgEnum("flow_type", [
  "ai_room_design",
  "manual_custom",
  "catalog_cart",
]);

export const measurementSourceEnum = pgEnum("measurement_source", [
  "user_verified",
  "ai_estimated",
  "measured_ar",
  "default",
]);

export const panoramaSourceTypeEnum = pgEnum("panorama_source_type", [
  "uploaded_360",
  "rendered_from_3d",
]);

export const panoramaProjectionEnum = pgEnum("panorama_projection", [
  "equirectangular",
  "cubemap",
]);

export const hotspotTypeEnum = pgEnum("hotspot_type", [
  "info",
  "navigation",
  "product",
]);

export const designStatusEnum = pgEnum("design_status", [
  "draft",
  "ready",
  "archived",
]);

export const estimatePackageEnum = pgEnum("estimate_package", [
  "basic",
  "premium",
  "luxury",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "accepted",
  "design",
  "manufacturing",
  "carving",
  "polishing",
  "quality",
  "dispatch",
  "delivery",
  "delivered",
  "cancelled",
]);

export const orderItemTypeEnum = pgEnum("order_item_type", [
  "catalog_product",
  "custom_furniture",
  "ai_room_design",
]);

export const assetFormatEnum = pgEnum("asset_format", ["glb", "gltf"]);
