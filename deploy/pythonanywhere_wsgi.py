# حور الورود — موقع ثابت (HTML/CSS/JS)
# النسخة السابقة (portzone) محفوظة في /home/portfifa/backups/portzone_wsgi_before_hoor.py
import mimetypes
import os

ROOT = "/home/portfifa/hoor"
mimetypes.add_type("application/manifest+json", ".webmanifest")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("font/woff2", ".woff2")


def application(environ, start_response):
    path = environ.get("PATH_INFO", "/")
    full = os.path.realpath(os.path.join(ROOT, path.lstrip("/")))
    if not full.startswith(ROOT) or not os.path.isfile(full):
        full = os.path.join(ROOT, "index.html")
    ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
    if ctype.startswith("text/") or ctype.endswith("javascript"):
        ctype += "; charset=utf-8"
    with open(full, "rb") as fh:
        body = fh.read()
    start_response("200 OK", [("Content-Type", ctype), ("Content-Length", str(len(body)))])
    return [body]
