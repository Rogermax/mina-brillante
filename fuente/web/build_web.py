# Genera la web publicada (PWA) en la raíz del repo a partir de fuente/src.html. Uso: python3 fuente/web/build_web.py <versionName>
# GitHub Pages sirve la raíz de la rama main, así que tras ejecutarlo basta con commit + push a main.
import sys,re,os,subprocess,time
import valle
M=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; D=os.path.dirname(M.rstrip('/'))+'/'; VN=sys.argv[1] if len(sys.argv)>1 else time.strftime('%Y%m%d%H%M')
subprocess.run(['python3',M+'build.py'],check=True,stdout=subprocess.DEVNULL)
s=open(M+'index.html').read(); f=open(M+'android/fonts.css').read()
s=re.sub(r'<link rel="preconnect"[^>]*>\s*','',s)
s=re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com[^>]*>','<style>'+f+'</style>',s)
def aplicacion(html, campana=False):
    # La migración antigua solo se ejecuta al entrar en la campaña habitual.
    migracion = ('try{var K="mina-brillante-v1";if(!localStorage.getItem(K)&&window.Android&&Android.legacySave){var v=Android.legacySave();if(v)localStorage.setItem(K,v)}}catch(e){}'
                 if campana else '')
    head=('<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0c1028">\n'
          '<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n'
          '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">\n'
          '<script>window.MINA_WEB="'+VN+'";'+migracion+
          # La comprobación de actualización automática puede aplazarse al arrancar con una versión anterior.
          'if("serviceWorker" in navigator&&location.protocol!=="file:"){'
          'navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(async function(reg){'
          'if(reg.active&&!reg.installing&&!(await caches.match("mina.html",{cacheName:"mina-"+window.MINA_WEB})))await reg.update();'
          '}).catch(function(){});}'
          '</script>\n')
    return html.replace('</title>','</title>\n'+head,1)


inicio = aplicacion(valle.pagina(s,f))
campana = aplicacion(s, campana=True).replace(
    '<!--ENLACE_VALLE-->',
    '<div id="gameRoutes"><a id="goValley" href="index.html"><svg aria-hidden="true" viewBox="0 0 100 100"><use href="#em-raiz"/></svg>El valle</a>'
    '<button type="button" id="openTrain">Mi tren</button></div>')
open(D+'mina.html','w',encoding='utf-8').write(campana)
open(D+'index.html','w',encoding='utf-8').write(inicio)
open(D+'manifest.webmanifest','w').write('''{"name":"Mina Brillante","short_name":"Mina Brillante","lang":"es","start_url":"./","scope":"./","display":"standalone","orientation":"any","background_color":"#0c1028","theme_color":"#0c1028","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}''')
worker=open(M+'web/service-worker.js').read().replace('__VERSION__',VN)
open(D+'sw.js','w').write(worker)
from PIL import Image
im=Image.open(M+'android/icon512.png').convert('RGBA'); im.resize((512,512)).save(D+'icon-512.png'); im.resize((192,192),Image.LANCZOS).save(D+'icon-192.png')
open(D+'.nojekyll','w').write('')
print('web',VN,'valle',len(inicio),'campaña',len(campana))
