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
        yield f'<symbol id="s-g{k}" viewBox="0 0 100 100"><polygon points="{points}" fill="{c[3]}" stroke="{c[0]}" stroke-linejoin="round" stroke-width="3"/>'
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
