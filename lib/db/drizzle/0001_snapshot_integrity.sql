ALTER TABLE "orders" ALTER COLUMN "design_snapshot" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_id_design_id_unique" UNIQUE("id","design_id");--> statement-breakpoint
CREATE INDEX "scenes_room_id_design_id_idx" ON "scenes" USING btree ("room_id","design_id");--> statement-breakpoint
ALTER TABLE "scenes" ADD CONSTRAINT "scenes_room_design_fk" FOREIGN KEY ("room_id","design_id") REFERENCES "public"."rooms"("id","design_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."enforce_design_version_immutability"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.is_immutable IS TRUE THEN
    IF NEW.id IS DISTINCT FROM OLD.id
      OR NEW.design_id IS DISTINCT FROM OLD.design_id
      OR NEW.version_number IS DISTINCT FROM OLD.version_number
      OR NEW.is_immutable IS DISTINCT FROM OLD.is_immutable
      OR NEW.label IS DISTINCT FROM OLD.label
      OR NEW.snapshot_data IS DISTINCT FROM OLD.snapshot_data
      OR NEW.created_at IS DISTINCT FROM OLD.created_at
      OR (
        NEW.created_by_user_id IS DISTINCT FROM OLD.created_by_user_id
        AND NEW.created_by_user_id IS NOT NULL
      )
    THEN
      RAISE EXCEPTION 'Cannot modify immutable design_versions row (id: %)', OLD.id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE OR REPLACE TRIGGER "trg_design_versions_immutable"
BEFORE UPDATE ON "public"."design_versions"
FOR EACH ROW
EXECUTE FUNCTION "public"."enforce_design_version_immutability"();--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."enforce_design_version_no_delete"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.is_immutable IS TRUE THEN
    RAISE EXCEPTION 'Cannot delete immutable design_versions row (id: %)', OLD.id;
  END IF;
  RETURN OLD;
END;
$$;--> statement-breakpoint
CREATE OR REPLACE TRIGGER "trg_design_versions_no_delete"
BEFORE DELETE ON "public"."design_versions"
FOR EACH ROW
EXECUTE FUNCTION "public"."enforce_design_version_no_delete"();--> statement-breakpoint
CREATE OR REPLACE FUNCTION "public"."enforce_order_design_snapshot_immutability"()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.design_snapshot IS DISTINCT FROM OLD.design_snapshot THEN
    RAISE EXCEPTION 'Cannot modify immutable orders.design_snapshot (order id: %)', OLD.id;
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE OR REPLACE TRIGGER "trg_orders_design_snapshot_immutable"
BEFORE UPDATE ON "public"."orders"
FOR EACH ROW
EXECUTE FUNCTION "public"."enforce_order_design_snapshot_immutability"();
