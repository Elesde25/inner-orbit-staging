CREATE TABLE `profile_connection_charts` (
	`connection_id` text NOT NULL,
	`user_id` text NOT NULL,
	`placements` text NOT NULL,
	`updated` integer NOT NULL,
	PRIMARY KEY(`connection_id`, `user_id`),
	FOREIGN KEY (`connection_id`) REFERENCES `profile_connections`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
