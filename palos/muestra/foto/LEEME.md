# Armpal en foto y su edit

Modelo del Armpal en Blender, hecho por código con las medidas del modelo de componentes, y el edit de TikTok que sale de él. **Es un render: el plegable no está fabricado**, y el vídeo lo dice al final.

```
python3 -m venv v && v/bin/pip install bpy pillow opencv-python-headless fonttools brotli   # bpy pide Python 3.13
v/bin/python tomas.py SAL abre,cams,puertos 810 14     # una toma por nombre; HILOS=1 para lanzar varias a la vez
v/bin/python tomas.py SAL foto 1080 48                 # la foto de la mesa
v/bin/python musica.py SAL/m.wav
v/bin/python edit.py SAL hoja.jpg 0,8.6,13.05          # mirar momentos sueltos, en golpes
v/bin/python edit.py SAL edit.mp4 SAL/m.wav
```

- `armpal.py`: el modelo (`hace`), el pliegue (`pliega(0…180)`), materiales, cámara y luces. Todo en milímetros.
- `tomas.py`: cada toma con su cámara, luz y tema. Si se corta, al relanzarlo sigue donde iba.
- `musica.py`: música y efectos propios, 180 BPM.
- `edit.py`: montaje a 60 fps. Un corte cada dos golpes; no más de dos destellos por segundo.

Otros edits, con el mismo modelo y `edit.py` como motor (`python X.py SAL salida.mp4 musica.wav`, o golpes sueltos para una hoja de prueba); la música, con `musica.py salida.wav nombre`:

| Montaje | Tomas (`tomas.py`) | Música |
|---|---|---|
| `oscuro.py` | `o_*` | `oscuro` |
| `colores.py` | `k_<color>_<a,b,c>`, `giro_<color>` (12 fotogramas por color) | `colores` |
| `monta.py` | `m_monta` (se monta solo, con baterías, placas y ventiladores simplificados) | `monta` |
| `pelea.py` | `g_*` (móvil genérico sin marca) y las del primer edit | `pelea` |
| `sitios.py` | `s_*` (ocho sitios) | `pov` |
| `bucle.py` | `b_<color>`, `b_brillo` (cada pantalla contiene el siguiente; el final enlaza con el principio) | `bucle` |
| `ola.py` | `f_<color>` (16 posturas; los golpes, en `olas.py`) | `ola` |
| `que.py` | `q_que` | `que` |
| `platano.py` | `p_platano` | `platano` |
| `trailer.py` | `l_*`, `s_*`, `k_*_a`, `m_monta` | `trailer` |
| `pal.py` · `ciudad.py` · `evolucion.py` · `domino.py` · `boceto.py` · `temas.py` | las de `noche.py`: `w_pal`, `c_ciudad`, `e_*`, `d_domino`, `x_*`, `y_*` | la del mismo nombre |
| `tapa.py` · `bolas.py` · `materiales.py` | las de `noche.py`: `w_tapa`, `r_bolas`, `n_mat` | la del mismo nombre |
| `pales.py` · `marte.py` · `marte2.py` | las de `noche.py`: `r_pales`, `c_marte`, `c_marte2` | la del mismo nombre |
| `infinito.py` | `i_*` de `noche.py` (una foto por color) | `infinito` |
| `dia.py` | `c_dia` de `noche.py` | `dia` |
| `busca.py` | `q_busca` de `noche.py` | `busca` |
| `ficha.py` | `abre`, `cerrado`, `l_cams`, `l_puertos`, `m_monta`, `y_*`, `s_*` (specs de `despiece/piezas.js`; las notas son de broma) | `ficha` |
| `palos10.py` | `p10/` con lo que graba `capturas10.js` de PalOS de verdad (`temas`, `muros`, `iconos`, `sueltas`, `vivo:solar,,12`, `vivo:alba,,12`, `vivo:cosmos,saturno,12`, `vivo:abismo,medusas,2`, `toca:pal`, `toca:musica`, `toca:calc`), `y_*` y `abre` con las pantallas de la 10 | `palos10` |
| `nochevieja.py` | `c_ciudad` (los fuegos los pinta el montaje) | `nochevieja` |

`BISEL=0` casi dobla la velocidad; para fotos, sin él.
