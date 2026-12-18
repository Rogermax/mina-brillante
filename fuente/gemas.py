"""Facetado vectorial de cinco piedras. Cada talla conserva una silueta distinta."""
from math import cos, sin, pi

# Un filete continuo envuelve las facetas. Curvas cuadráticas para las tallas
# geométricas y arcos largos para los tres vértices más pronunciados.
def contorno(k, points):
    if k==1:
        return 'M5 50A45 45 0 1 1 95 50A45 45 0 1 1 5 50Z'
    if k==3:
        return ('M37 16Q50 -2 63 16Q81 42 92 70Q100 88 80 90'
                'Q50 93 20 90Q0 88 8 70Q19 42 37 16Z')
    if k==4:
        return ('M36 10Q50 -2 64 10Q77 21 89 37Q98 50 89 63'
                'Q77 79 64 90Q50 102 36 90Q23 79 11 63Q2 50 11 37Q23 21 36 10Z')
    poly=[tuple(map(float,p.split(','))) for p in points.split()]
    def at(p,q,t):
        return ' '.join(f'{a+(b-a)*t:.1f}' for a,b in zip(p,q))
    path=''
    for i,pt in enumerate(poly):
        r=.36 if k==0 else .30
        path+=('L' if i else 'M')+at(pt,poly[i-1],r)
        path+='Q'+at(pt,pt,0)+' '+at(pt,poly[(i+1)%len(poly)],r)
    return path+'Z'

def gemas():
    tallas = [
        ('50,4 91,27 91,73 50,96 9,73 9,27', '#ffb8a8 #ff5255 #ed1d39 #a20529 #570a24'),
        (' '.join(f'{50+45*cos(i*pi/7):.1f},{50+45*sin(i*pi/7):.1f}' for i in range(14)), '#b6faff #42c8ff #167afa #1444b0 #101c6c'),
        ('26,7 74,7 93,26 93,74 74,93 26,93 7,74 7,26', '#bcffdd #49faae #11c874 #00855e #014436'),
        ('50,-10 112,98 -12,98', '#fff6b8 #ffdb51 #ffac0e #dc6401 #833b04'),
        ('50,-5 102,50 50,105 -2,50', '#f9d5ff #e998ff #b258f7 #8227bd #3b1474')
    ]
    for k,(points,colors) in enumerate(tallas):
        outline=[tuple(map(float,p.split(','))) for p in points.split()]
        c=colors.split()
        path=contorno(k,points)
        yield f'<path id="perfil{k}" d="{path}"/><clipPath id="borde{k}"><path d="{path}"/></clipPath>'
        center=50,60 if k==3 else 50
        def inset(pt,f):
            return ','.join(str(round(a*f+b*(1-f),1)) for a,b in zip(pt,center))
        def poly(coords,fill):
            return f'<polygon points="{" ".join(coords)}" fill="{fill}"/>'
        yield f'<linearGradient id="cut{k}" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="{c[0]}"/><stop offset=".18" stop-color="{c[1]}"/><stop offset=".6" stop-color="{c[2]}"/><stop offset="1" stop-color="{c[3]}"/></linearGradient>'
        yield f'<symbol id="cobre-g{k}" viewBox="0 0 100 100"><use href="#perfil{k}" fill="{c[3]}" stroke="{c[0]}" stroke-width="3"/><g clip-path="url(#borde{k})">'
        outer=points.split()
        inner=[inset(pt,.59) for pt in outline]
        for j,(x,y) in enumerate(outline):
            i=j-1
            lit=(x+outline[i][0]+1.45*(y+outline[i][1]))<235
            mid=inset(tuple((a+b)/2 for a,b in zip(outline[i],outline[j])),.81)
            yield poly([outer[i],outer[j],mid],c[0 if lit else 4])
            yield poly([outer[i],inner[i],mid],c[1 if lit else 3])
            yield poly([outer[j],inner[j],mid],c[2 if lit else 1])
            yield poly([inner[i],inner[j],mid],c[0 if not lit and j%2 else 2 if not lit else 1])
        yield f'<use href="#perfil{k}" transform="translate(50 {center[1]}) scale(.64) translate(-50 -{center[1]})" fill="url(#cut{k})" stroke="white" stroke-opacity=".5" stroke-width="2.4"/>'
        yield f'<use href="#perfil{k}" fill="url(#luzSuave)"/></g></symbol>'
        yield from cristal(k,points)

