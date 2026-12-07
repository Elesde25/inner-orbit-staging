CREATE TABLE `guide_offerings` (
	`id` text PRIMARY KEY NOT NULL,
	`provider_id` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`category` text NOT NULL,
	`duration_minutes` integer NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`reviewer_id` text,
	`reviewed_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`provider_id`) REFERENCES `guide_providers`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "guide_offerings_status_check" CHECK("guide_offerings"."status" IN ('draft','submitted','approved','rejected','paused')),
	CONSTRAINT "guide_offerings_review_check" CHECK("guide_offerings"."status" NOT IN ('approved','rejected') OR ("guide_offerings"."reviewer_id" IS NOT NULL AND "guide_offerings"."reviewed_at" IS NOT NULL)),
	CONSTRAINT "guide_offerings_duration_check" CHECK("guide_offerings"."duration_minutes" BETWEEN 15 AND 240),
	CONSTRAINT "guide_offerings_time_check" CHECK("guide_offerings"."created_at" >= 0 AND "guide_offerings"."updated_at" >= "guide_offerings"."created_at")
);
--> statement-breakpoint
CREATE INDEX `guide_offerings_provider_status_idx` ON `guide_offerings` (`provider_id`,`status`);--> statement-breakpoint
CREATE TABLE `guide_providers` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`display_name` text NOT NULL,
	`bio` text DEFAULT '' NOT NULL,
	`credential_disclosure` text DEFAULT '' NOT NULL,
	`verification_reference` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`reviewer_id` text,
	`reviewed_at` integer,
	`review_note` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "guide_providers_status_check" CHECK("guide_providers"."status" IN ('draft','submitted','approved','rejected','suspended')),
	CONSTRAINT "guide_providers_review_check" CHECK("guide_providers"."status" NOT IN ('approved','rejected','suspended') OR ("guide_providers"."reviewer_id" IS NOT NULL AND "guide_providers"."reviewed_at" IS NOT NULL)),
	CONSTRAINT "guide_providers_time_check" CHECK("guide_providers"."created_at" >= 0 AND "guide_providers"."updated_at" >= "guide_providers"."created_at")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `guide_providers_account_unique` ON `guide_providers` (`account_id`);--> statement-breakpoint
CREATE INDEX `guide_providers_review_queue_idx` ON `guide_providers` (`status`,`updated_at`);