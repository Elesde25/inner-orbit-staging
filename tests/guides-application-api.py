"""Exercise guide application writes against an isolated local Worker and D1."""

import hashlib
import json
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


def request(url, method="GET", data=None, origin=None):
    headers = {"Cookie": f"io_session={cookie}"}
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


with tempfile.TemporaryDirectory(prefix="io-guide-api-") as directory:
    seed = Path(directory) / "seed.sql"
    seed.write_text(
        "CREATE TABLE accounts(id TEXT PRIMARY KEY);\n"
        "CREATE TABLE sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires INTEGER NOT NULL);\n"
        f"INSERT INTO accounts VALUES ('owner');\nINSERT INTO sessions VALUES ('{token_hash}','owner',9999999999999);\n"
        + (root / "drizzle/0016_cool_carlie_cooper.sql").read_text()
        + "\n"
        + (root / "drizzle/0017_lyrical_nemesis.sql").read_text()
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
    server = subprocess.Popen(
        ["node", "--import", str(root / "scripts/sites-env.mjs"), str(wrangler),
         "dev", "--config", str(config), "--local", "--persist-to", directory,
         "--ip", "127.0.0.1", "--inspector-port", "0", "--port", str(port),
         "--var", "GUIDES_APPLICATIONS_ENABLED:true", "--var", "GUIDES_TERMS_VERSION:test-v1"],
        cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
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
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait(timeout=5)

print("Guide application Worker flow passes in isolated D1")
