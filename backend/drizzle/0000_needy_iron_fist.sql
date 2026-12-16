CREATE TABLE `properties` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`price_minor` integer NOT NULL,
	`currency` text DEFAULT 'NGN' NOT NULL,
	`listing_type` text NOT NULL,
	`property_type` text NOT NULL,
	`status` text DEFAULT 'AVAILABLE' NOT NULL,
	`bedrooms` integer,
	`bathrooms` integer,
	`area_sqm` integer NOT NULL,
	`address` text NOT NULL,
	`city` text NOT NULL,
	`state` text NOT NULL,
	`country` text DEFAULT 'Nigeria' NOT NULL,
	`images` text NOT NULL,
	`created_by_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`created_by_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "properties_listing_type_check" CHECK("properties"."listing_type" IN ('RENT', 'SALE')),
	CONSTRAINT "properties_property_type_check" CHECK("properties"."property_type" IN ('APARTMENT', 'HOUSE', 'DUPLEX', 'LAND', 'COMMERCIAL')),
	CONSTRAINT "properties_status_check" CHECK("properties"."status" IN ('AVAILABLE', 'RENTED', 'SOLD')),
	CONSTRAINT "properties_price_positive_check" CHECK("properties"."price_minor" > 0),
	CONSTRAINT "properties_area_positive_check" CHECK("properties"."area_sqm" > 0),
	CONSTRAINT "properties_bedrooms_non_negative_check" CHECK("properties"."bedrooms" IS NULL OR "properties"."bedrooms" >= 0),
	CONSTRAINT "properties_bathrooms_non_negative_check" CHECK("properties"."bathrooms" IS NULL OR "properties"."bathrooms" >= 0)
);
--> statement-breakpoint
CREATE INDEX `properties_status_idx` ON `properties` (`status`);--> statement-breakpoint
CREATE INDEX `properties_city_idx` ON `properties` (`city`);--> statement-breakpoint
CREATE INDEX `properties_price_minor_idx` ON `properties` (`price_minor`);--> statement-breakpoint
CREATE INDEX `properties_created_at_idx` ON `properties` (`created_at`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "users_role_check" CHECK("users"."role" IN ('USER', 'ADMIN'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);