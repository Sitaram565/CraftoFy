CREATE TYPE "public"."asset_format" AS ENUM('glb', 'gltf');--> statement-breakpoint
CREATE TYPE "public"."design_status" AS ENUM('draft', 'ready', 'archived');--> statement-breakpoint
CREATE TYPE "public"."estimate_package" AS ENUM('basic', 'premium', 'luxury');--> statement-breakpoint
CREATE TYPE "public"."flow_type" AS ENUM('ai_room_design', 'manual_custom', 'catalog_cart');--> statement-breakpoint
CREATE TYPE "public"."hotspot_type" AS ENUM('info', 'navigation', 'product');--> statement-breakpoint
CREATE TYPE "public"."measurement_source" AS ENUM('user_verified', 'ai_estimated', 'measured_ar', 'default');--> statement-breakpoint
CREATE TYPE "public"."order_item_type" AS ENUM('catalog_product', 'custom_furniture', 'ai_room_design');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('accepted', 'design', 'manufacturing', 'carving', 'polishing', 'quality', 'dispatch', 'delivery', 'delivered', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."panorama_projection" AS ENUM('equirectangular', 'cubemap');--> statement-breakpoint
CREATE TYPE "public"."panorama_source_type" AS ENUM('uploaded_360', 'rendered_from_3d');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('customer', 'admin');--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"user_agent" text,
	"ip_address" varchar(64),
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" varchar(20),
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'customer' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"dob" varchar(32),
	"gender" varchar(32),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "assets_3d" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"format" "asset_format" DEFAULT 'glb' NOT NULL,
	"asset_key" text NOT NULL,
	"preview_image_key" text,
	"draco_compressed" boolean DEFAULT true NOT NULL,
	"ktx2_textures" boolean DEFAULT false NOT NULL,
	"bounding_width_m" double precision,
	"bounding_depth_m" double precision,
	"bounding_height_m" double precision,
	"file_size_bytes" integer,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assets_3d_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "material_variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"category" varchar(64) NOT NULL,
	"color_hex" varchar(16) NOT NULL,
	"roughness" double precision DEFAULT 0.5 NOT NULL,
	"metalness" double precision DEFAULT 0 NOT NULL,
	"price_multiplier_bps" integer DEFAULT 10000 NOT NULL,
	"base_color_map_key" text,
	"normal_map_key" text,
	"roughness_map_key" text,
	"ao_map_key" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "material_variants_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "product_variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"sku" text NOT NULL,
	"name" text NOT NULL,
	"material_variant_id" uuid,
	"asset_3d_id" uuid,
	"price_delta_paise" integer DEFAULT 0 NOT NULL,
	"width_m" double precision,
	"depth_m" double precision,
	"height_m" double precision,
	"color_hex" varchar(16),
	"is_default" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_variants_sku_unique" UNIQUE("sku")
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sku" text NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"category" varchar(80) NOT NULL,
	"room_type" varchar(64),
	"base_price_paise" integer NOT NULL,
	"default_asset_3d_id" uuid,
	"default_material_variant_id" uuid,
	"width_m" double precision DEFAULT 1 NOT NULL,
	"depth_m" double precision DEFAULT 0.8 NOT NULL,
	"height_m" double precision DEFAULT 0.8 NOT NULL,
	"thumbnail_key" text,
	"is_customizable" boolean DEFAULT true NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_sku_unique" UNIQUE("sku"),
	CONSTRAINT "products_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "design_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"design_id" uuid NOT NULL,
	"version_number" integer NOT NULL,
	"is_immutable" boolean DEFAULT true NOT NULL,
	"label" text,
	"snapshot_data" jsonb NOT NULL,
	"created_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "designs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"guest_token" text,
	"title" text DEFAULT 'Untitled Room Design' NOT NULL,
	"flow_type" "flow_type" DEFAULT 'ai_room_design' NOT NULL,
	"status" "design_status" DEFAULT 'draft' NOT NULL,
	"current_version" integer DEFAULT 1 NOT NULL,
	"style" varchar(64),
	"palette" varchar(64),
	"source_media_key" text,
	"draft_metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rooms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"design_id" uuid NOT NULL,
	"name" text DEFAULT 'Main Room' NOT NULL,
	"room_type" varchar(64) DEFAULT 'living' NOT NULL,
	"length_m" double precision DEFAULT 6 NOT NULL,
	"width_m" double precision DEFAULT 5 NOT NULL,
	"height_m" double precision DEFAULT 2.8 NOT NULL,
	"measurement_source" "measurement_source" DEFAULT 'default' NOT NULL,
	"wall_color_hex" varchar(16),
	"floor_material_variant_id" uuid,
	"ceiling_color_hex" varchar(16),
	"geometry_json" jsonb,
	"lighting_json" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hotspots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scene_id" uuid NOT NULL,
	"hotspot_type" "hotspot_type" NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"position_yaw_rad" double precision NOT NULL,
	"position_pitch_rad" double precision NOT NULL,
	"icon" varchar(64),
	"is_visible" boolean DEFAULT true NOT NULL,
	"target_scene_id" uuid,
	"product_id" uuid,
	"scene_object_id" uuid,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "panoramas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scene_id" uuid NOT NULL,
	"design_version_id" uuid,
	"source_type" "panorama_source_type" NOT NULL,
	"projection" "panorama_projection" DEFAULT 'equirectangular' NOT NULL,
	"asset_key" text NOT NULL,
	"tile_manifest_key" text,
	"resolution_width" integer,
	"resolution_height" integer,
	"generated_version" integer DEFAULT 1 NOT NULL,
	"related_design_version" integer DEFAULT 1 NOT NULL,
	"is_primary" boolean DEFAULT true NOT NULL,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scene_objects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scene_id" uuid NOT NULL,
	"product_id" uuid,
	"product_variant_id" uuid,
	"material_variant_id" uuid,
	"asset_3d_id" uuid,
	"label" text NOT NULL,
	"position_x_m" double precision DEFAULT 0 NOT NULL,
	"position_y_m" double precision DEFAULT 0 NOT NULL,
	"position_z_m" double precision DEFAULT 0 NOT NULL,
	"rotation_y_rad" double precision DEFAULT 0 NOT NULL,
	"scale_x" double precision DEFAULT 1 NOT NULL,
	"scale_y" double precision DEFAULT 1 NOT NULL,
	"scale_z" double precision DEFAULT 1 NOT NULL,
	"width_m" double precision,
	"depth_m" double precision,
	"height_m" double precision,
	"measurement_source" "measurement_source" DEFAULT 'default' NOT NULL,
	"color_hex" varchar(16),
	"is_visible" boolean DEFAULT true NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scenes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"design_id" uuid NOT NULL,
	"room_id" uuid NOT NULL,
	"title" text DEFAULT 'Interior (1)' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"initial_yaw_rad" double precision DEFAULT 0 NOT NULL,
	"initial_pitch_rad" double precision DEFAULT -0.05 NOT NULL,
	"initial_fov_deg" double precision DEFAULT 72 NOT NULL,
	"min_fov_deg" double precision DEFAULT 30 NOT NULL,
	"max_fov_deg" double precision DEFAULT 95 NOT NULL,
	"camera_pos_x_m" double precision DEFAULT 0 NOT NULL,
	"camera_pos_y_m" double precision DEFAULT 1.65 NOT NULL,
	"camera_pos_z_m" double precision DEFAULT 1.8 NOT NULL,
	"autorotate_enabled" boolean DEFAULT false NOT NULL,
	"camera_constraints" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "estimates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"design_id" uuid,
	"design_version_id" uuid,
	"package_tier" "estimate_package" DEFAULT 'premium' NOT NULL,
	"currency" varchar(8) DEFAULT 'INR' NOT NULL,
	"furniture_subtotal_paise" integer NOT NULL,
	"design_fee_paise" integer DEFAULT 0 NOT NULL,
	"installation_fee_paise" integer DEFAULT 0 NOT NULL,
	"gst_paise" integer DEFAULT 0 NOT NULL,
	"discount_paise" integer DEFAULT 0 NOT NULL,
	"total_paise" integer NOT NULL,
	"breakdown_snapshot" jsonb NOT NULL,
	"valid_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"item_type" "order_item_type" NOT NULL,
	"product_id" uuid,
	"product_variant_id" uuid,
	"material_variant_id" uuid,
	"title" text NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"unit_price_paise" integer NOT NULL,
	"line_total_paise" integer NOT NULL,
	"width_m" double precision,
	"depth_m" double precision,
	"height_m" double precision,
	"configuration_snapshot" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" text NOT NULL,
	"user_id" uuid,
	"flow_type" "flow_type" NOT NULL,
	"design_id" uuid,
	"design_version_id" uuid,
	"estimate_id" uuid,
	"current_step" "order_status" DEFAULT 'accepted' NOT NULL,
	"currency" varchar(8) DEFAULT 'INR' NOT NULL,
	"subtotal_paise" integer NOT NULL,
	"gst_paise" integer DEFAULT 0 NOT NULL,
	"delivery_paise" integer DEFAULT 0 NOT NULL,
	"discount_paise" integer DEFAULT 0 NOT NULL,
	"total_paise" integer NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" varchar(20) NOT NULL,
	"customer_email" text NOT NULL,
	"delivery_address" text,
	"timeline" varchar(64),
	"design_snapshot" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
CREATE TABLE "app_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"value_json" jsonb NOT NULL,
	"description" text,
	"updated_by_user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "app_settings_key_unique" UNIQUE("key")
);
--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_material_variant_id_material_variants_id_fk" FOREIGN KEY ("material_variant_id") REFERENCES "public"."material_variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_asset_3d_id_assets_3d_id_fk" FOREIGN KEY ("asset_3d_id") REFERENCES "public"."assets_3d"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_default_asset_3d_id_assets_3d_id_fk" FOREIGN KEY ("default_asset_3d_id") REFERENCES "public"."assets_3d"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_default_material_variant_id_material_variants_id_fk" FOREIGN KEY ("default_material_variant_id") REFERENCES "public"."material_variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "design_versions" ADD CONSTRAINT "design_versions_design_id_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."designs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "design_versions" ADD CONSTRAINT "design_versions_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "designs" ADD CONSTRAINT "designs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_design_id_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."designs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_floor_material_variant_id_material_variants_id_fk" FOREIGN KEY ("floor_material_variant_id") REFERENCES "public"."material_variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hotspots" ADD CONSTRAINT "hotspots_scene_id_scenes_id_fk" FOREIGN KEY ("scene_id") REFERENCES "public"."scenes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hotspots" ADD CONSTRAINT "hotspots_target_scene_id_scenes_id_fk" FOREIGN KEY ("target_scene_id") REFERENCES "public"."scenes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hotspots" ADD CONSTRAINT "hotspots_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hotspots" ADD CONSTRAINT "hotspots_scene_object_id_scene_objects_id_fk" FOREIGN KEY ("scene_object_id") REFERENCES "public"."scene_objects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "panoramas" ADD CONSTRAINT "panoramas_scene_id_scenes_id_fk" FOREIGN KEY ("scene_id") REFERENCES "public"."scenes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "panoramas" ADD CONSTRAINT "panoramas_design_version_id_design_versions_id_fk" FOREIGN KEY ("design_version_id") REFERENCES "public"."design_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scene_objects" ADD CONSTRAINT "scene_objects_scene_id_scenes_id_fk" FOREIGN KEY ("scene_id") REFERENCES "public"."scenes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scene_objects" ADD CONSTRAINT "scene_objects_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scene_objects" ADD CONSTRAINT "scene_objects_product_variant_id_product_variants_id_fk" FOREIGN KEY ("product_variant_id") REFERENCES "public"."product_variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scene_objects" ADD CONSTRAINT "scene_objects_material_variant_id_material_variants_id_fk" FOREIGN KEY ("material_variant_id") REFERENCES "public"."material_variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scene_objects" ADD CONSTRAINT "scene_objects_asset_3d_id_assets_3d_id_fk" FOREIGN KEY ("asset_3d_id") REFERENCES "public"."assets_3d"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scenes" ADD CONSTRAINT "scenes_design_id_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."designs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scenes" ADD CONSTRAINT "scenes_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estimates" ADD CONSTRAINT "estimates_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estimates" ADD CONSTRAINT "estimates_design_id_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."designs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estimates" ADD CONSTRAINT "estimates_design_version_id_design_versions_id_fk" FOREIGN KEY ("design_version_id") REFERENCES "public"."design_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_variant_id_product_variants_id_fk" FOREIGN KEY ("product_variant_id") REFERENCES "public"."product_variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_material_variant_id_material_variants_id_fk" FOREIGN KEY ("material_variant_id") REFERENCES "public"."material_variants"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_design_id_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."designs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_design_version_id_design_versions_id_fk" FOREIGN KEY ("design_version_id") REFERENCES "public"."design_versions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_estimate_id_estimates_id_fk" FOREIGN KEY ("estimate_id") REFERENCES "public"."estimates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app_settings" ADD CONSTRAINT "app_settings_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "product_variants_product_id_idx" ON "product_variants" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "products_category_idx" ON "products" USING btree ("category");--> statement-breakpoint
CREATE UNIQUE INDEX "design_versions_design_version_uidx" ON "design_versions" USING btree ("design_id","version_number");--> statement-breakpoint
CREATE INDEX "designs_user_id_idx" ON "designs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "rooms_design_id_idx" ON "rooms" USING btree ("design_id");--> statement-breakpoint
CREATE INDEX "hotspots_scene_id_idx" ON "hotspots" USING btree ("scene_id");--> statement-breakpoint
CREATE INDEX "panoramas_scene_id_idx" ON "panoramas" USING btree ("scene_id");--> statement-breakpoint
CREATE INDEX "scene_objects_scene_id_idx" ON "scene_objects" USING btree ("scene_id");--> statement-breakpoint
CREATE INDEX "scenes_design_id_idx" ON "scenes" USING btree ("design_id");--> statement-breakpoint
CREATE INDEX "scenes_room_id_idx" ON "scenes" USING btree ("room_id");--> statement-breakpoint
CREATE INDEX "estimates_user_id_idx" ON "estimates" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "estimates_design_id_idx" ON "estimates" USING btree ("design_id");--> statement-breakpoint
CREATE INDEX "order_items_order_id_idx" ON "order_items" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "orders_user_id_idx" ON "orders" USING btree ("user_id");