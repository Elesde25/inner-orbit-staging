"""Check marketplace approval gates against the generated SQLite migration."""

import re
import sqlite3
from pathlib import Path


root = Path(__file__).resolve().parents[1]
route = (root / "app/api/guides/route.ts").read_text()
query = re.search(r"env\.DB\.prepare\(`(.*?)`\)\.all<GuideRow>", route, re.S)
assert query, "catalogue SQL not found"

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
db.execute("CREATE TABLE accounts(id TEXT PRIMARY KEY)")
db.executemany("INSERT INTO accounts VALUES (?)", [("owner1",), ("owner2",)])
migration = (root / "drizzle/0016_cool_carlie_cooper.sql").read_text()
db.executescript(migration.replace("--> statement-breakpoint", ""))
terms_migration = (root / "drizzle/0017_lyrical_nemesis.sql").read_text()
db.executescript(terms_migration.replace("--> statement-breakpoint", ""))
review_migration = (root / "drizzle/0018_ancient_thor_girl.sql").read_text()
db.executescript(review_migration.replace("--> statement-breakpoint", ""))
slots_migration = (root / "drizzle/0019_tired_grey_gargoyle.sql").read_text()
db.executescript(slots_migration.replace("--> statement-breakpoint", ""))
reservations_migration = (root / "drizzle/0020_late_blue_marvel.sql").read_text()
db.executescript(reservations_migration.replace("--> statement-breakpoint", ""))
transitions_migration = (root / "drizzle/0021_guide_reservation_transitions.sql").read_text()
db.executescript(transitions_migration.replace("--> statement-breakpoint", ""))
slot_guard_migration = (root / "drizzle/0022_guide_slot_reservation_guard.sql").read_text()
db.executescript(slot_guard_migration.replace("--> statement-breakpoint", ""))


def provider(provider_id, owner, status, reviewed):
    db.execute(
        """INSERT INTO guide_providers
           (id,account_id,display_name,status,reviewer_id,reviewed_at,created_at,updated_at)
           VALUES (?,?,?,?,?,?,1,1)""",
        (provider_id, owner, provider_id, status, "reviewer" if reviewed else None, 2 if reviewed else None),
    )


def offering(offering_id, provider_id, status, reviewed):
    db.execute(
        """INSERT INTO guide_offerings
           (id,provider_id,title,category,duration_minutes,status,reviewer_id,reviewed_at,created_at,updated_at)
           VALUES (?,?,?,'reflection',60,?,?,?,1,1)""",
        (offering_id, provider_id, offering_id, status, "reviewer" if reviewed else None, 2 if reviewed else None),
    )


provider("approved", "owner1", "approved", True)
provider("suspended", "owner2", "suspended", True)
offering("visible", "approved", "approved", True)
offering("pending", "approved", "submitted", False)
offering("hidden", "suspended", "approved", True)
assert [row[0] for row in db.execute(query.group(1))] == ["approved"]

for statement in (
    "UPDATE guide_providers SET status='approved',reviewer_id=NULL WHERE id='approved'",
    "UPDATE guide_offerings SET status='approved',reviewer_id=NULL WHERE id='visible'",
    "UPDATE guide_offerings SET duration_minutes=0 WHERE id='visible'",
):
    try:
        db.execute(statement)
    except sqlite3.IntegrityError:
        pass
    else:
        raise AssertionError(f"Unsafe change accepted: {statement}")

print("Guide catalogue approval gates pass")
