-- Custom SQL migration file, put your code below! --
CREATE TRIGGER `guide_reservations_guard_insert` BEFORE INSERT ON `guide_reservations` BEGIN
  SELECT RAISE(ABORT, 'Guide reservation must start as a hold') WHERE NEW.status <> 'held';
  SELECT RAISE(ABORT, 'Guide slot unavailable for hold') WHERE NOT EXISTS (
    SELECT 1 FROM `guide_availability_slots` AS s
    JOIN `guide_offerings` AS o ON o.id = s.offering_id AND o.provider_id = s.provider_id
    JOIN `guide_providers` AS p ON p.id = s.provider_id
    WHERE s.id = NEW.slot_id AND s.status = 'open' AND s.starts_at > NEW.created_at
      AND NEW.expires_at <= s.starts_at AND o.status = 'approved' AND p.status = 'approved'
  );
END;
--> statement-breakpoint
CREATE TRIGGER `guide_reservations_guard_update` BEFORE UPDATE ON `guide_reservations` BEGIN
  SELECT RAISE(ABORT, 'Guide reservation identity is immutable') WHERE
    NEW.id <> OLD.id OR NEW.slot_id <> OLD.slot_id OR NEW.customer_id <> OLD.customer_id
    OR NEW.customer_terms_version <> OLD.customer_terms_version
    OR NEW.terms_accepted_at <> OLD.terms_accepted_at OR NEW.expires_at <> OLD.expires_at
    OR NEW.created_at <> OLD.created_at OR NEW.updated_at < OLD.updated_at;
  SELECT RAISE(ABORT, 'Invalid guide reservation transition') WHERE NOT (
    (OLD.status = 'held' AND NEW.status IN ('held','confirmed','released','expired'))
    OR (OLD.status = 'confirmed' AND NEW.status IN ('confirmed','completed','canceled'))
    OR (OLD.status = NEW.status AND OLD.status IN ('completed','released','expired','canceled'))
  );
  SELECT RAISE(ABORT, 'Guide hold cannot carry payment evidence') WHERE
    OLD.status = 'held' AND NEW.status <> 'confirmed' AND
    (NEW.payment_provider IS NOT NULL OR NEW.payment_reference IS NOT NULL OR NEW.confirmed_at IS NOT NULL);
  SELECT RAISE(ABORT, 'Guide payment evidence is immutable') WHERE OLD.status <> 'held'
    AND (NEW.payment_provider IS NOT OLD.payment_provider
      OR NEW.payment_reference IS NOT OLD.payment_reference
      OR NEW.confirmed_at IS NOT OLD.confirmed_at);
  SELECT RAISE(ABORT, 'Guide slot unavailable for confirmation') WHERE
    OLD.status = 'held' AND NEW.status = 'confirmed' AND (
      NEW.confirmed_at >= OLD.expires_at OR NOT EXISTS (
        SELECT 1 FROM `guide_availability_slots` AS s
        JOIN `guide_offerings` AS o ON o.id = s.offering_id AND o.provider_id = s.provider_id
        JOIN `guide_providers` AS p ON p.id = s.provider_id
        WHERE s.id = OLD.slot_id AND s.status = 'open' AND s.starts_at > NEW.confirmed_at
          AND o.status = 'approved' AND p.status = 'approved'
      )
    );
END;
