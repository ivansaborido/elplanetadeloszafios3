# El Planeta de los Zafios III · Parte final

Juego de mundo abierto en 3D sobre la última parte de la trilogía de humor de Marco Antonio Saborido Domínguez. Una idea de Iván Saborido Domínguez. Para mayores de 18.

49 personajes a elegir, 15 misiones y el mapa del libro. Los personajes son de recorte, cabezones y con ojazos; el mundo lleva cielos, suelos, árboles y coches realistas. Los autores de esos materiales están en `CREDITOS.md`.

## Jugar

- App de Android: pestaña **Releases**, archivo `Zafios-III.apk`.
- Sin instalar nada: `Zafios_3_Mistery_Abierto.html`, abierto con Chrome.
- Los controles están en `Manual_Zafios_3.pdf`.

## Sacar otro APK

Cada vez que se sube un `Zafios_3_Mistery_Abierto.html` nuevo, GitHub compila el APK y lo deja en Releases. También se puede lanzar a mano: **Actions**, **Compilar APK**, **Run workflow**.

## Carpetas

| Carpeta | Contenido |
|---|---|
| `app/` | Proyecto de la app de Android (Capacitor), iconos y pantalla de carga |
| `fuente/` | Código del juego. `python3 build.py salida.html` genera el HTML |
| `.github/workflows/` | La compilación en GitHub |
