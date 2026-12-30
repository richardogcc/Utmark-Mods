# Ritos del Norte

Ocho gestos ceremoniales para tu personaje, cada uno con una animación hecha para este mod: siete propios y uno para hacer con otro
jugador. Dos de ellos suenan. Aparecen solos en la rueda de gestos (K).

Necesita Utmark 0.2.0-alpha.37 o posterior. Un rito solo se ve y se oye: no cambia velocidad, daño, resistencia, clima ni tiempos del
juego, no gasta nada de tu fardo y los mundos no se tocan. Nadie más en la partida necesita el mod. Quien lo tiene ve el gesto; los
demás ven uno del juego que se le parece.

| Gesto | | Conviene saber | Sin el mod |
|---|---|---|---|
| Saludar al sol | Junta las manos y ábrelas al cielo. | solo de día; manos vacías | saludar |
| Recoger la luz de la luna | Alza las manos en cuenco hacia la luna y quédate así. | solo de noche; dura hasta que te muevas; manos vacías | estirarse |
| Verter una libación | Alza el cuerno a los poderes y viértelo en la tierra. | manos vacías; se puede hacer sentado; el cuerno solo se ve; se oye caer el chorro | saludar |
| Dejar una ofrenda | Arrodíllate, muestra el pan y bájalo al suelo ante ti. | manos vacías; el pan solo se ve y no queda nada en el suelo | asentir |
| Señal del martillo | Traza el martillo con el puño: de la frente al vientre y de lado a lado del pecho. | manos vacías; se puede hacer sentado | asentir |
| Duelo | La cabeza hundida y las manos juntas, por quienes ya no están. | dura hasta que te muevas | asentir |
| Entonar galdr | Pisa fuerte y golpéate el pecho al compás de un tambor. | sigue hasta que te muevas; manos vacías; el tambor suena una vez, ocho golpes | bailar |

La rueda dice por qué cuando un gesto no se puede hacer: el rito del sol de noche, el de la luna de día, o algo en las manos.

## Un rito para dos

Ponte junto a otro jugador y elige el gesto: le llega una invitación y no pasa nada hasta que dice que sí. A nadie se le
mueve ni se le obliga, y cualquiera de los dos lo termina echando a andar.

| Gesto | Tú | El otro | Conviene saber | Sin el mod |
|---|---|---|---|---|
| Consagrar juntos | Tus palmas contra las suyas, alzadas sobre las cabezas y bajadas de nuevo. | Lo mismo, frente a ti. | manos vacías | saludar |

## Cómo se usa

Actívalo en el Launcher (Mods, Instalados). En el juego pulsa K y pasa de página con la rueda del ratón o Tab. Para verlos con calma en
tu propio personaje: Ajustes, Interfaz, «Visor de gestos». Andar termina un gesto, y un golpe también. No se puede empezar uno justo
después de pelear.

## Para quien crea mods

Son solo datos: `data/gestures.json`, un GLB con ocho animaciones, ocho signos y dos sonidos. Enseña gestos ligados a la hora
(`time` en `sunhail` y `moonwatch`), un tramo que se repite (`loop_from`, `loop_to` en `moonwatch` y `mourn`), objetos que solo se
ven (`prop` en `libation` y `offering`), un sonido que empieza con el gesto y calla hasta su momento (`sound` en `libation`), un
efecto (`galdr`) y un gesto para dos (`together`, `apart` en `hallow`). Quién hizo qué: [docs/CREDITS.es.md](docs/CREDITS.es.md).
