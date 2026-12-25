"""Junta el ensayo de las tres reglas en un solo HTML. No toca la web publicada.

python3 fuente/ensayos/jugadas/generar.py destino.html
"""
from pathlib import Path
import base64, re, sys
here=Path(__file__).resolve().parent
src=here.parents[1]
sys.path.insert(0,str(src))
from gemas import gemas, colecciones
read=lambda p:p.read_text(encoding='utf-8')
fonts='\n'.join(f for f in re.findall(r'@font-face\s*{[^}]+}',read(src/'android/fonts.css')) if 'Atkinson' in f)
art=''.join(gemas())+''.join(colecciones())+''.join(read(src/'olvidado'/f) for f in ('oficios.svg','faro.svg','astillero.svg'))
cave=base64.b64encode((src/'caverna.webp').read_bytes()).decode()
code='\n'.join(re.sub(r"if\(typeof module.*\n",'',read(here/f)) for f in ('reglas.js','niveles.js','pensar.js','ensayo.js'))
page=read(here/'base.html')
for mark,text in {'/*FUENTES*/':fonts,'/*CSS*/':f":root{{--cueva:url('data:image/webp;base64,{cave}')}}\n"+read(here/'ensayo.css'),'<!--ARTE-->':art,'/*JUEGO*/':code}.items():
    assert mark in page
    page=page.replace(mark,text)
target=Path(sys.argv[1]);target.parent.mkdir(parents=True,exist_ok=True)
target.write_text(page,encoding='utf-8')
print(target,len(page),'bytes')
