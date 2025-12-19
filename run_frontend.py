#!/usr/bin/env python3
"""
Simple HTTP Server for Idea App Frontend
Serves the React app without needing npm/Node.js
"""

import http.server
import socketserver
import os
from pathlib import Path

PORT = 3000
FRONTEND_DIR = Path(__file__).parent / "frontend" / "public"

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(FRONTEND_DIR), **kwargs)
    
    def do_GET(self):
        # Redirect / to index.html
        if self.path == '/':
            self.path = '/index.html'
        return super().do_GET()
    
    def log_message(self, format, *args):
        print(f"[Server] {format % args}")

if __name__ == "__main__":
    os.chdir(str(FRONTEND_DIR.parent))
    
    with socketserver.TCPServer(("", PORT), MyHTTPRequestHandler) as httpd:
        print(f"🚀 Frontend Server running at http://localhost:{PORT}")
        print(f"📂 Serving files from: {FRONTEND_DIR}")
        print("Press CTRL+C to stop\n")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n✅ Server stopped")
