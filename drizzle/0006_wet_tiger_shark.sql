CREATE TABLE `profile_appeals` (
	`id` text PRIMARY KEY NOT NULL,
	`target_user_id` text NOT NULL,
	`report_id` text NOT NULL,
	`statement` text NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`reviewer_id` text,
	`reviewed_at` integer,
	`decision_note` text,
	`created` integer NOT NULL,
	FOREIGN KEY (`target_user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`report_id`) REFERENCES `profile_reports`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`reviewer_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `profile_blocks` (
	`blocker_id` text NOT NULL,
	`blocked_id` text NOT NULL,
	`created` integer NOT NULL,
	PRIMARY KEY(`blocker_id`, `blocked_id`),
	FOREIGN KEY (`blocker_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`blocked_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `profile_reports` ADD `status` text DEFAULT 'open' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile_reports` ADD `reviewer_id` text REFERENCES accounts(id) ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE `profile_reports` ADD `reviewed_at` integer;--> statement-breakpoint
ALTER TABLE `profile_reports` ADD `resolution` text;
