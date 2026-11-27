CREATE TABLE `guide_availability_slots` (
	`id` text PRIMARY KEY NOT NULL,
	`provider_id` text NOT NULL,
	`offering_id` text NOT NULL,
	`starts_at` integer NOT NULL,
	`ends_at` integer NOT NULL,
	`time_zone` text NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`provider_id`) REFERENCES `guide_providers`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`offering_id`) REFERENCES `guide_offerings`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "guide_slots_status_check" CHECK("guide_availability_slots"."status" IN ('open','closed')),
	CONSTRAINT "guide_slots_interval_check" CHECK("guide_availability_slots"."starts_at" >= 0 AND "guide_availability_slots"."ends_at" > "guide_availability_slots"."starts_at"),
	CONSTRAINT "guide_slots_timezone_check" CHECK(length(trim("guide_availability_slots"."time_zone")) BETWEEN 1 AND 64),
	CONSTRAINT "guide_slots_time_check" CHECK("guide_availability_slots"."created_at" >= 0 AND "guide_availability_slots"."updated_at" >= "guide_availability_slots"."created_at")
);
--> statement-breakpoint
CREATE INDEX `guide_slots_provider_time_idx` ON `guide_availability_slots` (`provider_id`,`starts_at`);--> statement-breakpoint
CREATE INDEX `guide_slots_offering_status_time_idx` ON `guide_availability_slots` (`offering_id`,`status`,`starts_at`);
--> statement-breakpoint
CREATE TRIGGER `guide_slots_guard_insert` BEFORE INSERT ON `guide_availability_slots` BEGIN
  SELECT RAISE(ABORT, 'Guide slot offering mismatch') WHERE NOT EXISTS (
    SELECT 1 FROM `guide_offerings` AS o
    WHERE o.id = NEW.offering_id AND o.provider_id = NEW.provider_id
      AND NEW.ends_at - NEW.starts_at = o.duration_minutes * 60000
      AND (NEW.status = 'closed' OR (o.status = 'approved' AND EXISTS (
        SELECT 1 FROM `guide_providers` AS p WHERE p.id = NEW.provider_id AND p.status = 'approved'
      )))
  );
  SELECT RAISE(ABORT, 'Overlapping guide slot') WHERE NEW.status = 'open' AND EXISTS (
    SELECT 1 FROM `guide_availability_slots` AS s
    WHERE s.provider_id = NEW.provider_id AND s.status = 'open'
      AND s.starts_at < NEW.ends_at AND s.ends_at > NEW.starts_at
  );
END;
--> statement-breakpoint
CREATE TRIGGER `guide_slots_guard_update` BEFORE UPDATE ON `guide_availability_slots` BEGIN
  SELECT RAISE(ABORT, 'Guide slot offering mismatch') WHERE NOT EXISTS (
    SELECT 1 FROM `guide_offerings` AS o
    WHERE o.id = NEW.offering_id AND o.provider_id = NEW.provider_id
      AND NEW.ends_at - NEW.starts_at = o.duration_minutes * 60000
      AND (NEW.status = 'closed' OR (o.status = 'approved' AND EXISTS (
        SELECT 1 FROM `guide_providers` AS p WHERE p.id = NEW.provider_id AND p.status = 'approved'
      )))
  );
  SELECT RAISE(ABORT, 'Overlapping guide slot') WHERE NEW.status = 'open' AND EXISTS (
    SELECT 1 FROM `guide_availability_slots` AS s
    WHERE s.id <> OLD.id AND s.provider_id = NEW.provider_id AND s.status = 'open'
      AND s.starts_at < NEW.ends_at AND s.ends_at > NEW.starts_at
  );
END;
