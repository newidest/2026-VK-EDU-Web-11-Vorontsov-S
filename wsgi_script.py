from urllib.parse import parse_qs


def application(environ, start_response):
    method = environ.get("REQUEST_METHOD", "GET")
    query_string = environ.get("QUERY_STRING", "")
    get_params = parse_qs(query_string, keep_blank_values=True)

    post_params = {}
    if method.upper() == "POST":
        try:
            content_length = int(environ.get("CONTENT_LENGTH") or 0)
        except ValueError:
            content_length = 0

        if content_length > 0:
            raw_body = environ["wsgi.input"].read(content_length).decode("utf-8", errors="replace")
            post_params = parse_qs(raw_body, keep_blank_values=True)

    lines = [
        f"Method: {method}",
        "",
        "GET parameters:",
    ]
    if get_params:
        for key, values in get_params.items():
            lines.append(f"  {key} = {', '.join(values)}")
    else:
        lines.append("  (none)")

    lines.extend(["", "POST parameters:"])
    if post_params:
        for key, values in post_params.items():
            lines.append(f"  {key} = {', '.join(values)}")
    else:
        lines.append("  (none)")

    body = ("\n".join(lines) + "\n").encode("utf-8")
    headers = [
        ("Content-Type", "text/plain; charset=utf-8"),
        ("Content-Length", str(len(body))),
    ]
    start_response("200 OK", headers)
    return [body]