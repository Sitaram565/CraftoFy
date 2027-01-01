import { relations } from "drizzle-orm";
import {
  assets3d,
  materialVariants,
  products,
  productVariants,
} from "./catalog";
import { designs, designVersions, rooms } from "./designs";
import { estimates, orderItems, orders } from "./orders";
import { hotspots, panoramas, sceneObjects, scenes } from "./scenes";
import { appSettings } from "./settings";
import { userAddresses } from "./addresses";
import { sessions, users } from "./users";

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  designs: many(designs),
  estimates: many(estimates),
  orders: many(orders),
  addresses: many(userAddresses),
}));

export const userAddressesRelations = relations(userAddresses, ({ one }) => ({
  user: one(users, { fields: [userAddresses.userId], references: [users.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const assets3dRelations = relations(assets3d, ({ many }) => ({
  products: many(products),
  productVariants: many(productVariants),
  sceneObjects: many(sceneObjects),
}));

export const materialVariantsRelations = relations(
  materialVariants,
  ({ many }) => ({
    products: many(products),
    productVariants: many(productVariants),
    rooms: many(rooms),
    sceneObjects: many(sceneObjects),
    orderItems: many(orderItems),
  }),
);

export const productsRelations = relations(products, ({ one, many }) => ({
  defaultAsset3d: one(assets3d, {
    fields: [products.defaultAsset3dId],
    references: [assets3d.id],
  }),
  defaultMaterialVariant: one(materialVariants, {
    fields: [products.defaultMaterialVariantId],
    references: [materialVariants.id],
  }),
  variants: many(productVariants),
  sceneObjects: many(sceneObjects),
  hotspots: many(hotspots),
  orderItems: many(orderItems),
}));

export const productVariantsRelations = relations(
  productVariants,
  ({ one, many }) => ({
    product: one(products, {
      fields: [productVariants.productId],
      references: [products.id],
    }),
    materialVariant: one(materialVariants, {
      fields: [productVariants.materialVariantId],
      references: [materialVariants.id],
    }),
    asset3d: one(assets3d, {
      fields: [productVariants.asset3dId],
      references: [assets3d.id],
    }),
    sceneObjects: many(sceneObjects),
    orderItems: many(orderItems),
  }),
);

export const designsRelations = relations(designs, ({ one, many }) => ({
  user: one(users, {
    fields: [designs.userId],
    references: [users.id],
  }),
  versions: many(designVersions),
  rooms: many(rooms),
  scenes: many(scenes),
  estimates: many(estimates),
  orders: many(orders),
}));

export const designVersionsRelations = relations(
  designVersions,
  ({ one, many }) => ({
    design: one(designs, {
      fields: [designVersions.designId],
      references: [designs.id],
    }),
    createdBy: one(users, {
      fields: [designVersions.createdByUserId],
      references: [users.id],
    }),
    panoramas: many(panoramas),
    estimates: many(estimates),
    orders: many(orders),
  }),
);

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  design: one(designs, {
    fields: [rooms.designId],
    references: [designs.id],
  }),
  floorMaterialVariant: one(materialVariants, {
    fields: [rooms.floorMaterialVariantId],
    references: [materialVariants.id],
  }),
  scenes: many(scenes),
}));

export const scenesRelations = relations(scenes, ({ one, many }) => ({
  design: one(designs, {
    fields: [scenes.designId],
    references: [designs.id],
  }),
  room: one(rooms, {
    fields: [scenes.roomId, scenes.designId],
    references: [rooms.id, rooms.designId],
  }),
  objects: many(sceneObjects),
  panoramas: many(panoramas),
  hotspots: many(hotspots, { relationName: "sceneHotspots" }),
  incomingNavigationHotspots: many(hotspots, {
    relationName: "targetSceneHotspots",
  }),
}));

export const sceneObjectsRelations = relations(
  sceneObjects,
  ({ one, many }) => ({
    scene: one(scenes, {
      fields: [sceneObjects.sceneId],
      references: [scenes.id],
    }),
    product: one(products, {
      fields: [sceneObjects.productId],
      references: [products.id],
    }),
    productVariant: one(productVariants, {
      fields: [sceneObjects.productVariantId],
      references: [productVariants.id],
    }),
    materialVariant: one(materialVariants, {
      fields: [sceneObjects.materialVariantId],
      references: [materialVariants.id],
    }),
    asset3d: one(assets3d, {
      fields: [sceneObjects.asset3dId],
      references: [assets3d.id],
    }),
    hotspots: many(hotspots),
  }),
);

export const panoramasRelations = relations(panoramas, ({ one }) => ({
  scene: one(scenes, {
    fields: [panoramas.sceneId],
    references: [scenes.id],
  }),
  designVersion: one(designVersions, {
    fields: [panoramas.designVersionId],
    references: [designVersions.id],
  }),
}));

export const hotspotsRelations = relations(hotspots, ({ one }) => ({
  scene: one(scenes, {
    fields: [hotspots.sceneId],
    references: [scenes.id],
    relationName: "sceneHotspots",
  }),
  targetScene: one(scenes, {
    fields: [hotspots.targetSceneId],
    references: [scenes.id],
    relationName: "targetSceneHotspots",
  }),
  product: one(products, {
    fields: [hotspots.productId],
    references: [products.id],
  }),
  sceneObject: one(sceneObjects, {
    fields: [hotspots.sceneObjectId],
    references: [sceneObjects.id],
  }),
}));

export const estimatesRelations = relations(estimates, ({ one, many }) => ({
  user: one(users, {
    fields: [estimates.userId],
    references: [users.id],
  }),
  design: one(designs, {
    fields: [estimates.designId],
    references: [designs.id],
  }),
  designVersion: one(designVersions, {
    fields: [estimates.designVersionId],
    references: [designVersions.id],
  }),
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  design: one(designs, {
    fields: [orders.designId],
    references: [designs.id],
  }),
  designVersion: one(designVersions, {
    fields: [orders.designVersionId],
    references: [designVersions.id],
  }),
  estimate: one(estimates, {
    fields: [orders.estimateId],
    references: [estimates.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
  productVariant: one(productVariants, {
    fields: [orderItems.productVariantId],
    references: [productVariants.id],
  }),
  materialVariant: one(materialVariants, {
    fields: [orderItems.materialVariantId],
    references: [materialVariants.id],
  }),
}));

export const appSettingsRelations = relations(appSettings, ({ one }) => ({
  updatedBy: one(users, {
    fields: [appSettings.updatedByUserId],
    references: [users.id],
  }),
}));
