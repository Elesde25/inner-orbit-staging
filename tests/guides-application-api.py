"""Exercise guide application writes against an isolated local Worker and D1."""

import hashlib
import json
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path


root = Path(__file__).resolve().parents[1]
wrangler = root / "node_modules/wrangler/bin/wrangler.js"
config = root / "dist/server/wrangler.json"
cookie = "a" * 64
token_hash = hashlib.sha256(cookie.encode()).hexdigest()
moderator_cookie = "b" * 64
moderator_hash = hashlib.sha256(moderator_cookie.encode()).hexdigest()
approved_cookie = "c" * 64
approved_hash = hashlib.sha256(approved_cookie.encode()).hexdigest()


def request(url, method="GET", data=None, origin=None, session_cookie=cookie):
    headers = {"Cookie": f"io_session={session_cookie}"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    if origin is not None:
        headers["Origin"] = origin
    payload = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(url, data=payload, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=2) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as error:
        raw = error.read().decode(errors="replace")
        try:
            return error.code, json.loads(raw)
        except json.JSONDecodeError:
            return error.code, {"raw": raw[:1000]}


def browser_dom(url):
    chrome = shutil.which("google-chrome")
    if not chrome:
        return None
    with tempfile.TemporaryDirectory(prefix="io-guide-browser-") as profile:
        result = subprocess.run(
            [chrome, "--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
             "--virtual-time-budget=2500", f"--user-data-dir={profile}", "--dump-dom", url],
            capture_output=True, text=True, timeout=35,
        )
    assert result.returncode == 0, result.stderr[-500:]
    return result.stdout


with tempfile.TemporaryDirectory(prefix="io-guide-api-") as directory:
    seed_now = int(time.time() * 1000)
    reserved_start = seed_now + 86400000
    seed = Path(directory) / "seed.sql"
    seed.write_text(
        "CREATE TABLE accounts(id TEXT PRIMARY KEY);\n"
        "CREATE TABLE sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires INTEGER NOT NULL);\n"
        f"INSERT INTO accounts VALUES ('owner'),('moderator'),('approved-owner');\n"
        f"INSERT INTO sessions VALUES ('{token_hash}','owner',9999999999999),"
        f"('{moderator_hash}','moderator',9999999999999),"
        f"('{approved_hash}','approved-owner',9999999999999);\n"
        + (root / "drizzle/0016_cool_carlie_cooper.sql").read_text()
        + "\n"
        + (root / "drizzle/0017_lyrical_nemesis.sql").read_text()
        + "\n"
        + (root / "drizzle/0018_ancient_thor_girl.sql").read_text()
        + "\n"
        + (root / "drizzle/0019_tired_grey_gargoyle.sql").read_text()
        + "\n"
        + (root / "drizzle/0020_late_blue_marvel.sql").read_text()
        + "\n"
        + (root / "drizzle/0021_guide_reservation_transitions.sql").read_text()
        + "\n"
        + (root / "drizzle/0022_guide_slot_reservation_guard.sql").read_text()
        + "\nINSERT INTO guide_providers"
        "(id,account_id,display_name,status,reviewer_id,reviewed_at,terms_version,terms_accepted_at,created_at,updated_at)"
        " VALUES ('approved-provider','approved-owner','Approved Guide','approved','moderator',2,'test-v1',2,1,2);\n"
        "INSERT INTO guide_offerings"
        "(id,provider_id,title,category,duration_minutes,status,reviewer_id,reviewed_at,created_at,updated_at)"
        " VALUES ('approved-offering','approved-provider','Sample Session','reflection',60,'approved','moderator',2,1,2);\n"
        "INSERT INTO guide_offerings"
        "(id,provider_id,title,category,duration_minutes,status,reviewer_id,reviewed_at,created_at,updated_at)"
        " VALUES ('pause-offering','approved-provider','Another Session','reflection',45,'approved','moderator',2,1,2);\n"
        "INSERT INTO guide_availability_slots"
        "(id,provider_id,offering_id,starts_at,ends_at,time_zone,created_at,updated_at)"
        " VALUES ('approved-slot','approved-provider','approved-offering',3600000,7200000,'UTC',1,2);\n"
        "INSERT INTO guide_availability_slots"
        "(id,provider_id,offering_id,starts_at,ends_at,time_zone,created_at,updated_at)"
        " VALUES ('pause-slot','approved-provider','pause-offering',7200000,9900000,'UTC',1,2);\n"
        "INSERT INTO guide_reservations"
        "(id,slot_id,customer_id,customer_terms_version,terms_accepted_at,expires_at,created_at,updated_at)"
        " VALUES ('test-hold','approved-slot','owner','test-v1',1,600000,1,1);\n"
        "INSERT INTO guide_availability_slots"
        "(id,provider_id,offering_id,starts_at,ends_at,time_zone,created_at,updated_at)"
        f" VALUES ('reserved-future','approved-provider','approved-offering',{reserved_start},{reserved_start + 3600000},'UTC',{seed_now},{seed_now});\n"
        "INSERT INTO guide_reservations"
        "(id,slot_id,customer_id,customer_terms_version,terms_accepted_at,expires_at,created_at,updated_at)"
        f" VALUES ('future-hold','reserved-future','owner','test-v1',{seed_now},{seed_now + 600000},{seed_now},{seed_now});\n"
        "INSERT INTO guide_availability_slots"
        "(id,provider_id,offering_id,starts_at,ends_at,time_zone,created_at,updated_at)"
        f" VALUES ('stale-hold-slot','approved-provider','approved-offering',{reserved_start + 7 * 86400000},{reserved_start + 7 * 86400000 + 3600000},'UTC',{seed_now},{seed_now});\n"
        "INSERT INTO guide_reservations"
        "(id,slot_id,customer_id,customer_terms_version,terms_accepted_at,expires_at,created_at,updated_at)"
        f" VALUES ('stale-hold','stale-hold-slot','owner','test-v1',{seed_now - 1200000},{seed_now - 600000},{seed_now - 1200000},{seed_now - 1200000});\n"
        "INSERT INTO guide_availability_slots"
        "(id,provider_id,offering_id,starts_at,ends_at,time_zone,created_at,updated_at)"
        f" VALUES ('pause-stale-slot','approved-provider','pause-offering',{reserved_start + 10 * 86400000},{reserved_start + 10 * 86400000 + 2700000},'UTC',{seed_now},{seed_now});\n"
        "INSERT INTO guide_reservations"
        "(id,slot_id,customer_id,customer_terms_version,terms_accepted_at,expires_at,created_at,updated_at)"
        f" VALUES ('pause-stale-hold','pause-stale-slot','owner','test-v1',{seed_now - 1200000},{seed_now - 600000},{seed_now - 1200000},{seed_now - 1200000});\n"
        "INSERT INTO guide_availability_slots"
        "(id,provider_id,offering_id,starts_at,ends_at,time_zone,created_at,updated_at)"
        f" VALUES ('suspend-stale-slot','approved-provider','approved-offering',{reserved_start + 11 * 86400000},{reserved_start + 11 * 86400000 + 3600000},'UTC',{seed_now},{seed_now});\n"
        "INSERT INTO guide_reservations"
        "(id,slot_id,customer_id,customer_terms_version,terms_accepted_at,expires_at,created_at,updated_at)"
        f" VALUES ('suspend-stale-hold','suspend-stale-slot','owner','test-v1',{seed_now - 1200000},{seed_now - 600000},{seed_now - 1200000},{seed_now - 1200000});\n"
    )
    prepared = subprocess.run(
        ["node", str(wrangler), "d1", "execute", "site-creator-d1", "--local", "--yes",
         "--config", str(config), "--persist-to", directory, "--file", str(seed)],
        cwd=root, capture_output=True, text=True, timeout=30,
    )
    assert prepared.returncode == 0, prepared.stderr or prepared.stdout

    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    worker_log = open(Path(directory) / "worker.log", "w+", encoding="utf-8")
    server = subprocess.Popen(
        ["node", "--import", str(root / "scripts/sites-env.mjs"), str(wrangler),
         "dev", "--config", str(config), "--local", "--persist-to", directory,
         "--ip", "127.0.0.1", "--inspector-port", "0", "--port", str(port),
         "--var", "GUIDES_APPLICATIONS_ENABLED:true", "--var", "GUIDES_TERMS_VERSION:test-v1",
         "--var", "GUIDES_REVIEW_ENABLED:true", "--var", "IO_MODERATOR_ACCOUNT_IDS:moderator",
         "--var", "GUIDES_MARKETPLACE_ENABLED:true", "--var", "GUIDES_ALLOWED_CATEGORIES:reflection",
         "--var", "GUIDES_SCHEDULING_ENABLED:true", "--var", "GUIDES_MIN_LEAD_MINUTES:0",
         "--var", "GUIDES_MAX_HORIZON_DAYS:30", "--var", "GUIDES_SLOT_BUFFER_MINUTES:0"],
        cwd=root, stdout=worker_log, stderr=subprocess.STDOUT,
    )
    try:
        url = f"http://127.0.0.1:{port}/api/guides/application"
        for _ in range(50):
            if server.poll() is not None:
                raise AssertionError("Local Worker exited before the API became ready")
            try:
                status, body = request(url)
                break
            except urllib.error.URLError:
                time.sleep(0.2)
        else:
            raise AssertionError("Local Worker did not become ready")
        assert (status, body) == (200, {"application": None}), (status, body)
        time.sleep(1)

        data = {
            "displayName": "Sample Guide",
            "bio": "A description long enough for the submission check.",
            "credentialDisclosure": "No formal credential claimed.",
            "termsVersion": "test-v1",
            "acceptedTerms": True,
            "action": "submit",
        }
        assert request(url, "POST", data, "http://invalid.example")[0] == 403
        status, body = request(url, "POST", {**data, "termsVersion": "old"}, f"http://127.0.0.1:{port}")
        assert status == 400, (status, body)
        status, body = request(url, "POST", data, f"http://127.0.0.1:{port}")
        assert status == 201 and body["status"] == "submitted", (status, body)
        status, body = request(url)
        assert status == 200 and body["application"]["status"] == "submitted", (status, body)
        assert body["application"]["terms_version"] == "test-v1", body
        assert body["application"]["terms_accepted_at"] > 0, body
        assert request(url, "POST", data, f"http://127.0.0.1:{port}")[0] == 409

        offerings_url = f"http://127.0.0.1:{port}/api/guides/offerings"
        status, own_offerings = request(offerings_url)
        assert status == 200 and own_offerings["offerings"] == [], (status, own_offerings)
        offering = {
            "title": "Reflective Session",
            "description": "A guided reflective conversation with time for questions and next steps.",
            "category": "reflection",
            "durationMinutes": 60,
            "action": "submit",
        }
        assert request(offerings_url, "POST", {**offering, "category": "unapproved"}, f"http://127.0.0.1:{port}")[0] == 403
        status, saved_offering = request(offerings_url, "POST", offering, f"http://127.0.0.1:{port}")
        assert status == 201 and saved_offering["status"] == "submitted", (status, saved_offering)
        assert request(offerings_url, "POST", {**offering, "offeringId": saved_offering["offeringId"]}, f"http://127.0.0.1:{port}")[0] == 409

        catalog_url = f"http://127.0.0.1:{port}/api/guides"
        status, catalog = request(catalog_url)
        assert status == 200 and len(catalog["guides"]) == 2, (status, catalog)
        availability_url = f"http://127.0.0.1:{port}/api/guides/availability"
        status, availability = request(availability_url)
        assert status == 200 and {slot["id"] for slot in availability["slots"]} == {
            "stale-hold-slot", "pause-stale-slot", "suspend-stale-slot"}, (status, availability)
        page = browser_dom(f"http://127.0.0.1:{port}/#guides")
        if page is not None:
            assert 'class="guide-listings"' in page and "Approved Guide" in page

        slots_url = f"http://127.0.0.1:{port}/api/guides/slots"
        assert request(slots_url)[0] == 403
        status, own_slots = request(slots_url, session_cookie=approved_cookie)
        assert status == 200 and len(own_slots["slots"]) == 4, (status, own_slots)
        assert next(slot for slot in own_slots["slots"] if slot["id"] == "reserved-future")["reservation_status"] == "held", own_slots
        assert next(slot for slot in own_slots["slots"] if slot["id"] == "stale-hold-slot")["reservation_status"] is None, own_slots
        status, close_hold = request(slots_url, "POST", {"action": "close", "slotId": "reserved-future"},
                                     f"http://127.0.0.1:{port}", approved_cookie)
        assert status == 409, (status, close_hold)
        status, stale_close = request(slots_url, "POST", {"action": "close", "slotId": "stale-hold-slot"},
                                      f"http://127.0.0.1:{port}", approved_cookie)
        assert (status, stale_close.get("status")) == (200, "closed"), (status, stale_close)
        future = reserved_start + 3600000
        new_slot = {"action": "create", "offeringId": "approved-offering", "startsAt": future, "timeZone": "America/Denver"}
        assert request(slots_url, "POST", {**new_slot, "timeZone": "bad/time-zone"}, f"http://127.0.0.1:{port}", approved_cookie)[0] == 400
        status, created_slot = request(slots_url, "POST", new_slot, f"http://127.0.0.1:{port}", approved_cookie)
        assert status == 201 and created_slot["status"] == "open", (status, created_slot)
        status, availability = request(availability_url)
        assert status == 200 and len(availability["slots"]) == 3, (status, availability)
        assert availability["slots"][0]["offeringId"] == "approved-offering", availability
        page = browser_dom(f"http://127.0.0.1:{port}/#guides")
        if page is not None:
            assert "Preview times · booking closed" in page and "Guide time:" in page
        assert request(slots_url, "POST", new_slot, f"http://127.0.0.1:{port}", approved_cookie)[0] == 409
        adjacent = {**new_slot, "startsAt": future + 3600000}
        status, adjacent_slot = request(slots_url, "POST", adjacent, f"http://127.0.0.1:{port}", approved_cookie)
        assert status == 201, (status, adjacent_slot)
        status, closed_slot = request(slots_url, "POST", {"action": "close", "slotId": adjacent_slot["slotId"]}, f"http://127.0.0.1:{port}", approved_cookie)
        assert (status, closed_slot["status"]) == (200, "closed"), (status, closed_slot)
        provider_browser = subprocess.run(
            ["node", str(root / "tests/guide-provider-browser.mjs"), f"http://127.0.0.1:{port}/#guides",
             approved_cookie, str(Path(directory) / "desktop.png"), "1280", "exercise"],
            cwd=root, capture_output=True, text=True, timeout=35,
        )
        assert provider_browser.returncode == 0, provider_browser.stderr[-1000:]
        provider_panel = json.loads(provider_browser.stdout)
        assert "Your guide schedule" in provider_panel["text"] and "held reservation" in provider_panel["text"], provider_panel
        assert provider_panel["closeButtons"] == 3, provider_panel
        assert provider_panel["createdAndClosed"] is True, provider_panel
        assert provider_panel["scrollWidth"] <= provider_panel["viewportWidth"] + 1, provider_panel
        mobile_browser = subprocess.run(
            ["node", str(root / "tests/guide-provider-browser.mjs"), f"http://127.0.0.1:{port}/#guides",
             approved_cookie, str(Path(directory) / "mobile.png"), "390"],
            cwd=root, capture_output=True, text=True, timeout=35,
        )
        assert mobile_browser.returncode == 0, mobile_browser.stderr[-1000:]
        mobile_panel = json.loads(mobile_browser.stdout)
        assert mobile_panel["viewportWidth"] == 390 and mobile_panel["scrollWidth"] <= 391, mobile_panel
        assert mobile_panel["footerHeight"] <= 80, mobile_panel
        assert "held reservation" in mobile_panel["text"], mobile_panel
        status, availability = request(availability_url)
        assert status == 200 and len(availability["slots"]) == 3, (status, availability)

        review_url = f"http://127.0.0.1:{port}/api/guides/review-queue"
        assert request(review_url)[0] == 403
        status, queue = request(review_url, session_cookie=moderator_cookie)
        assert status == 200 and len(queue["providers"]) == 1 and len(queue["offerings"]) == 1, (status, queue)
        offering_decision = {"offeringId": saved_offering["offeringId"], "decision": "rejectOffering", "note": "Service description needs clearer scope."}
        status, result = request(review_url, "POST", offering_decision, f"http://127.0.0.1:{port}", moderator_cookie)
        if status == 503 and "worker restarted mid-request" in result.get("raw", ""):
            _, current = request(offerings_url)
            if current["offerings"][0]["status"] == "submitted":
                status, result = request(review_url, "POST", offering_decision, f"http://127.0.0.1:{port}", moderator_cookie)
            else:
                status, result = 200, {"status": current["offerings"][0]["status"]}
        assert (status, result.get("status")) == (200, "rejected"), (status, result)
        status, result = request(offerings_url, "POST", {**offering, "offeringId": saved_offering["offeringId"]}, f"http://127.0.0.1:{port}")
        assert (status, result.get("status")) == (200, "submitted"), (status, result)
        provider_id = queue["providers"][0]["id"]
        decision = {"providerId": provider_id, "decision": "reject", "note": "Qualification details need clarification."}
        assert request(review_url, "POST", decision, "http://invalid.example", moderator_cookie)[0] == 403
        time.sleep(1)
        status, result = request(review_url, "POST", decision, f"http://127.0.0.1:{port}", moderator_cookie)
        if status == 503 and "worker restarted mid-request" in result.get("raw", ""):
            current_status, current = request(url)
            assert current_status == 200, (current_status, current)
            if current["application"]["status"] == "submitted":
                status, result = request(review_url, "POST", decision, f"http://127.0.0.1:{port}", moderator_cookie)
        assert (status, result.get("status")) == (200, "rejected"), (status, result)
        assert request(review_url, "POST", decision, f"http://127.0.0.1:{port}", moderator_cookie)[0] == 409
        status, body = request(url)
        assert body["application"]["status"] == "rejected", (status, body)
        status, queue = request(review_url, session_cookie=moderator_cookie)
        assert status == 200 and queue["offerings"] == [], (status, queue)
        status, body = request(url, "POST", data, f"http://127.0.0.1:{port}")
        assert (status, body["status"]) == (200, "submitted"), (status, body)
        status, own_offerings = request(offerings_url)
        assert status == 200 and own_offerings["offerings"][0]["status"] == "rejected", (status, own_offerings)

        pause_decision = {"offeringId": "pause-offering", "decision": "pauseOffering", "note": "Service detail needs additional review."}
        status, result = request(review_url, "POST", pause_decision, f"http://127.0.0.1:{port}", moderator_cookie)
        if status == 503 and "worker restarted mid-request" in result.get("raw", ""):
            _, current = request(offerings_url, session_cookie=approved_cookie)
            current_status = next(row["status"] for row in current["offerings"] if row["id"] == "pause-offering")
            if current_status == "approved":
                status, result = request(review_url, "POST", pause_decision, f"http://127.0.0.1:{port}", moderator_cookie)
            else:
                status, result = 200, {"status": current_status}
        assert (status, result.get("status")) == (200, "paused"), (status, result)
        status, availability = request(availability_url)
        assert status == 200 and {slot["id"] for slot in availability["slots"]} == {
            created_slot["slotId"], "suspend-stale-slot"}, (status, availability)
        status, catalog = request(catalog_url)
        assert status == 200 and len(catalog["guides"]) == 1, (status, catalog)

        suspension = {"providerId": "approved-provider", "decision": "suspend", "note": "Provider listing requires further review."}
        status, result = request(review_url, "POST", suspension, f"http://127.0.0.1:{port}", moderator_cookie)
        if status == 503 and "worker restarted mid-request" in result.get("raw", ""):
            current_status, current = request(url, session_cookie=approved_cookie)
            assert current_status == 200, (current_status, current)
            if current["application"]["status"] == "approved":
                status, result = request(review_url, "POST", suspension, f"http://127.0.0.1:{port}", moderator_cookie)
        assert (status, result.get("status")) == (200, "suspended"), (status, result)
        status, catalog = request(catalog_url)
        assert status == 200 and catalog["guides"] == [], (status, catalog)
        status, availability = request(availability_url)
        assert status == 200 and availability["slots"] == [], (status, availability)
        status, paused = request(offerings_url, session_cookie=approved_cookie)
        assert status == 403, (status, paused)
        page = browser_dom(f"http://127.0.0.1:{port}/#guides")
        if page is not None:
            assert 'class="guide-listings"' not in page and "No approved guide profiles are available yet" in page
    except Exception:
        worker_log.flush()
        print((Path(directory) / "worker.log").read_text()[-5000:])
        raise
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait(timeout=5)
        worker_log.close()

    slots = subprocess.run(
        ["node", str(wrangler), "d1", "execute", "site-creator-d1", "--local", "--yes", "--json",
         "--config", str(config), "--persist-to", directory,
         "--command", "SELECT id,status FROM guide_availability_slots ORDER BY id"],
        cwd=root, capture_output=True, text=True, timeout=30,
    )
    assert slots.returncode == 0, slots.stderr or slots.stdout
    rows = json.loads(slots.stdout)[0]["results"]
    assert all(row["status"] == "open" for row in rows
               if row["id"] == "reserved-future"), rows
    assert all(row["status"] == "closed" for row in rows
               if row["id"] != "reserved-future"), rows
    assert len(rows) == 9, rows
    assert next(row for row in rows if row["id"] == "stale-hold-slot")["status"] == "closed", rows
    assert next(row for row in rows if row["id"] == "pause-stale-slot")["status"] == "closed", rows
    assert next(row for row in rows if row["id"] == "suspend-stale-slot")["status"] == "closed", rows
    stale = subprocess.run(
        ["node", str(wrangler), "d1", "execute", "site-creator-d1", "--local", "--yes", "--json",
         "--config", str(config), "--persist-to", directory,
         "--command", "SELECT id,status FROM guide_reservations WHERE id IN ('stale-hold','pause-stale-hold','suspend-stale-hold') ORDER BY id"],
        cwd=root, capture_output=True, text=True, timeout=30,
    )
    assert stale.returncode == 0, stale.stderr or stale.stdout
    assert json.loads(stale.stdout)[0]["results"] == [
        {"id": "pause-stale-hold", "status": "expired"},
        {"id": "stale-hold", "status": "expired"},
        {"id": "suspend-stale-hold", "status": "expired"},
    ], stale.stdout

print("Guide application and review Worker flows pass in isolated D1")
