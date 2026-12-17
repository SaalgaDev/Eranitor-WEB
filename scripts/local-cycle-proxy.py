"""Test proxy: pinned source, explicit loopback target and private per-run proof."""
import argparse,json,os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError
p=argparse.ArgumentParser();p.add_argument('--config',required=True);args=p.parse_args()
config=json.loads(Path(args.config).read_text());root=config['dist'];target=config['backendOrigin']
u=urlsplit(target)
assert u.scheme=='http' and u.hostname=='127.0.0.1' and u.port and not u.path and not u.query and not u.fragment
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=root,**kw)
 def log_message(self,*a):pass
 def api(self):
  body=self.rfile.read(int(self.headers.get('Content-Length','0')))
  req=Request(target+self.path[4:],data=body if body else None,method=self.command,headers={k:v for k,v in self.headers.items() if k.lower() in ('authorization','content-type','idempotency-key')})
  try:r=urlopen(req,timeout=25)
  except HTTPError as e:r=e
  self.send_response(r.status);self.send_header('Content-Type',r.headers.get('Content-Type','application/json'));self.end_headers();self.wfile.write(r.read())
 def do_GET(self):
  if self.path=='/__eranitor_fixture':
   if self.headers.get('X-Fixture-Proof')!=config['nonce']:self.send_error(403);return
   self.send_response(200);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(json.dumps({'nonce':config['nonce'],'backendOrigin':target}).encode());return
  if self.path.startswith('/api/'):return self.api()
  if not (Path(root)/self.path.split('?')[0].lstrip('/')).is_file():self.path='/index.html'
  super().do_GET()
 def do_POST(self):self.api()
 def do_PUT(self):self.api()
 def do_DELETE(self):self.api()
ThreadingHTTPServer(('127.0.0.1',config['frontendPort']),Handler).serve_forever()
