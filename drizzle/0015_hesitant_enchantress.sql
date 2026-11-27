CREATE TABLE `stardust_transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`event_type` text NOT NULL,
	`source_reference` text NOT NULL,
	`amount` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "stardust_event_type_check" CHECK("stardust_transactions"."event_type" IN ('earn','redeem')),
	CONSTRAINT "stardust_amount_direction_check" CHECK(("stardust_transactions"."event_type" = 'earn' AND "stardust_transactions"."amount" > 0) OR ("stardust_transactions"."event_type" = 'redeem' AND "stardust_transactions"."amount" < 0)),
	CONSTRAINT "stardust_reference_length_check" CHECK(length("stardust_transactions"."source_reference") BETWEEN 1 AND 200),
	CONSTRAINT "stardust_created_at_check" CHECK("stardust_transactions"."created_at" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `stardust_event_source_unique` ON `stardust_transactions` (`event_type`,`source_reference`);--> statement-breakpoint
CREATE INDEX `stardust_user_created_idx` ON `stardust_transactions` (`user_id`,`created_at`);