from pathlib import Path

PAYLOAD = Path("/home/newidest/webTech/ask_pupkin/static/bench.html").read_bytes()
HEADERS = [
    ("Content-Type", "text/html; charset=utf-8"),
    ("Content-Length", str(len(PAYLOAD))),
]


def application(environ, start_response):
    start_response("200 OK", HEADERS)
    return [PAYLOAD]