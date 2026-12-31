"""Stress-test the staff pages with worst-case data. Development only.

    python dev/break-ui/serve.py      then open http://127.0.0.1:5050/admin.html?data=worst

Serves frontend/ as it is, but puts fixtures.js ahead of admin.html's own scripts so
its API calls are answered from fixtures. The Flask app never loads this folder,
and nothing here touches a database.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
FRONTEND = HERE.parents[1] / 'frontend'


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/admin.html':
            page = (FRONTEND / 'admin.html').read_text(encoding='utf-8')
            self.reply(page.replace('<script ', '<script src="/fixtures.js"></script>\n    <script ', 1), 'text/html')
        elif path == '/fixtures.js':
            self.reply((HERE / 'fixtures.js').read_text(encoding='utf-8'), 'text/javascript')
        else:
            super().do_GET()

    def reply(self, text, kind):
        body = text.encode()
        self.send_response(200)
        self.send_header('Content-Type', f'{kind}; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 128  # the default of 5 refuses connections when several tabs load at once


if __name__ == '__main__':
    print('http://127.0.0.1:5050/admin.html?data=worst')
    Server(('127.0.0.1', 5050), partial(Handler, directory=str(FRONTEND))).serve_forever()
