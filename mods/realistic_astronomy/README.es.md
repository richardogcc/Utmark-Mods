# Astronomía realista

En una noche despejada mira hacia el norte, a unos dos tercios de la altura
entre el horizonte y el cenit. Busca las dos estrellas del borde exterior del
Carro y prolonga la línea hasta la Polar. Al otro lado del polo encontrarás
la W de Casiopea. En **Ajustes → Interfaz → Constelaciones** puedes activar
nombres, líneas o notas. La guía empieza oculta. El editor tiene una guía
independiente para probar otras fechas.

Necesitas la Alpha 63 del juego o una versión posterior. Activa este mod visual
en tu perfil del Launcher. Tus compañeros pueden elegir otros cielos. No añade
scripts, permisos ni cambios al mundo. Para darle prioridad frente a otros temas,
usa `--sky-theme realistic_astronomy:northern_sky`. Desactiva el mod o inicia con
`--safe-sky` para recuperar el cielo original.

El Sol y la Luna ocupan cerca de medio grado, sin aumento junto al horizonte.
Las fases y la iluminación siguen el año corto y el ciclo lunar del juego.
Diecinueve estrellas tienen posiciones medidas. El resto del campo estelar,
la Vía Láctea y las auroras son procedurales. La escala de brillo está
comprimida para distinguir las estrellas más tenues. El modelo omite la precesión,
el movimiento propio y los cambios de distancia. Este cielo nórdico está pensado
para Utmark y no sirve para la navegación real. Consulta las [fuentes](docs/CREDITS.md).

Elige este tema como base en el editor del cielo. La guía muestra hasta
tres figuras con una nota activa. Las 19 estrellas añaden como máximo
38 triángulos en una llamada de dibujo. La franja es procedural y la
aurora reutiliza el panorama del juego. No añade texturas. El coste
depende del equipo.

## Comparación en el juego

Las imágenes segunda y tercera de la galería muestran el mismo encuadre
del océano el día 5 a las 18:00, primero con el cielo habitual y después
con el tema. En un Mac M4 con la Alpha 65 a 1280×720, la media de los
pases de GPU por fotograma fue de 4,03 y 3,25 ms, respectivamente.
Una pasada por cielo, con 305 fotogramas medidos en cada una.
El equipo y la escena influyen en estas cifras. Las variaciones entre
pasadas impiden asegurar una mejora de rendimiento. Para comparar en
tu equipo, activa y desactiva el tema sin mover la cámara.
