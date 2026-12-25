# Junta src.html + motor + niveles en fuente/index.html. Uso: python3 fuente/build.py
import json,re,os,base64
from gemas import gemas, colecciones
d=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(d+'src.html').read()
eng=open(d+'engine.js').read().split('// ENGINE END')[0]
lv=open(d+'levels.js').read().split('// LEVELS END')[0]
ex=open(d+'exgames.js').read()
mv='const MOVES='+open(d+'moves.json').read()+';'
import os
KEEP=['cls','colors','goals','map','moves','cham','bossHp','mech','st','d']
def load2(dd,k):
    f=d+f'gen2/out/{dd}_{k}.json'
    if os.path.exists(f):
        L=json.load(open(f))['L'];return {x:L[x] for x in KEEP if x in L}
    return None
stars=json.load(open(d+'stars.json'))
gl=[]
k=31
while os.path.exists(d+f'gen/out/{k}.json') or load2(0,k):
    L=load2(0,k)
    if not L:
        L0=json.load(open(d+f'gen/out/{k}.json'))['L'];L={x:L0[x] for x in ['cls','colors','goals','map','moves']};L['st']=stars[k-1]
    gl.append(L);k+=1
mv+='\nconst STARS='+json.dumps(stars)+';'
mv+='\nLEVELS.forEach((L,i)=>{if(STARS[i])L.st=STARS[i]});'
for kb in (10,20,30):
    L=load2(0,kb)
    if L: mv+=f'\nLEVELS[{kb-1}]='+json.dumps(L,separators=(',',':'))+f';MOVES[{kb-1}]={L["moves"]};'
mv+='\nLEVELS.push(...'+json.dumps(gl,separators=(',',':'))+');'
dep={}
for dd in (1,2,3):
    arr=[];k=1
    while True:
        L=load2(dd,k)
        if not L: break
        arr.append(L);k+=1
    dep[dd]=arr
mv+='\nconst DEPTH='+json.dumps(dep,separators=(',',':'))+';'
print('d0 gen',len(gl),'depths',{a:len(b) for a,b in dep.items()})

def background(var, filename):
    encoded=base64.b64encode(open(d+filename+'.webp','rb').read()).decode()
    return f'--{var}:url(data:image/webp;base64,{encoded});'

images=':root{'+''.join(background(var, file) for var,file in [
    ('cave','caverna'),('wide','panorama'),('map','mapa'),('map-wide','mapa-ancho'),
    ('sky','cielo'),('sky-wide','cielo-ancho'),('guards','guardianes'),('galleries','camino/galerias')])+'}'
mv+='\nconst CURVE='+open(d+'gen2/curva.json').read()+';'
parts = {
    '<!--PIEDRAS-->': '\n'.join([*gemas(), *colecciones()])+'\n'+open(d+'ornamentos.svg').read()+'\n'+open(d+'astros.svg').read()+'\n'+open(d+'insignias.svg').read()+'\n'+open(d+'reliquias.svg').read()+'\n'+open(d+'tren/icono.svg').read(),
    '/*SALAS*/': open(d+'salas.js').read().split('if(typeof module')[0],
    '/*CAMINO*/': open(d+'valle/viaje.js').read().split('if(typeof module')[0]+'\n'+'\n'.join(open(d+'camino/'+nombre).read() for nombre in ('avance.js','profundidad.js','retos.js','rescate.js','escudo.js','renacer.js','inicio.js','veredicto.js','poderes.js','impacto.js','temporadas.js','portada.js','aprender.js','eventos.js','paseo.js')),
    '/*CAMINO_CSS*/': open(d+'camino/portada.css').read()+open(d+'camino/ritmo.css').read()+open(d+'camino/ejercicios.css').read()+open(d+'camino/celebrar.css').read()+open(d+'camino/profundidad.css').read()+open(d+'valle/obras.css').read()+open(d+'camino/paseo.css').read()+open(d+'camino/veredicto.css').read(),
    '/*VIAJE*/': open(d+'viaje.js').read(),
    '/*SONIDO*/': open(d+'sonido.js').read(),
    '/*CUADERNO*/': open(d+'cuaderno.js').read(),
    '/*AJUSTES*/': open(d+'ajustes.js').read(),
    '/*PARTIDA*/': open(d+'partida.js').read(),
    '/*FERROCARRIL*/': '\n'.join(open(d+'tren/'+nombre).read() for nombre in ('linea.js','maquina.js','taller.js')),
    '/*TREN_CSS*/': open(d+'tren/paisaje.css').read()+'\n'+open(d+'tren/estacion.css').read(),
    '/*CAMPANA*/': open(d+'campana.js').read(),
    '/*CAMPANA_CSS*/': open(d+'campana.css').read(),
    '/*MUESTRA*/': open(d+'muestra.js').read(),
    '/*SALON*/': open(d+'salon.js').read(),
    '/*SALON_CSS*/': open(d+'salon.css').read(),
    '/*CAVERNA*/': images+open(d+'caverna.css').read()+open(d+'estilos.css').read(),
    '/*CONSTELACIONES*/': open(d+'constelaciones.js').read(),
    '/*ATLAS_CSS*/': open(d+'constelaciones.css').read(),
    '/*TALENTOS*/': open(d+'talentos.js').read().split('if(typeof module')[0],
    '/*ESTILOS*/': open(d+'estilos.js').read(),
    '/*ENGINE*/': eng,
    '/*LEVELS*/': lv,
    '/*MOVES*/': mv,
    '/*EXGAMES*/': ex,
    '/*EXPEDICION*/': open(d+'expedicion.js').read(),
    '/*MENTE_CSS*/': open(d+'expedicion.css').read(),
    '/*MOSAICO*/': open(d+'mosaico.js').read(),
    '/*MOSAICO_CSS*/': open(d+'mosaico.css').read(),
}
for a,b in parts.items():
    assert a in s; s=s.replace(a,b,1)
open(d+'index.html','w').write(s)
print(len(s))
