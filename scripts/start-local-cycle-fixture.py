"""Start only the approved local PostgreSQL harness and pinned loopback proxy; Ctrl-C cleans both."""
import argparse,hashlib,json,os,secrets,signal,subprocess,tempfile,time
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--backend',required=True);p.add_argument('--frontend-port',type=int,default=14200);p.add_argument('--backend-port',type=int,default=18081);args=p.parse_args()
backend=Path(args.backend).resolve();frontend=Path(__file__).resolve().parents[1];approved='a5eb911248adf2028d1e550ff4409e5022fe176e'
def git(*a):return subprocess.check_output(['git',*a],cwd=backend,text=True).strip()
assert git('rev-parse','HEAD')==approved and not git('status','--porcelain'),'Approved clean backend required'
work=Path(tempfile.mkdtemp(prefix='eranitor-local-fixture-'));os.chmod(work,0o700)
def private(name,obj):
 file=work/name;file.write_text(json.dumps(obj));os.chmod(file,0o600);return file
def sha(file):return hashlib.sha256(file.read_bytes()).hexdigest()
java='/usr/lib/jvm/java-21-openjdk/bin/';env=os.environ.copy();env['JAVA_HOME']=java.removesuffix('/bin/')
classpath=work/'classpath';subprocess.run(['./mvnw','-q','-Ppg-it','test-compile','dependency:build-classpath','-Dmdep.includeScope=test','-Dmdep.outputFile='+str(classpath)],cwd=backend,env=env,check=True)
assert git('rev-parse','HEAD')==approved and not git('status','--porcelain')
cp=str(backend/'target/test-classes')+':'+str(backend/'target/classes')+':'+classpath.read_text().strip()
subprocess.run([java+'javac','-proc:none','-cp',cp,'-d',str(work),str(frontend/'scripts/FrontendFixture.java')],check=True)
ready=work/'ready.json';ready.touch(mode=0o600);processes=[]
try:
 with (work/'backend.log').open('w') as log:
  app=subprocess.Popen([java+'java','-cp',str(work)+':'+cp,'com.eranitor.tcc.testinfra.FrontendFixture',str(ready),str(args.backend_port)],cwd=backend,env=env,stdout=log,stderr=subprocess.STDOUT);processes.append(app)
 for _ in range(120):
  assert app.poll() is None,'Disposable fixture failed; inspect its private log'
  if ready.stat().st_size:break
  time.sleep(1)
 else:raise RuntimeError('Disposable startup timeout')
 info=json.loads(ready.read_text());proxySource=frontend/'scripts/local-cycle-proxy.py';nonce=secrets.token_hex(24)
 config=private('proxy.json',{'dist':str(frontend/'dist/eranitor-site/browser'),'backendOrigin':f'http://127.0.0.1:{args.backend_port}','frontendPort':args.frontend_port,'nonce':nonce})
 with (work/'proxy.log').open('w') as log:
  proxy=subprocess.Popen(['python3',str(proxySource),'--config',str(config)],stdout=log,stderr=subprocess.STDOUT);processes.append(proxy)
 fixtureClass=work/'com/eranitor/tcc/testinfra/FrontendFixture.class'
 manifest=private('manifest.json',dict(info,schema=1,backendCommit=approved,backendRoot=str(backend),frontendOrigin=f'http://127.0.0.1:{args.frontend_port}',backendOrigin=f'http://127.0.0.1:{args.backend_port}',proxyPid=proxy.pid,proxySource=str(proxySource),proxySha=sha(proxySource),fixtureClass=str(fixtureClass),fixtureClassSha=sha(fixtureClass),nonce=nonce,expiresAt=int(time.time())+600))
 print('ERANITOR_FIXTURE_MANIFEST='+str(manifest),flush=True)
 def stop(*_):raise KeyboardInterrupt
 signal.signal(signal.SIGTERM,stop)
 while app.poll() is None and proxy.poll() is None:time.sleep(1)
except KeyboardInterrupt:pass
finally:
 for process in reversed(processes):
  if process.poll() is None:process.terminate()
 for process in processes:
  try:process.wait(timeout=60)
  except subprocess.TimeoutExpired:process.kill();process.wait()
