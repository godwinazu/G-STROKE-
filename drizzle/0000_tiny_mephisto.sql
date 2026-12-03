CREATE TYPE "public"."commission_status" AS ENUM('PENDING', 'APPROVED', 'IN_PROGRESS', 'COMPLETED');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('PENDING', 'PAID', 'FULFILLED');--> statement-breakpoint
CREATE TYPE "public"."order_type" AS ENUM('PHYSICAL', 'DIGITAL', 'COMMISSION');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('admin', 'customer');--> statement-breakpoint
CREATE TYPE "public"."shipping_status" AS ENUM('NOT_REQUIRED', 'UNFULFILLED', 'PROCESSING', 'SHIPPED', 'DELIVERED');--> statement-breakpoint
CREATE TABLE "artworks" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"category" varchar(120) NOT NULL,
	"medium" varchar(120) NOT NULL,
	"size" varchar(120) NOT NULL,
	"description" text NOT NULL,
	"r2_image_url" varchar(500) NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"is_digital" boolean DEFAULT false NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"archived_at" timestamp,
	"r2_digital_file_key" varchar(500),
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "artworks_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "commissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"customer_name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"subject_type" varchar(120) NOT NULL,
	"medium" varchar(120) NOT NULL,
	"dimensions" varchar(120) NOT NULL,
	"budget_estimate" integer NOT NULL,
	"details" text NOT NULL,
	"status" "commission_status" DEFAULT 'PENDING' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"paystack_reference" varchar(255) NOT NULL,
	"customer_email" varchar(255) NOT NULL,
	"total_amount" numeric(10, 2) NOT NULL,
	"status" "order_status" DEFAULT 'PENDING' NOT NULL,
	"order_type" "order_type" NOT NULL,
	"currency" varchar(3) DEFAULT 'USD' NOT NULL,
	"items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"shipping_address" jsonb,
	"shipping_status" "shipping_status" DEFAULT 'NOT_REQUIRED' NOT NULL,
	"download_count" integer DEFAULT 0 NOT NULL,
	"digital_email_sent_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "orders_paystack_reference_unique" UNIQUE("paystack_reference")
);
--> statement-breakpoint
CREATE TABLE "reels" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"r2_video_key" varchar(500) NOT NULL,
	"r2_video_url" varchar(500) NOT NULL,
	"artwork_id" integer,
	"is_visible" boolean DEFAULT true NOT NULL,
	"archived_at" timestamp,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "reels_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" integer PRIMARY KEY NOT NULL,
	"social_links" jsonb DEFAULT '{"instagram":"","facebook":"","pinterest":"","youtube":"","x":"","linkedin":""}'::jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255),
	"role" "role" DEFAULT 'customer' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "reels" ADD CONSTRAINT "reels_artwork_id_artworks_id_fk" FOREIGN KEY ("artwork_id") REFERENCES "public"."artworks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "users_single_admin_idx" ON "users" USING btree ("role") WHERE "users"."role" = 'admin';