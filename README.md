# El Planeta de los Zafios III · Parte final

Juego de mundo abierto en 3D sobre la última parte de la trilogía de humor de Marco Antonio Saborido Domínguez. Una idea de Iván Saborido Domínguez. Para mayores de 18.

La acción arranca en Guadalcacín, hecho a tamaño real con el plano de OpenStreetMap: calles con su nombre, plazas, parques y edificios. La parroquia, el ayuntamiento, la Plaza de la Artesanía y las calles de naranjos están modelados a mano. Alrededor sigue el mapa del libro. 49 personajes a elegir y 15 misiones. Los personajes son de recorte, cabezones y con ojazos; el mundo lleva cielos, suelos, árboles y coches realistas. Los autores de esos materiales están en `CREDITOS.md`.

## Modo historia

Las 15 misiones se juegan seguidas, en el orden del libro (capítulos 24 a 37), con una página narrada antes de cada una y el personaje que toca. Los textos están en `fuente/src/historia.js`; las misiones, en `fuente/src/missions.js`. Los capítulos 30, 34 y 36 no tienen misión propia.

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
| `fuente/` | Código del juego. `npm install` y `python3 build.py salida.html` generan el HTML. El pueblo está en `src/guada.js`, `src/guada.json` y `src/pueblo.js`; la física, en `src/fisica.js`; las fachadas, en `src/fachadas.js`; helicópteros, aviones y motos nuevos, en `src/vuelo.js`; las rutas a pie, en `src/rutas.js`, y las explosiones, en `src/explosion.js`. Si cambias calles o edificios, vuelve a generar la malla de rutas con `nav.mjs` |
| `.github/workflows/` | La compilación en GitHub |
