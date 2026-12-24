# Genera la web publicada (PWA) en la raíz del repo con la aventura y la campaña clásica. Uso: python3 fuente/web/build_web.py <versionName>
# GitHub Pages sirve la raíz de la rama main, así que tras ejecutarlo basta con commit + push a main.
import sys,re,os,subprocess,time,json
import valle
M=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; D=os.path.dirname(M.rstrip('/'))+'/'; VN=sys.argv[1] if len(sys.argv)>1 else time.strftime('%Y%m%d%H%M')
sys.path.insert(0,M)
from olvidado.generar import generate
subprocess.run([sys.executable,M+'build.py'],check=True,stdout=subprocess.DEVNULL)
s=open(M+'index.html').read(); f=open(M+'android/fonts.css').read()
s=re.sub(r'<link rel="preconnect"[^>]*>\s*','',s)
s=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>','<style>'+f+'</style>',s)
def aplicacion(html, campana=False):
    # La migración antigua solo se ejecuta al entrar en la campaña habitual.
    migracion = ('try{var K="mina-brillante-v1";if(new URLSearchParams(location.search).get("ensayo")!=="1"&&!localStorage.getItem(K)&&window.Android&&Android.legacySave){var v=Android.legacySave();if(v)localStorage.setItem(K,v)}}catch(e){}'
                 if campana else '')
    head=('<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0c1028">\n'
          '<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n'
          '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">\n'
          '<script>window.MINA_WEB="'+VN+'";'+migracion+
          # La comprobación de actualización automática puede aplazarse al arrancar con una versión anterior.
          'if("serviceWorker" in navigator&&location.protocol!=="file:"){'
          'navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(async function(reg){'
          'if(reg.active&&!reg.installing&&!(await caches.match("index.html",{cacheName:"mina-"+window.MINA_WEB})))await reg.update();'
          '}).catch(function(){});}'
          '</script>\n')
    # Los enlaces internos y la comprobación de caché deben seguir en la clásica.
    html=html.replace('index.html','mina.html')
    if campana:head=head.replace('<script>', '<script>window.MINA_HOME="index.html";',1)
    return html.replace('</title>','</title>\n'+head,1)


inicio = aplicacion(valle.pagina(s,f))
campana = aplicacion(s, campana=True)
# Mismo origen y mismas claves de guardado para quienes ya jugaban en /prueba/.
entrada, fondos = generate(web={
    'head': open(M+'web/entrada.html').read().replace('__VERSION__',VN),
    'access': "!goBack&&!lab&&clasica?clasica:",
    'routes': """if(['ensayo','prueba','estilo','jefe','juego','tren'].some(key=>params.has(key)))
 location.replace('mina.html'+location.search+location.hash);
else """,
})
open(D+'mina.html','w',encoding='utf-8').write(campana)
open(D+'index.html','w',encoding='utf-8').write(entrada)
open(D+'valle.html','w',encoding='utf-8').write(inicio)
open(D+'manifest.webmanifest','w').write('''{"name":"Mina Brillante","short_name":"Mina Brillante","lang":"es","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#0c1028","theme_color":"#0c1028","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}''')
worker=open(M+'web/service-worker.js').read().replace('__VERSION__',VN)
worker=worker.replace('/*FONDOS*/[]',json.dumps(fondos))
open(D+'sw.js','w').write(worker)
from PIL import Image
im=Image.open(M+'android/icon512.png').convert('RGBA'); im.resize((512,512)).save(D+'icon-512.png'); im.resize((192,192),Image.LANCZOS).save(D+'icon-192.png')
open(D+'.nojekyll','w').write('')
print('web',VN,'aventura',len(entrada),'fondos',len(fondos),'clásica',len(campana),'valle anterior',len(inicio))
