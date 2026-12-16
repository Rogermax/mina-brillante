"""Facetado vectorial de cinco piedras. Cada talla conserva una silueta distinta."""
from math import cos, sin, pi

def gemas():
    tallas = [
        ('50,4 91,27 91,73 50,96 9,73 9,27', '#ffb8a8 #ff5255 #ed1d39 #a20529 #570a24'),
        (' '.join(f'{50+45*cos(i*pi/7):.1f},{50+45*sin(i*pi/7):.1f}' for i in range(14)), '#b6faff #42c8ff #167afa #1444b0 #101c6c'),
        ('26,7 74,7 93,26 93,74 74,93 26,93 7,74 7,26', '#bcffdd #49faae #11c874 #00855e #014436'),
        ('50,5 96,88 4,88', '#fff6b8 #ffdb51 #ffac0e #dc6401 #833b04'),
        ('50,2 91,50 50,98 9,50', '#f9d5ff #e998ff #b258f7 #8227bd #3b1474')
    ]
    for k,(points,colors) in enumerate(tallas):
        outline=[tuple(map(float,p.split(','))) for p in points.split()]
        c=colors.split()
        center=50,60 if k==3 else 50
        def inset(pt,f):
            return ','.join(str(round(a*f+b*(1-f),1)) for a,b in zip(pt,center))
        def poly(coords,fill):
            return f'<polygon points="{" ".join(coords)}" fill="{fill}"/>'
        yield f'<linearGradient id="cut{k}" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="{c[0]}"/><stop offset=".18" stop-color="{c[1]}"/><stop offset=".6" stop-color="{c[2]}"/><stop offset="1" stop-color="{c[3]}"/></linearGradient>'
        yield f'<symbol id="cobre-g{k}" viewBox="0 0 100 100"><polygon points="{points}" fill="{c[3]}" stroke="{c[0]}" stroke-linejoin="round" stroke-width="3"/>'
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
        yield poly(inner,f'url(#cut{k})')
        yield f'<polygon points="{" ".join(inner)}" fill="none" stroke="white" stroke-width="1.6" opacity=".4"/></symbol>'
def colecciones():
    """Tres juegos de fichas. Las referencias públicas s-g0…4 se mantienen."""
    formas = [
        'M50 5 90 28 90 72 50 95 10 72 10 28Z',
        'M5 50a45 45 0 1 0 90 0 45 45 0 1 0-90 0Z',
        'M26 8H74L92 26V74L74 92H26L8 74V26Z',
        'M50 7 95 88H5Z',
        'M50 3 93 50 50 97 7 50Z',
    ]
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
    # Sol de ocho puntas, creciente, planeta, estrella y cometa.
    astros = [
        '<circle cx="50" cy="50" r="12"/><path d="M50 21v8m0 42v8M21 50h8m42 0h8M30 30l6 6m28 28 6 6M30 70l6-6m28-28 6-6" fill="none" stroke="currentColor" stroke-width="5.8" stroke-linecap="round"/>',
        '<path d="M62 20A32 32 0 1 0 80 66A27 27 0 0 1 62 20Z"/><path d="M68 29l4 9 10 4-10 3-4 9-4-9-9-3 9-4Z"/>',
        '<circle cx="50" cy="50" r="20"/><path d="M30 52C6 68 23 71 52 57S90 33 65 39" stroke="#085e54" fill="none" stroke-width="11"/><path d="M30 52C6 68 23 71 52 57S90 33 65 39" stroke="currentColor" fill="none" stroke-width="5"/>',
        '<path d="M50 35 56 52 75 55 60 65 64 80 50 70 35 80 40 65 25 55 44 52Z"/>',
        '<path d="M31 53 64 23 59 43 77 34 58 64Z"/><circle cx="44" cy="60" r="13"/><path d="M36 58q3-7 10-7" fill="none" stroke="#743da4" stroke-width="4"/>'
    ]
    for k,path in enumerate(formas):
        light,base,shade,ink=minerales[k]
        cy = 59 if k==3 else 50
        yield f'<linearGradient id="tinta{k}" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="{light}"/><stop offset=".6" stop-color="{base}"/><stop offset="1" stop-color="{shade}"/></linearGradient>'
        yield f'<symbol id="mapa-g{k}" viewBox="0 0 100 100">'
        yield f'<path d="{path}" fill="{shade}" stroke="#523317" stroke-width="3" stroke-linejoin="round" transform="translate(0 3)"/>'
        yield f'<path d="{path}" fill="url(#tinta{k})" stroke="#faeac6" stroke-width="3" stroke-linejoin="round"/>'
        yield f'<path d="{path}" fill="none" stroke="{ink}" stroke-opacity=".72" stroke-width="2.8" stroke-linejoin="round" transform="translate(50 {cy}) scale(.83) translate(-50 -{cy})"/>'
        yield f'<g color="{ink}" fill="{ink}">{sellos[k]}</g></symbol>'
        yield f'<symbol id="cielo-g{k}" viewBox="0 0 100 100">'
        yield f'<path d="{path}" fill="{shade}" stroke="url(#metal)" stroke-width="6" stroke-linejoin="round"/>'
        yield f'<use href="#cobre-g{k}" width="100" height="100" transform="translate(50 {cy}) scale(.89) translate(-50 -{cy})"/>'
        yield f'<path d="{path}" fill="{shade}" fill-opacity=".72" stroke="#fff3c377" stroke-width="2" transform="translate(50 {cy}) scale(.69) translate(-50 -{cy})"/>'
        tint='#fff8e4' if k!=3 else '#fff1aa'
        yield f'<g color="{tint}" fill="{tint}">{astros[k]}</g></symbol>'
        yield f'<symbol id="s-g{k}" viewBox="0 0 100 100">'
        for estilo in ['cobre','mapa','cielo']:
            visible = 'inline' if estilo=='cobre' else 'none'
            yield f'<use href="#{estilo}-g{k}" width="100" height="100" style="display:var(--talla-{estilo},{visible})"/>'
        yield '</symbol>'
