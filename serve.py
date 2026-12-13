"""Optional preview server. Only serve the finished game, never the source tree."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket
import subprocess
import sys
from urllib.parse import urlsplit


class Game(BaseHTTPRequestHandler):
    def send_game(self, body):
        if urlsplit(self.path).path not in ('/', '/index.html'):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(self.server.game)))
        self.send_header('Cache-Control', 'no-cache')
        self.end_headers()
        if body:
            self.wfile.write(self.server.game)

    def do_GET(self):
        self.send_game(True)

    def do_HEAD(self):
        self.send_game(False)

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--lan', action='store_true', help='Allow access from other devices on your network')
    parser.add_argument('--port', type=int, default=8080)
    args = parser.parse_args()
    host = '0.0.0.0' if args.lan else '127.0.0.1'
    game = Path(__file__).with_name('index.html').read_bytes()
    with ThreadingHTTPServer((host, args.port), Game) as server:
        server.game = game
        port = server.server_port
        print(f'On this computer open http://localhost:{port}/')
        if args.lan:
            print('The game is available on all network interfaces. Use a trusted network.')
            try:
                names = socket.gethostbyname_ex(socket.gethostname())[2]
            except OSError:
                names = []
            addresses = [addr for addr in names if not addr.startswith('127.')]
            if sys.platform == 'darwin':
                for interface in ('en0', 'en1'):
                    ip = subprocess.run(['/usr/sbin/ipconfig', 'getifaddr', interface],
                                        capture_output=True, text=True).stdout.strip()
                    if ip and ip not in addresses:
                        addresses.append(ip)
            if not addresses:
                print(f'On your phone open http://<computer Wi-Fi address>:{port}/')
            for addr in addresses:
                print(f'On the same Wi-Fi try http://{addr}:{port}/')
        print('Press Control-C to stop.', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
