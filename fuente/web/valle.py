"""Compila el capítulo del valle con los símbolos, fuentes y motores de la campaña."""
import base64
from pathlib import Path


FUENTE = Path(__file__).resolve().parents[1]
VALLE = FUENTE / "valle"


def leer(path):
    return path.read_text(encoding="utf-8")


def pagina(campana, fuentes):
    html = leer(VALLE / "plantilla.html")
    inicio = campana.index('<svg width="0" height="0" style="position:absolute"')
    simbolos = campana[inicio:campana.index("</svg>", inicio) + 6]
    tipos = "".join(
        "@font-face" + bloque for bloque in fuentes.split("@font-face")
        if "'Atkinson Hyperlegible'" in bloque
    )
    motores = (leer(FUENTE / "engine.js").split("// ENGINE END")[0] + "\n" +
               leer(FUENTE / "salas.js").split("if(typeof module")[0])
    juego = "\n".join(leer(VALLE / nombre) for nombre in (
        "viaje.js", "retos.js", "estrellas.js", "opinion.js", "valle.js"
    ))
    html = html.replace("/*CSS*/", tipos + "\n" + leer(FUENTE / "tren/paisaje.css") + "\n" + leer(VALLE / "obras.css") + "\n" + leer(VALLE / "valle.css") + "\n" + leer(FUENTE / "camino/celebrar.css"))
    html = html.replace("<!--MINA-->", simbolos)
    html = html.replace("/*MOTORES*/", motores + "\n" + leer(FUENTE / "camino/avance.js") + "\n" + leer(FUENTE / "tren/linea.js") + "\n" + leer(FUENTE / "tren/maquina.js")).replace("/*JUEGO*/", juego)
    for nombre in ("roca", "camara", "cielo-ancho", "panorama"):
        carpeta = FUENTE if nombre in ("cielo-ancho", "panorama") else VALLE / "arte"
        datos = base64.b64encode((carpeta / (nombre + ".webp")).read_bytes()).decode("ascii")
        marca = "@" + nombre.upper() + "@"
        assert marca in html
        html = html.replace(marca, "data:image/webp;base64," + datos)
    return html
