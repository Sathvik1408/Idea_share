"""
Simple HTTP server to serve React app from frontend/src files
This is a workaround when npm/Node.js is not available
"""

from http.server import SimpleHTTPRequestHandler, HTTPServer
import json
import os
from datetime import datetime

class ReactHandler(SimpleHTTPRequestHandler):
    """Handler for serving React app and mock API responses"""
    
    def do_GET(self):
        # Route / to index.html
        if self.path == '/':
            self.path = '/index.html'
        
        # Serve files from frontend directory
        if self.path.startswith('/uploads'):
            # Serve uploads
            file_path = os.path.join('..', 'backend', self.path.lstrip('/'))
            if os.path.exists(file_path):
                self.send_file(file_path)
            else:
                self.send_error(404)
            return
        
        # Serve frontend files
        if os.path.exists(self.path.lstrip('/')):
            self.send_file(self.path.lstrip('/'))
        else:
            self.send_error(404)
    
    def send_file(self, file_path):
        """Send file with appropriate content type"""
        try:
            with open(file_path, 'rb') as f:
                content = f.read()
            
            # Determine content type
            if file_path.endswith('.html'):
                content_type = 'text/html'
            elif file_path.endswith('.js'):
                content_type = 'application/javascript'
            elif file_path.endswith('.css'):
                content_type = 'text/css'
            elif file_path.endswith('.json'):
                content_type = 'application/json'
            elif file_path.endswith('.png'):
                content_type = 'image/png'
            elif file_path.endswith('.jpg'):
                content_type = 'image/jpeg'
            else:
                content_type = 'application/octet-stream'
            
            self.send_response(200)
            self.send_header('Content-type', content_type)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-length', len(content))
            self.end_headers()
            self.wfile.write(content)
        except Exception as e:
            self.send_error(500, str(e))
    
    def log_message(self, format, *args):
        """Enhanced logging"""
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {format % args}")

if __name__ == '__main__':
    # Change to frontend directory
    os.chdir('frontend')
    
    # Ensure src and public directories exist
    if not os.path.exists('src'):
        print("ERROR: src directory not found!")
        exit(1)
    if not os.path.exists('public'):
        print("ERROR: public directory not found!")
        exit(1)
    
    PORT = 3000
    server = HTTPServer(('localhost', PORT), ReactHandler)
    print(f"🚀 Frontend server running on http://localhost:{PORT}")
    print("Press CTRL+C to stop")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n✅ Server stopped")
