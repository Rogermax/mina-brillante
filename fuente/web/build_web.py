# Genera la web publicada (PWA) en la raíz del repo a partir de fuente/src.html. Uso: python3 fuente/web/build_web.py <versionName>
# GitHub Pages sirve la raíz de la rama main, así que tras ejecutarlo basta con commit + push a main.
import sys,re,os,shutil,subprocess,time
M=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; D=os.path.dirname(M.rstrip('/'))+'/'; VN=sys.argv[1] if len(sys.argv)>1 else time.strftime('%Y%m%d%H%M')
subprocess.run(['python3',M+'build.py'],check=True,stdout=subprocess.DEVNULL)
s=open(M+'index.html').read(); f=open(M+'android/fonts.css').read()
s=re.sub(r'<link rel="preconnect"[^>]*>\s*','',s)
s=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>','<style>'+f+'</style>',s)
head=('<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#081d23">\n'
 '<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n'
 '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">\n'
 '<script>window.MINA_WEB="'+VN+'";'
 # Trae la partida de la APK antigua (la guardaba en file://) si aquí aún no hay ninguna
 'try{var K="mina-brillante-v1";if(!localStorage.getItem(K)&&window.Android&&Android.legacySave){var v=Android.legacySave();if(v)localStorage.setItem(K,v)}}catch(e){}'
 'if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(function(){});'
 '}'
 '</script>\n')
s=s.replace('</title>','</title>\n'+head,1)
open(D+'index.html','w').write(s)
open(D+'manifest.webmanifest','w').write('''{"name":"Mina Brillante","short_name":"Mina Brillante","lang":"es","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#081d23","theme_color":"#081d23","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}''')
open(D+'sw.js','w').write('''// Mina Brillante %s. Red primero: siempre la última versión; si no hay conexión, la copia guardada.
const C='mina-%s';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
'''%(VN,VN))
from PIL import Image
im=Image.open(M+'android/icon512.png').convert('RGBA'); im.resize((512,512)).save(D+'icon-512.png'); im.resize((192,192),Image.LANCZOS).save(D+'icon-192.png')
open(D+'.nojekyll','w').write('')
print('web',VN,len(s))
