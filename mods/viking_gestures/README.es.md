# Gestos vikingos

Quince gestos nuevos para tu personaje, cada uno con una animación hecha para este mod: doce propios y tres para hacer con otro
jugador. Aparecen solos en la rueda de gestos (K).

Necesita Utmark 0.2.0-alpha.37 o posterior (la versión 1.0.0 del mod es la de alpha.36). Un gesto solo se ve: no cambia velocidad, daño, resistencia ni tiempos del juego, y los mundos
no se tocan. Nadie más en la partida necesita el mod. Quien lo tiene ve el gesto; los demás ven uno del juego que se le parece.

| Gesto | | Conviene saber | Sin el mod |
|---|---|---|---|
| Reverencia | Inclínate desde la cintura, como ante quien manda en la sala. |  | asentir |
| Puño al pecho | Un saludo lento y solemne entre gente que se fía. | manos vacías | saludar |
| Despedida | Un adiós largo con el brazo doblado, para quien se marcha. |  | saludar |
| Brindis | Levanta un cuerno por la compañía y bebe a su salud. | manos vacías; el cuerno solo se ve | saludar |
| Celebración | Los dos puños al cielo: ha salido bien. |  | saludar |
| Aplauso | Aplaude a quien se lo ha ganado. | manos vacías | saludar |
| Danza del hogar | Un baile rápido sin moverse del sitio, manos en la cintura. | sigue hasta que te muevas | bailar |
| Desafío | Planta los pies y reta a alguien. |  | señalar |
| Rendición | Las manos abiertas a la altura de la cabeza: aquí no hay pelea. | manos vacías | negar |
| Arrodillarse | Una rodilla en tierra y la mano en el corazón. Muévete para levantarte. | dura hasta que te muevas | asentir |
| Rezo | Arrodíllate y levanta las manos a quien escuche. Muévete para levantarte. | dura hasta que te muevas | asentir |
| Meditación | Siéntate con las piernas cruzadas y respira despacio. Muévete para levantarte. | dura hasta que te muevas; manos vacías | estirarse |

## Gestos para dos

Ponte junto a otro jugador y elige el gesto: le llega una invitación y no pasa nada hasta que dice que sí. A nadie se le
mueve ni se le obliga, y cualquiera de los dos lo termina echando a andar. Cada uno hace su parte.

| Gesto | Tú | El otro | Conviene saber | Sin el mod |
|---|---|---|---|---|
| Chocar antebrazos | Levantas el puño y chocáis los antebrazos, dos veces. | Lo mismo, frente a ti. | manos vacías | asentir |
| Danza en pareja | Las palmas unidas en alto y un salto en cada compás. | Lo mismo, frente a ti. | manos vacías; sigue hasta que uno se mueve | bailar |
| Prestar juramento | Te arrodillas y tiendes la mano abierta. | De pie, posa su mano sobre la tuya. | manos vacías | asentir |

## Cómo se usa

Actívalo en el Launcher (Mods, Instalados). En el juego pulsa K y pasa de página con la rueda del ratón o Tab. Para verlos con calma en
tu propio personaje: Ajustes, Interfaz, «Visor de gestos». Allí puedes girar la figura, verla despacio, marcar favoritos y poner un gesto
en cualquier rueda. Andar termina un gesto, y un golpe también. No se puede empezar uno justo después de pelear.

## Para quien crea mods

Son solo datos: `data/gestures.json`, un GLB con dieciséis animaciones y quince signos. Enseña un tramo que se repite
(`loop_from`, `loop_to` en `kneel`), gestos de medio cuerpo que se pueden hacer sentado (`"layer": "upper"`), un objeto
que solo se ve (`prop` en `toast`) un efecto (`jig`) y gestos para dos (`together`, `apart`, y `partner_clip` en `oath` para una parte distinta). Quién hizo qué: [docs/CREDITS.es.md](docs/CREDITS.es.md).
