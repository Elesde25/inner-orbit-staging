import http.client
import pathlib
import re
import subprocess
import sys
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen

ROOT = pathlib.Path(__file__).resolve().parents[1]
LAUNCHER = ROOT / "review" / "serve-local-review.py"


class LocalReviewLauncherTest(unittest.TestCase):
    def test_loopback_launcher_serves_hub_and_gated_commons_assets(self):
        process = subprocess.Popen(
            [sys.executable, str(LAUNCHER), "--port", "0"],
            cwd=ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        try:
            ready = process.stdout.readline().strip()
            match = re.fullmatch(r"LOCAL_REVIEW_URL=http://127\.0\.0\.1:(\d+)/review/", ready)
            self.assertIsNotNone(match, ready)
            port = int(match.group(1))
            base = f"http://127.0.0.1:{port}"

            with urlopen(base + "/review/") as response:
                hub = response.read().decode()
                self.assertEqual(response.status, 200)
            self.assertIn("python3 review/serve-local-review.py", hub)
            self.assertIn('href="/preview/io-commons-forum.html"', hub)

            with urlopen(base + "/preview/io-commons-forum.html") as response:
                page = response.read().decode()
                self.assertEqual(response.status, 200)
            local_flag = "window.__IO_NONPRODUCTION_PREVIEW__ = true;"
            self.assertLess(page.index(local_flag), page.index('<script src="io-commons-forum-demo.js"></script>'))

            self.assertNotIn('id="moderation-panel"', page)
            self.assertIn('class="review-footer"', page)
            with urlopen(base + "/preview/commons-owner-review") as owner:
                owner_page = owner.read().decode()
                self.assertIn('id="moderation-panel"', owner_page)
                self.assertIn('window.__IO_COMMONS_OWNER_REVIEW__ = true;', owner_page)

            with urlopen(base + "/preview/io-002-033-collectible-avatar-picker.html") as picker:
                picker_page = picker.read().decode()
                self.assertLess(picker_page.index(local_flag), picker_page.index("(function(){"))

            with urlopen(base + "/preview/io-commons-forum-demo.js") as response:
                script = response.read().decode()
                self.assertEqual(response.status, 200)
            self.assertIn("io-commons-forum-preview-v1", script)
            self.assertIn("if (!nonproduction)", script)
            self.assertIn("Reset to demo", page)

            request = Request(base + "/review/", headers={"Host": "not-local.example"})
            with self.assertRaises(HTTPError) as denied:
                urlopen(request)
            self.assertEqual(denied.exception.code, 403)

            client = http.client.HTTPConnection("127.0.0.1", port)
            try:
                client.request("GET", "/preview/../../etc/passwd")
                self.assertEqual(client.getresponse().status, 404)
            finally:
                client.close()
        finally:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=5)
            if process.stdout:
                process.stdout.close()
            if process.stderr:
                process.stderr.close()


if __name__ == "__main__":
    unittest.main()
