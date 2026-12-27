"""Compilar la prueba por defecto. La portada se publica solo con build_web.py."""
from pathlib import Path
import base64, hashlib, re, sys, json
src = Path(__file__).resolve().parent
root = src.parents[1]
sys.path.insert(0,str(src.parent))
from gemas import gemas, colecciones
def read(name): return (src/name).read_text(encoding="utf-8")
def data(name):
    return "data:image/webp;base64,"+base64.b64encode((src.parent/name).read_bytes()).decode()

def generate(web=None):
    fonts=read('../android/fonts.css')
    fonts='\n'.join(f for f in re.findall(r'@font-face\s*{[^}]+}',fonts) if 'Atkinson' in f)
    markup=read("base.html").replace("/*FUENTES*/",fonts).replace("/*CSS*/",read('valle.css')+read('historia.css')+read('oficios.css')+read('norte.css')+read('tren.css')+read('estaciones.css')+read('luna.css')+read('refugio.css')+read('faro.css')+read('astillero.css')+read('postales.css')+read('album.css')+read('escondite.css')+read('tiro.css')+read('encargo.css')+read('fuerza.css')+read('resultado.css')+read('plan.css')+read('noche.css')+read('estrellas.css')+read('hoy.css')+read('deshacer.css')+read('mesa.css')+read('ensena.css')+read('cofres.css')+read('vivo.css')+read('palabra.css')+read('mente.css')+read('golpes.css'))
    svg=''.join(gemas())+''.join(colecciones())+read('oficios.svg')+read('luna.svg')+read('faro.svg')+read('astillero.svg')+read('album.svg')
    code=read('../engine.js').split('// ENGINE END')[0]+'\n'
    code+='\n'.join(read(path) for path in ('reglas.js','efectos.js','resultado.js','noche.js','fiesta.js','estrellas.js','hoy.js','deshacer.js','mesa.js','ensena.js','cofres.js','vivo.js','musica.js','palabra.js','mente.js','golpes.js','aventura.js','fragua.js','encargo.js','bosque.js','guardian.js','norte.js','maestros.js','tren.js','estaciones.js','crater.js','cartas.js','rutas.js','espejos.js','faro.js','astillero.js','postales.js','album.js','escondite.js','tiro.js','refugio.js','plan.js','pantalla.js'))
    markup=markup.replace('<!--ARTE-->',svg).replace('/*JUEGO*/',code)
    assets=sorted(set(re.findall(r'@@([a-z0-9_./-]+\.webp)',markup)))
    # Una sola copia por paisaje, también en el HTML portátil.
    pictures={}
    for a in assets:
        assert (src.parent/a).is_file()
        name=Path(a).stem
        assert name not in pictures
        pictures[name]=a
        markup=markup.replace(f"url('@@{a}')",f"var(--img-{name})")
    assert '@@' not in markup
    background=''.join(f"--img-{name}:url('@@{a}');" for name,a in pictures.items())
    markup=markup.replace('<style>', '<style>:root{'+background+'}\n',1)
    # Las pruebas y el archivo portátil no tienen enlaces a la campaña clásica.
    markup=markup.replace('/*ACCESO_CLASICO*/',web['access'] if web else '')
    markup=markup.replace('/*ENLACES_ANTIGUOS*/',web['routes'] if web else '')
    if web:
        return markup.replace('@@','fuente/').replace('</head>',web['head']+'</head>'), ['fuente/'+a for a in assets]
    if '--archivo' in sys.argv:
        for a in assets: markup=markup.replace('@@'+a,data(a))
        target=root.parent/'Entregas'/'El-valle-olvidado.html'
        target.parent.mkdir(exist_ok=True)
        target.write_text(markup)
        print(target)
        return
    target=root/'prueba'
    target.mkdir(exist_ok=True)
    for a in assets: markup=markup.replace('@@'+a,'../fuente/'+a)
    worker=read('worker.js').replace('/*ASSETS*/',json.dumps(['../fuente/'+a for a in assets]))
    key=hashlib.sha256((markup+worker).encode())
    for a in assets:key.update((src.parent/a).read_bytes())
    (target/'index.html').write_text(markup)
    (target/'sw.js').write_text(worker.replace('__BUILD__',key.hexdigest()[:12]))
    print('Prueba',len(markup),'bytes,',len(assets),'paisajes,',key.hexdigest()[:12])
if __name__=='__main__':generate()
