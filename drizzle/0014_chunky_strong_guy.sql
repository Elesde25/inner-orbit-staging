CREATE TABLE `commerce_entitlements` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`entitlement_key` text NOT NULL,
	`source` text NOT NULL,
	`source_reference` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`granted_at` integer NOT NULL,
	`expires_at` integer,
	`revoked_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "commerce_entitlements_source_check" CHECK("commerce_entitlements"."source" IN ('purchase','reward','sponsor')),
	CONSTRAINT "commerce_entitlements_status_check" CHECK("commerce_entitlements"."status" IN ('active','revoked')),
	CONSTRAINT "commerce_entitlements_lifecycle_check" CHECK(("commerce_entitlements"."status" = 'active' AND "commerce_entitlements"."revoked_at" IS NULL) OR ("commerce_entitlements"."status" = 'revoked' AND "commerce_entitlements"."revoked_at" IS NOT NULL)),
	CONSTRAINT "commerce_entitlements_expiry_check" CHECK("commerce_entitlements"."expires_at" IS NULL OR "commerce_entitlements"."expires_at" > "commerce_entitlements"."granted_at")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `commerce_entitlements_source_reference_unique` ON `commerce_entitlements` (`source`,`source_reference`,`entitlement_key`);--> statement-breakpoint
CREATE INDEX `commerce_entitlements_user_status_expiry_idx` ON `commerce_entitlements` (`user_id`,`status`,`expires_at`);