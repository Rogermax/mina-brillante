"""Compilar el ensayo de Tomás en un solo HTML. No toca la portada ni /prueba/."""
from pathlib import Path
import base64, re, sys
here=Path(__file__).resolve().parent
fuente=here.parent
src=fuente/'olvidado'
def read(name): return (src/name).read_text(encoding='utf-8')

# El marco de la pantalla es el del juego. Si cambia de nombre, avisar aquí.
def borrow(code,*names):
    found=[]
    for name in names:
        m=re.search(rf'^function {name}\(.*?^}}$',code,re.M|re.S) or re.search(rf'^const {name}=.*$',code,re.M)
        assert m, f'pantalla.js ya no tiene {name}'
        found.append(m[0])
    return '\n'.join(found)

def generate(target):
    fonts='\n'.join(f for f in re.findall(r'@font-face\s*{[^}]+}',read('../android/fonts.css')) if 'Atkinson' in f)
    css=''.join(read(n+'.css') for n in ('valle','historia','oficios','norte','encargo'))
    frame=borrow(read('pantalla.js'),'live','on','close','mainButton','soundIcon','header','show','fit','hint')
    code='\n'.join((read('efectos.js'),frame,read('encargo.js'),(here/'encargo.js').read_text(encoding='utf-8')))
    page=(read('base.html').replace('/*FUENTES*/',fonts).replace('/*CSS*/',css)
        .replace('<!--ARTE-->',read('oficios.svg')).replace('/*JUEGO*/',code)
        .replace('<title>El valle olvidado · Mina Brillante</title>','<title>El encargo de Tomás · Ensayo</title>'))
    # Solo se incrustan los dos paisajes que se ven. El resto de reglas no se usa.
    used=('tomas.webp','arboleda.webp')
    root=''
    for art in sorted(set(re.findall(r"url\('@@([^']+)'\)",page))):
        name=Path(art).stem
        page=page.replace(f"url('@@{art}')",f'var(--img-{name})')
        if Path(art).name in used:
            root+=f"--img-{name}:url('data:image/webp;base64,{base64.b64encode((fuente/art).read_bytes()).decode()}');"
        else: root+=f'--img-{name}:none;'
    assert '@@' not in page
    page=page.replace('<style>','<style>:root{'+root+'}\n',1)
    target.write_text(page,encoding='utf-8')
    print(target,len(page)//1024,'KB')
if __name__=='__main__':
    generate(Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here/'encargo.html')
