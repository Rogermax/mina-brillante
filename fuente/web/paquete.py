"""Empaqueta la web generada y sus muestras. Uso desde la raíz: python3 fuente/web/paquete.py ../Entregas"""
import argparse
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[2]
FILES = (
    "index.html", "mina.html", "valle.html", "comparar.html", "icon-192.png", "icon-512.png", "manifest.webmanifest", "sw.js",
    "fuente/tren/arte/cobre.webp", "fuente/tren/arte/jardin.webp", "fuente/tren/arte/aurora.webp",
    "fuente/caverna.webp", "fuente/mapa.webp", "fuente/cielo.webp", "fuente/panorama.webp",
    "fuente/web/tablero-cobre.png", "fuente/web/tablero-mapa.png", "fuente/web/tablero-cielo.png",
)
GUIDE = """MINA BRILLANTE

Descomprime la carpeta y abre index.html. Jugar el nivel te lleva al
tablero de gemas. En Menú, Cómo jugar, puedes repetir la práctica.

Empieza tocando uno de los dos rubíes iluminados.
Tras el nivel 2 puedes ganar vidas y picos con los juegos de Mente.
Tras el 3, usa tus puntos en el árbol de Mejoras. La exclamación
indica que tienes puntos suficientes para aprender algo.
Tras el 4 se abre el cohete. Toca cinco gemas juntas para crearlo.
Tras el 5 aparece el Valle. Usa los materiales del valle para obtener
ventajas en niveles con rocas, pepitas de oro y guardianes.
Tras el 7, dentro del Valle, el tren usa las vías de las victorias,
las señales de Mente y las monedas de los niveles.
Al ganar al guardián del nivel 10 consigues la bomba y al del 20,
la estrella. Con Puntería y Elección de la rama Forja podrás orientar
los cohetes y elegir qué poder crear.
Tras el 12 se abre Eventos con un mapa de tres etapas cada semana.

En el nivel 20 hacen falta 6 PE invertidos para romper el escudo.
Puedes elegir tus mejoras o revisar la ruta recomendada.
Si te quedas sin movimientos, prueba un juego de Mente. Al subir
la dificultad se ganan 3, 4, 5, 6 u 8 movimientos. Puedes bajar
de nivel cuando quieras. Se cobra un rescate por intento.

Tras el nivel 30, Menú → Renacer abre una mina nueva. El árbol
y los puntos disponibles vuelven a cero. Las almas se conservan.
Si vuelves al nivel pendiente de la mina anterior, tus golpes
y gemas de objetivo cuentan el doble. Puedes consultar los últimos
intentos en Menú → Tu progreso.

Para compartir el progreso entre Valle y Niveles y conservar el juego
sin conexión, usa la web publicada o sirve la carpeta con un servidor
local. Algunos navegadores aíslan el guardado de cada archivo local.
Observatorio es el aspecto inicial. Puedes cambiarlo en Menú.

Abre comparar.html para explorar los otros paisajes, probar el árbol
con 95 puntos, ajustar los poderes o comparar el mismo guardián antes
y después de mejorar.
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
