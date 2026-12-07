-- Custom SQL migration file, put your code below! --
CREATE TRIGGER `guide_slots_reservation_guard_update` BEFORE UPDATE ON `guide_availability_slots`
WHEN EXISTS (
  SELECT 1 FROM `guide_reservations` AS r
  WHERE r.slot_id = OLD.id AND r.status IN ('held','confirmed')
) AND (
  NEW.status <> OLD.status OR NEW.starts_at <> OLD.starts_at OR NEW.ends_at <> OLD.ends_at
  OR NEW.time_zone <> OLD.time_zone OR NEW.provider_id <> OLD.provider_id
  OR NEW.offering_id <> OLD.offering_id
)
BEGIN
  SELECT RAISE(ABORT, 'Guide slot has an active reservation');
END;
--> statement-breakpoint
CREATE TRIGGER `guide_slots_reservation_guard_delete` BEFORE DELETE ON `guide_availability_slots`
WHEN EXISTS (
  SELECT 1 FROM `guide_reservations` AS r
  WHERE r.slot_id = OLD.id AND r.status IN ('held','confirmed')
)
BEGIN
  SELECT RAISE(ABORT, 'Guide slot has an active reservation');
END;
