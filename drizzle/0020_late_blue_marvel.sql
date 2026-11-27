CREATE TABLE `guide_reservations` (
	`id` text PRIMARY KEY NOT NULL,
	`slot_id` text NOT NULL,
	`customer_id` text NOT NULL,
	`status` text DEFAULT 'held' NOT NULL,
	`customer_terms_version` text NOT NULL,
	`terms_accepted_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`payment_provider` text,
	`payment_reference` text,
	`confirmed_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`slot_id`) REFERENCES `guide_availability_slots`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`customer_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "guide_reservations_status_check" CHECK("guide_reservations"."status" IN ('held','confirmed','completed','released','expired','canceled')),
	CONSTRAINT "guide_reservations_terms_check" CHECK(length(trim("guide_reservations"."customer_terms_version")) BETWEEN 1 AND 80 AND "guide_reservations"."terms_accepted_at" >= 0),
	CONSTRAINT "guide_reservations_expiry_check" CHECK("guide_reservations"."expires_at" > "guide_reservations"."created_at"),
	CONSTRAINT "guide_reservations_payment_check" CHECK("guide_reservations"."status" NOT IN ('confirmed','completed') OR ("guide_reservations"."payment_provider" IS NOT NULL AND "guide_reservations"."payment_reference" IS NOT NULL AND "guide_reservations"."confirmed_at" IS NOT NULL)),
	CONSTRAINT "guide_reservations_payment_ref_check" CHECK(("guide_reservations"."payment_provider" IS NULL AND "guide_reservations"."payment_reference" IS NULL) OR ("guide_reservations"."payment_provider" IS NOT NULL AND "guide_reservations"."payment_reference" IS NOT NULL AND length("guide_reservations"."payment_provider") BETWEEN 1 AND 40 AND length("guide_reservations"."payment_reference") BETWEEN 1 AND 200)),
	CONSTRAINT "guide_reservations_confirmed_time_check" CHECK("guide_reservations"."confirmed_at" IS NULL OR "guide_reservations"."confirmed_at" >= "guide_reservations"."created_at"),
	CONSTRAINT "guide_reservations_hold_check" CHECK("guide_reservations"."status" <> 'held' OR ("guide_reservations"."payment_provider" IS NULL AND "guide_reservations"."payment_reference" IS NULL AND "guide_reservations"."confirmed_at" IS NULL)),
	CONSTRAINT "guide_reservations_time_check" CHECK("guide_reservations"."created_at" >= 0 AND "guide_reservations"."updated_at" >= "guide_reservations"."created_at")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `guide_reservations_active_slot_unique` ON `guide_reservations` (`slot_id`) WHERE status IN ('held','confirmed','completed');--> statement-breakpoint
CREATE UNIQUE INDEX `guide_reservations_payment_unique` ON `guide_reservations` (`payment_provider`,`payment_reference`);--> statement-breakpoint
CREATE INDEX `guide_reservations_customer_idx` ON `guide_reservations` (`customer_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `guide_reservations_expiry_idx` ON `guide_reservations` (`status`,`expires_at`);
