ALTER TABLE "orders" DROP CONSTRAINT "orders_status_valid";
--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_status_valid"
  CHECK (status in ('pending_payment','paid','cancelled','refund_required'));
