"""Verify guide availability slots reject overlaps and mismatched offerings."""

import sqlite3
from pathlib import Path


root = Path(__file__).resolve().parents[1]
db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
db.execute("CREATE TABLE accounts(id TEXT PRIMARY KEY)")
db.executemany("INSERT INTO accounts VALUES (?)", [("owner1",), ("owner2",), ("owner3",)])
for number, name in ((16, "cool_carlie_cooper"), (17, "lyrical_nemesis"),
                     (18, "ancient_thor_girl"), (19, "tired_grey_gargoyle"),
                     (20, "late_blue_marvel"), (21, "guide_reservation_transitions"),
                     (22, "guide_slot_reservation_guard")):
    migration = (root / f"drizzle/{number:04d}_{name}.sql").read_text()
    db.executescript(migration.replace("--> statement-breakpoint", ""))

for provider, owner in (("p1", "owner1"), ("p2", "owner2"), ("p3", "owner3")):
    db.execute("""INSERT INTO guide_providers
      (id,account_id,display_name,status,reviewer_id,reviewed_at,created_at,updated_at)
      VALUES (?,?,?,?,?,?,1,1)""", (provider, owner, provider,
      "draft" if provider == "p3" else "approved",
      None if provider == "p3" else "reviewer", None if provider == "p3" else 1))
for offering, provider in (("o1", "p1"), ("o2", "p2"), ("o3", "p3")):
    db.execute("""INSERT INTO guide_offerings
      (id,provider_id,title,category,duration_minutes,status,reviewer_id,reviewed_at,created_at,updated_at)
      VALUES (?,?,?,'reflection',60,?,?,?,1,1)""", (offering, provider, offering,
      "draft" if provider == "p3" else "approved",
      None if provider == "p3" else "reviewer", None if provider == "p3" else 1))


def slot(slot_id, provider, offering, start, end, status="open"):
    db.execute("""INSERT INTO guide_availability_slots
      (id,provider_id,offering_id,starts_at,ends_at,time_zone,status,created_at,updated_at)
      VALUES (?,?,?,?,?,'America/Denver',?,1,1)""",
      (slot_id, provider, offering, start, end, status))


def rejects(action):
    try:
        action()
    except sqlite3.IntegrityError:
        return
    raise AssertionError("Unsafe slot change accepted")


hour = 3_600_000
slot("first", "p1", "o1", hour, 2 * hour)
slot("adjacent", "p1", "o1", 2 * hour, 3 * hour)
slot("other-provider", "p2", "o2", hour, 2 * hour)
rejects(lambda: slot("overlap", "p1", "o1", hour + 15 * 60_000, 2 * hour + 15 * 60_000))
rejects(lambda: slot("wrong-owner", "p1", "o2", 3 * hour, 4 * hour))
rejects(lambda: slot("wrong-duration", "p1", "o1", 3 * hour, 3 * hour + 30 * 60_000))
rejects(lambda: slot("unapproved", "p3", "o3", hour, 2 * hour))
slot("closed", "p1", "o1", hour, 2 * hour, "closed")
rejects(lambda: db.execute("UPDATE guide_availability_slots SET status='open' WHERE id='closed'"))
rejects(lambda: db.execute("UPDATE guide_availability_slots SET starts_at=? WHERE id='adjacent'", (hour + 30 * 60_000,)))
assert db.execute("SELECT count(*) FROM guide_availability_slots").fetchone()[0] == 4
print("Guide slot overlap and ownership guards pass")