# Colores propios del cristal: destello, cara clara, cuerpo, fondo y corte profundo.
_CRISTALES = [
    ('#ffe7df','#ff9491','#ff304a','#b5092a','#590827'),
    ('#e1fcff','#83e6ff','#1a9aff','#1146c1','#071959'),
    ('#e2fff4','#87ffd0','#1be699','#00915f','#004334'),
    ('#fffce2','#ffec85','#ffbc24','#e16a04','#873000'),
    ('#fdeaff','#e9b5ff','#b975ff','#7115c0','#380966')
]

# Trazados interiores de la talla, dentro de la mesa de cada piedra.
_GRABADOS = [
    # Un sol de ocho rayos.
    'M50 39a11 11 0 1 1 0 22 11 11 0 0 1 0-22Z' +
    ''.join(f'M{50+23*cos(a):.2f} {50+23*sin(a):.2f} '
            f'L{50+15*cos(a-.22):.2f} {50+15*sin(a-.22):.2f} '
            f'L{50+15*cos(a+.22):.2f} {50+15*sin(a+.22):.2f}Z'
            for a in (i*pi/4 for i in range(8))),
    # Media luna y estrella polar.
    'M55 29A21 21 0 1 0 70 60A18 18 0 0 1 55 29ZM62 35 64.5 42 71 44 64.5 46.5 62 53 59.5 46.5 53 44 59.5 42Z',
    # Dos hemisferios y el anillo de Saturno.
    'M34 45A16.76 16.76 0 0 1 66 45Q50 49 34 45Z'
    'M35 57A16.55 16.55 0 0 0 65 57Q50 59 35 57Z'
    'M32 45C20 47 20 55 50 55S80 47 68 45C74 47 67 49.7 50 49.7S26 47 32 45Z',
    # Estrella de cinco puntas.
    'M50 43 54.3 54.5 66 55.5 57.3 63 60 74 50 68 40 74 42.7 63 34 55.5 45.7 54.5Z',
    # Cometa.
    'M35 55Q36 51 40 47L56 30 51 43 65 36 56 50 67 47 53 62A10.5 10.5 0 0 1 35 55Z'
]

def cristal(k,points):
    """Facetas exteriores y grabado bajo la superficie. No requiere filtros SVG."""
    ice,light,base,shade,deep=_CRISTALES[k]
    cy=60 if k==3 else 50
    outer=[tuple(map(float,p.split(','))) for p in points.split()]
    def inset(p,f):
        return f'{50+(p[0]-50)*f:.2f},{cy+(p[1]-cy)*f:.2f}'
    def gradient(name,stops):
        colors=''.join(f'<stop offset="{offset}" stop-color="{color}"/>' for offset,color in stops)
        return f'<linearGradient id="{name}{k}" x1=".25" y1="0" x2=".7" y2="1">{colors}</linearGradient>'
    yield gradient('mesa',[(0,light),(.42,base),(.88,shade),(1,base)])
    yield gradient('hueco',[(0,deep),(.67,shade),(1,base)])
    tilt=' transform="rotate(-28 50 50)"' if k==2 else ''
    yield f'<path id="incision{k}" d="{_GRABADOS[k]}"{tilt}/>'
    yield f'<symbol id="cielo-g{k}" viewBox="0 0 100 100">'
    yield f'<use href="#perfil{k}" fill="{shade}" stroke="url(#metal)" stroke-width="4"/>'
    yield f'<g clip-path="url(#borde{k})"><use href="#perfil{k}" fill="url(#mesa{k})"/><g opacity=".78">'
    # La luz de la corona rebota en las caras opuestas.
    inner=[inset(pt,.66) for pt in outer]
    for j,p in enumerate(outer):
        q=outer[j-1]
        a,b=inset(q,.98),inset(p,.98)
        c,d=inner[j],inner[j-1]
        mid=inset(tuple((x+y)/2 for x,y in zip(p,q)),.81)
        amount=(p[0]+q[0]+1.5*(p[1]+q[1]))/2
        if amount<85: colors=[ice,light,base,light]
        elif amount<128: colors=[light,base,shade,ice]
        elif amount<170: colors=[shade,deep,base,light]
        else: colors=[deep,shade,light,base]
        for (u,v),color in zip([(a,b),(b,c),(c,d),(d,a)],colors):
            yield f'<polygon points="{u} {v} {mid}" fill="{color}"/>'
    center=f'translate(50 {cy}) scale(.715) translate(-50 -{cy})'
    yield f'</g><use href="#perfil{k}" transform="{center}" fill="url(#mesa{k})" stroke="{ice}" stroke-width="2.3" stroke-opacity=".64"/>'
    # El borde inferior recibe luz, el superior queda en sombra.
    yield f'<use href="#incision{k}" x=".8" y="2.9" fill="{ice}" opacity=".84"/>'
    yield f'<use href="#incision{k}" fill="{deep}" opacity=".94"/>'
    yield f'<use href="#incision{k}" y="1.45" fill="url(#hueco{k})"/>'
    yield f'<use href="#perfil{k}" transform="{center}" fill="url(#reflejoEstelar)"/>'
    yield f'<use href="#perfil{k}" fill="url(#luzSuave)" stroke="{light}" stroke-width="3.6" stroke-opacity=".68"/></g></symbol>'


