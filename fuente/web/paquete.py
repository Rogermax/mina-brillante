"""Empaqueta la web generada y sus muestras. Uso desde la raíz: python3 fuente/web/paquete.py ../Entregas"""
import argparse
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[2]
FILES = (
    "index.html", "mina.html", "comparar.html", "icon-192.png", "icon-512.png", "manifest.webmanifest", "sw.js",
    "fuente/tren/arte/cobre.webp", "fuente/tren/arte/jardin.webp", "fuente/tren/arte/aurora.webp",
    "fuente/caverna.webp", "fuente/mapa.webp", "fuente/cielo.webp", "fuente/panorama.webp",
    "fuente/web/tablero-cobre.png", "fuente/web/tablero-mapa.png", "fuente/web/tablero-cielo.png",
)
GUIDE = """MINA BRILLANTE

Descomprime la carpeta y abre index.html para jugar al Valle de las estrellas.
El tren conecta el valle y la campaña. Gana vías superando niveles,
consigue señales con retos mentales y monta cada pieza con las monedas
de la campaña. Las obras del prólogo y el cielo usan las del valle.
Mi partida abre mina.html. Desde el mapa puedes volver al valle.
En algunos navegadores, los archivos locales tienen guardados aislados.
En ese caso abre Mi tren desde la campaña para ver el progreso actualizado.

La campaña empieza en Observatorio. La paleta cambia el paisaje.

En Mente puedes elegir la recompensa antes de jugar. Enciende tres
faroles con juegos distintos para ganar un imán. En Árbol, abre Rutas
guiadas para elegir una mejora y ver el coste de cada paso.

Abre comparar.html para explorar los otros paisajes, probar el árbol
con 95 puntos o comparar el mismo guardián antes y después de mejorar.
Las pruebas se reinician al recargar y dejan intacta tu partida.

El progreso se guarda en el navegador si permite almacenamiento local.
Mantén la misma ubicación del archivo y el mismo navegador para seguir
jugando. Al abrir la versión de internet, otra carpeta o un dispositivo
distinto, el navegador puede usar un guardado independiente.
"""


def package(output):
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    worker = (ROOT / "sw.js").read_text(encoding="utf-8")
    match = re.search(r'window.MINA_WEB="([0-9.]+)"', page)
    if not match or f"const CACHE='mina-{match[1]}'" not in worker:
        raise SystemExit("Vuelve a generar la web antes de crear el ZIP.")
    name = "Mina-Brillante-" + match[1]
    output.mkdir(parents=True, exist_ok=True)
    path = output / (name + ".zip")
    for item in FILES:
        if not (ROOT / item).is_file():
            raise SystemExit("Falta " + item)
    with ZipFile(path, "w", compression=ZIP_DEFLATED) as archive:
        for item in FILES:
            archive.write(ROOT / item, name + "/" + item)
        archive.writestr(name + "/LEEME.txt", GUIDE)
    with ZipFile(path) as archive:
        error = archive.testzip()
        if error:
            raise SystemExit("Error al verificar " + error)
    return path.resolve()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Prepara la entrega portátil de Mina Brillante.")
    parser.add_argument("carpeta", type=Path)
    print(package(parser.parse_args().carpeta))
