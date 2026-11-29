"""本地预览服务器：和 python -m http.server 一样，只是禁止浏览器缓存，改完刷新就能看到。
用法：python3 tools/devserver.py 5178 site
"""
import functools
import http.server
import sys

port = int(sys.argv[1]) if len(sys.argv) > 1 else 5178
root = sys.argv[2] if len(sys.argv) > 2 else 'site'


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


handler = functools.partial(NoCache, directory=root)
http.server.ThreadingHTTPServer(('127.0.0.1', port), handler).serve_forever()
