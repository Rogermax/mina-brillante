"""Empaqueta la web generada y sus muestras. Uso desde la raíz: python3 fuente/web/paquete.py ../Entregas"""
import argparse
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[2]
FILES = (
    "index.html", "mina.html", "valle.html", "comparar.html", "icon-192.png", "icon-512.png", "manifest.webmanifest", "sw.js",
    "fuente/valle/arte/ruina.webp", "fuente/valle/arte/valle.webp",
    "fuente/tren/arte/cobre.webp", "fuente/tren/arte/jardin.webp", "fuente/tren/arte/aurora.webp",
    "fuente/caverna.webp", "fuente/mapa.webp", "fuente/cielo.webp", "fuente/panorama.webp",
    "fuente/web/tablero-cobre.png", "fuente/web/tablero-mapa.png", "fuente/web/tablero-cielo.png",
)
GUIDE = """MINA BRILLANTE

Descomprime la carpeta y abre index.html. En El valle olvidado, toca
Entrar en la mina. Con tu pico de madera, reúne piedra y oro para
reparar el taller. Tu avance se guarda en este navegador.

La campaña clásica se abre en mina.html. Tiene su propio guardado.
Toca Jugar el nivel y después
uno de los dos rubíes iluminados.

El botón dorado te lleva al siguiente paso. Cuando aparece una mejora
o una obra, puedes elegir Seguir al nivel para saltarla sin gastar.
Tras el nivel 2, busca tres parejas para ganar un pico. Tras el 3
puedes invertir tus puntos en un movimiento más para cada nivel.
El cohete se abre en el nivel 4, la bomba en el 10 y la estrella en el 20.

Las victorias ofrecen el puente y las piezas del tren. Las obras del
valle usan materiales. El tren y las mascotas se pagan con monedas.
Los eventos semanales dan premios sin gastar vidas.

Puedes mirar el tablero y salir sin perder vidas ni poderes. Cuando
recoges un grupo o activas un poder, abandonar la partida cuesta una
vida y los poderes elegidos. Las herramientas de la mochila que uses
se gastan aunque no consuman movimientos.

Si te faltan movimientos, juega el ejercicio propuesto o elige otro.
Los botones − y + cambian la dificultad. Puedes ganar 3, 4, 5, 6 u 8
movimientos por intento, más las ventajas del árbol.

En el nivel 20 necesitas 6 puntos invertidos en Mejoras. Puedes aceptar
la propuesta o elegir en el árbol. Si te atascas tras el nivel 30,
Menú → Renacer abre una mina nueva. Se reinician el árbol y los puntos
disponibles. Conservas las almas. Al volver al nivel pendiente de la
mina anterior, tus golpes y gemas de objetivo cuentan el doble.

En Menú → Ajustes puedes cambiar el aspecto o repetir la práctica.
En Menú → Progreso puedes consultar tus últimos intentos.

Para compartir el progreso entre Valle y Niveles y conservar el juego
sin conexión, usa la web publicada o sirve la carpeta con un servidor
local. Algunos navegadores aíslan el guardado de cada archivo local.
Observatorio es el aspecto inicial.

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
    art = re.findall(r"url\('(fuente/[a-z0-9_./-]+\.webp)'\)", page)
    files = list(dict.fromkeys((*FILES, *art)))
    for item in files:
        if not (ROOT / item).is_file():
            raise SystemExit("Falta " + item)
    with ZipFile(path, "w", compression=ZIP_DEFLATED) as archive:
        for item in files:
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
