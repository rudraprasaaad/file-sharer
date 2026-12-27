CREATE TYPE "public"."transfer_status" AS ENUM('pending', 'active', 'expired');--> statement-breakpoint
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"transfer_id" text NOT NULL,
	"r2_prefix" text NOT NULL,
	"chunk_count" integer NOT NULL,
	"encrypted_metadata" text NOT NULL,
	"size_bytes" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "files_r2_prefix_unique" UNIQUE("r2_prefix")
);
--> statement-breakpoint
CREATE TABLE "transfers" (
	"id" text PRIMARY KEY NOT NULL,
	"status" "transfer_status" DEFAULT 'pending' NOT NULL,
	"password_hash" text,
	"chunk_size" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"cleanup_attempts" integer DEFAULT 0 NOT NULL,
	"next_cleanup_at" timestamp with time zone,
	"password_attempts" integer DEFAULT 0 NOT NULL,
	"password_locked_until" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_transfer_id_transfers_id_fk" FOREIGN KEY ("transfer_id") REFERENCES "public"."transfers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "files_transfer_id_idx" ON "files" USING btree ("transfer_id");--> statement-breakpoint
CREATE INDEX "transfers_expires_at_idx" ON "transfers" USING btree ("expires_at");