def colecciones():
    """Tres juegos de fichas. Las referencias públicas s-g0…4 se mantienen."""
    minerales = [
        ('#e45538','#ae2828','#671921','#fff1ce'),
        ('#3187b2','#1b528e','#0f355d','#eafaff'),
        ('#38936e','#0c694f','#0a4337','#ffefbc'),
        ('#ffde72','#eaa535','#915016','#60380d'),
        ('#a269b6','#714797','#492369','#f5e6ff')
    ]
    # Rosa de los vientos, oleaje, conífera, cordillera, pluma.
    sellos = [
        '<path d="M50 17 58 42 79 50 58 58 50 83 42 58 21 50 42 42Z"/><circle cx="50" cy="50" r="6" fill="#a52b23"/>',
        '<path d="M20 42q10-11 20-2t20 0 20 0M20 60q10-11 20-2t20 0 20 0" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
        '<path d="m50 17 19 25h-9l13 16H62l15 13H55V82H45V71H23l15-13H27l13-16h-9Z"/>',
        '<path d="m24 74 24-37 14 21 4-5 13 21Zm23-22-9 13 11-2 7 3Z" fill-rule="evenodd"/>',
        '<path d="M35 64Q20 36 66 23Q80 66 40 68L32 78 28 73 58 35Z"/>'
    ]
    yield ('<linearGradient id="reflejoEstelar" x1=".3" y1="0" x2=".73" y2="1">'
           '<stop stop-color="#fff" stop-opacity=".38"/><stop offset=".39" stop-color="#fff" stop-opacity=".10"/>'
           '<stop offset=".395" stop-color="#fff" stop-opacity="0"/></linearGradient>')
    yield ('<radialGradient id="luzSuave" cx=".35" cy=".13" r=".89">'
           '<stop stop-color="#fff" stop-opacity=".29"/><stop offset=".29" stop-color="#fff" stop-opacity="0"/>'
           '<stop offset=".78" stop-color="#4f1039" stop-opacity="0"/><stop offset="1" stop-color="#290927" stop-opacity=".23"/></radialGradient>')
    for k in range(5):
        light,base,shade,ink=minerales[k]
        cy = 59 if k==3 else 50
        yield f'<linearGradient id="tinta{k}" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="{light}"/><stop offset=".6" stop-color="{base}"/><stop offset="1" stop-color="{shade}"/></linearGradient>'
        yield f'<symbol id="mapa-g{k}" viewBox="0 0 100 100">'
        yield f'<use href="#perfil{k}" fill="{shade}" stroke="#523317" stroke-width="3" stroke-linejoin="round" transform="translate(0 3)"/>'
        yield f'<use href="#perfil{k}" fill="url(#tinta{k})" stroke="#faeac6" stroke-width="3" stroke-linejoin="round"/>'
        yield f'<use href="#perfil{k}" fill="none" stroke="{ink}" stroke-opacity=".72" stroke-width="2.8" stroke-linejoin="round" transform="translate(50 {cy}) scale(.83) translate(-50 -{cy})"/>'
        yield f'<g color="{ink}" fill="{ink}">{sellos[k]}</g></symbol>'
        yield f'<symbol id="s-g{k}" viewBox="0 0 100 100">'
        for estilo in ['cobre','mapa','cielo']:
            visible = 'inline' if estilo=='cobre' else 'none'
            yield f'<use href="#{estilo}-g{k}" width="100" height="100" style="display:var(--talla-{estilo},{visible})"/>'
        yield '</symbol>'
