# Nueve Reinos

El día 20 a las 00:30 mira al oeste. Sobre el mar, la luna ámbar Skadi
y la luna azul de invierno Máni flanquean los anillos de Asgard.
A las 03:00 gira al oeste-noroeste para ver los reflejos. Busca una
noche despejada. Las lunas tienen periodos distintos y no se alinean
todos los inviernos.

Abre **Ajustes → Interfaz → Cielo y atmósfera**. Elige **Seguir astro**
para centrar la vista. Cambia la hora si queda bajo el horizonte.
En Constelaciones busca Gjallarhorn, el cuerno de Heimdal. En otoño
cambia el color de las auroras. Un cometa violeta pasa cada 72 días
a partir del día 45. El día 34 a las 22:00 alcanza su máximo un raro
eclipse lunar.

Para ver una Luna violeta más grande, copia esta línea, elige **Pegar**
en el editor del cielo y guarda el nuevo perfil Bifröst. Vuelve a
Automático para recuperar la composición inicial.

```json
{"utmark_sky_profile":1,"profile":{"name":"Bifröst","theme":"nine_realms:bridge","changes":{"moon":{"size_multiplier":7,"tint_r":0.93,"tint_g":0.68,"tint_b":1},"sun":{"size_multiplier":2.5,"tint_b":0.72}}}}
```

Instálalo y actívalo en el Launcher. Requiere la Alpha 65 o posterior.
Elige `--sky-theme nine_realms:bridge` con el perfil automático o inicia
con `--safe-sky` para omitir los temas locales. Tus compañeros pueden
conservar su cielo. No usa scripts, no desencadena sucesos, no requiere
permisos del servidor ni modifica partidas. Tres cuerpos decorativos,
una constelación y ninguna textura adicional. Los reflejos y la
constelación pueden aumentar el coste en algunas GPU.

[Fuentes](docs/CREDITS.md) · [English](README.md)
