CREATE TABLE "loyalty_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"order_amount" integer NOT NULL,
	"reward_amount" numeric(10,2) NOT NULL,
	"reward_type" text DEFAULT 'purchase' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	FOREIGN KEY ("user_id") REFERENCES "users"("id"),
	FOREIGN KEY ("order_id") REFERENCES "orders"("id")
);
--> statement-breakpoint
CREATE INDEX "loyalty_user_idx" ON "loyalty_transactions" ("user_id");--> statement-breakpoint
CREATE INDEX "loyalty_order_idx" ON "loyalty_transactions" ("order_id");--> statement-breakpoint
CREATE UNIQUE INDEX "loyalty_order_unique" ON "loyalty_transactions" ("order_id");
