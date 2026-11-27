CREATE TABLE `profile_connection_milestones` (
	`id` text PRIMARY KEY NOT NULL,
	`connection_id` text NOT NULL,
	`creator_user_id` text NOT NULL,
	`kind` text NOT NULL,
	`created` integer NOT NULL,
	FOREIGN KEY (`connection_id`) REFERENCES `profile_connections`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`creator_user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `profile_connection_milestones_connection_created_idx` ON `profile_connection_milestones` (`connection_id`,`created`);--> statement-breakpoint
ALTER TABLE `profile_connections` ADD `requester_milestone_consent` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `profile_connections` ADD `recipient_milestone_consent` integer DEFAULT 0 NOT NULL;