"""Check reservation exclusivity and payment evidence in dormant schema."""

import sqlite3
from pathlib import Path


root = Path(__file__).resolve().parents[1]
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
db.execute("CREATE TABLE accounts(id TEXT PRIMARY KEY)")
db.executemany("INSERT INTO accounts VALUES (?)", [("provider",), ("customer1",), ("customer2",)])
for number, name in ((16, "cool_carlie_cooper"), (17, "lyrical_nemesis"),
                     (18, "ancient_thor_girl"), (19, "tired_grey_gargoyle"),
                     (20, "late_blue_marvel"), (21, "guide_reservation_transitions"),
                     (22, "guide_slot_reservation_guard")):
    migration = (root / f"drizzle/{number:04d}_{name}.sql").read_text()
    db.executescript(migration.replace("--> statement-breakpoint", ""))

db.execute("""INSERT INTO guide_providers
  (id,account_id,display_name,status,reviewer_id,reviewed_at,created_at,updated_at)
  VALUES ('p','provider','Guide','approved','reviewer',1,1,1)""")
db.execute("""INSERT INTO guide_offerings
  (id,provider_id,title,category,duration_minutes,status,reviewer_id,reviewed_at,created_at,updated_at)
  VALUES ('o','p','Session','reflection',60,'approved','reviewer',1,1,1)""")
for slot_id, start in (("s1", 3_600_000), ("s2", 7_200_000)):
    db.execute("""INSERT INTO guide_availability_slots
      (id,provider_id,offering_id,starts_at,ends_at,time_zone,created_at,updated_at)
      VALUES (?,'p','o',?,?,'UTC',1,1)""", (slot_id, start, start + 3_600_000))


def hold(reservation_id, slot_id, customer):
    db.execute("""INSERT INTO guide_reservations
      (id,slot_id,customer_id,customer_terms_version,terms_accepted_at,expires_at,created_at,updated_at)
      VALUES (?,?,?,'test-v1',1,600000,1,1)""", (reservation_id, slot_id, customer))


def rejects(action, message=None):
    try:
        action()
    except sqlite3.IntegrityError as error:
        if message:
            assert message in str(error), error
        return
    raise AssertionError("Unsafe reservation change accepted")


hold("r1", "s1", "customer1")
rejects(lambda: hold("r2", "s1", "customer2"))
db.execute("UPDATE guide_reservations SET status='expired',updated_at=2 WHERE id='r1'")
hold("r2", "s1", "customer2")
rejects(lambda: db.execute("UPDATE guide_reservations SET status='confirmed' WHERE id='r2'"))
db.execute("""UPDATE guide_reservations SET status='confirmed',payment_provider='test',
  payment_reference='payment-1',confirmed_at=2,updated_at=2 WHERE id='r2'""")
rejects(lambda: db.execute("UPDATE guide_availability_slots SET status='closed' WHERE id='s1'"), "active reservation")
rejects(lambda: db.execute("DELETE FROM guide_availability_slots WHERE id='s1'"), "active reservation")
rejects(lambda: hold("r3", "s1", "customer1"))
hold("r3", "s2", "customer1")
rejects(lambda: db.execute("UPDATE guide_availability_slots SET starts_at=8000000 WHERE id='s2'"), "active reservation")
rejects(lambda: db.execute("UPDATE guide_availability_slots SET status='closed' WHERE id='s2'"), "active reservation")
rejects(lambda: db.execute("""UPDATE guide_reservations SET status='confirmed',
  payment_provider='test',payment_reference='payment-1',confirmed_at=2 WHERE id='r3'"""))
rejects(lambda: db.execute("UPDATE guide_reservations SET customer_terms_version='' WHERE id='r3'"))
rejects(lambda: db.execute("UPDATE guide_reservations SET status='canceled',payment_provider='test' WHERE id='r3'"))
rejects(lambda: db.execute("UPDATE guide_reservations SET status='confirmed' WHERE id='r3'"))
rejects(lambda: db.execute("UPDATE guide_reservations SET expires_at=700000 WHERE id='r3'"))
rejects(lambda: db.execute("UPDATE guide_reservations SET customer_id='customer2' WHERE id='r3'"))
rejects(lambda: db.execute("""UPDATE guide_reservations SET status='confirmed',payment_provider='test',
  payment_reference='payment-2',confirmed_at=600000 WHERE id='r3'"""))
rejects(lambda: db.execute("UPDATE guide_reservations SET status='held' WHERE id='r2'"))
rejects(lambda: db.execute("UPDATE guide_reservations SET payment_reference='changed' WHERE id='r2'"))
db.execute("UPDATE guide_reservations SET status='completed',updated_at=3 WHERE id='r2'")
rejects(lambda: db.execute("UPDATE guide_reservations SET status='canceled' WHERE id='r2'"))
db.execute("UPDATE guide_availability_slots SET status='closed',updated_at=3 WHERE id='s1'")
db.execute("UPDATE guide_reservations SET status='released',updated_at=3 WHERE id='r3'")
rejects(lambda: db.execute("UPDATE guide_reservations SET status='held' WHERE id='r3'"))
db.execute("UPDATE guide_availability_slots SET status='closed',updated_at=3 WHERE id='s2'")
rejects(lambda: hold("r4", "s2", "customer1"))
assert db.execute("SELECT count(*) FROM guide_reservations").fetchone()[0] == 3
print("Guide reservation and reserved-slot guards pass")
