#!/usr/bin/env python3
"""Loopback-only static launcher for the local review hub and preview assets."""
from __future__ import annotations

import argparse
import ipaddress
import mimetypes
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
PREVIEW_ROOT = ROOT / "preview"


class ReviewServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


class Handler(BaseHTTPRequestHandler):
    server_version = "InnerOrbitLocalReview/1.0"

    def do_GET(self) -> None:
        peer = ipaddress.ip_address(self.client_address[0])
        host = self.headers.get("Host", "").split(":", 1)[0].strip("[]").lower()
        if not peer.is_loopback or host not in {"127.0.0.1", "localhost"}:
            self.send_error(403, "Loopback review access only")
            return

        request_path = unquote(urlsplit(self.path).path)
        owner = request_path == "/preview/commons-owner-review"
        if owner:
            target = PREVIEW_ROOT / "io-commons-forum.html"
        elif request_path in {"/", "/review", "/review/"}:
            target = ROOT / "review" / "index.html"
        elif request_path.startswith("/preview/"):
            relative = Path(request_path.removeprefix("/preview/"))
            target = (PREVIEW_ROOT / relative).resolve()
            if PREVIEW_ROOT not in target.parents:
                self.send_error(404)
                return
        elif request_path in {
            "/preview-destination.css", "/assets/celestial-panorama.webp", "/assets/threshold-gateway.webp",
            "/assets/destinations-v22/observatory.webp", "/assets/cormorant-normal-400.ttf",
            "/assets/cormorant-italic-400.ttf", "/assets/dm-sans-normal-400.ttf", "/assets/dm-sans-normal-600.ttf",
        }:
            target = ROOT / "public" / request_path.lstrip("/")
        else:
            self.send_error(404)
            return

        if not target.is_file():
            self.send_error(404)
            return
        payload = target.read_bytes()
        if target == PREVIEW_ROOT / "io-commons-forum.html":
            marker = b'<script src="io-commons-forum-demo.js"></script>'
            if marker not in payload:
                self.send_error(500, "Commons preview bootstrap marker not found")
                return
            if not owner:
                payload = re.sub(rb"<!-- OWNER REVIEW START -->.*?<!-- OWNER REVIEW END -->", b"", payload, flags=re.S)
            owner_flag = b"window.__IO_COMMONS_OWNER_REVIEW__ = true;" if owner else b""
            payload = payload.replace(marker, b"<script>window.__IO_NONPRODUCTION_PREVIEW__ = true;" + owner_flag + b"</script>" + marker, 1)
        elif target in {PREVIEW_ROOT / "io-002-033-collectible-avatar-picker.html", PREVIEW_ROOT / "io-milestone-share-cards.html"}:
            payload = payload.replace(b"<script>", b"<script>window.__IO_NONPRODUCTION_PREVIEW__ = true;</script><script>", 1)
        elif target == ROOT / "review" / "index.html":
            payload = payload.replace(b"Open Commons preview</a>", b'Open Commons preview</a> &middot; <a href="/preview/commons-owner-review">Owner tools</a>', 1)
        if target.suffix == ".html":
            footer = b'<footer class="review-footer"><a class="footer-brand" href="/review/">INNER ORBIT</a><nav aria-label="Explore destinations"><a href="/review/">Review hub</a><a href="/preview/io-commons-forum.html">Commons</a><a href="/preview/io-002-033-collectible-avatar-picker.html">Avatar picker</a></nav></footer>'
            payload = payload.replace(b"</head>", b'<link rel="stylesheet" href="/preview/review-navigation.css"></head>').replace(b"</body>", footer + b"</body>")
        content_type = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", f"{content_type}; charset=utf-8" if content_type.startswith("text/") or content_type in {"application/javascript", "application/json"} else content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, _format: str, *_args: object) -> None:
        return


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4170)
    args = parser.parse_args()
    if not 0 <= args.port <= 65535:
        parser.error("port must be between 0 and 65535")
    server = ReviewServer(("127.0.0.1", args.port), Handler)
    print(f"LOCAL_REVIEW_URL=http://127.0.0.1:{server.server_address[1]}/review/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
