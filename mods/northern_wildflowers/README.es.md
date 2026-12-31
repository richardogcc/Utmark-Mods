# Flores silvestres del norte

[English](README.md) · [Créditos](docs/CREDITS.es.md)

![Agujas de rosa en una ladera](media/cover.jpg)

## En el campo

Instala Flores silvestres del norte desde Mods en el Launcher. Actívalo para el mundo antes
de empezar. En cooperativo, el anfitrión y quienes se unan necesitan el mismo paquete.
Funciona sin scripts. Pruébalo primero en un mundo nuevo. Conserva la misma versión para
los mundos que la usan. Para jugar sin estas plantas, crea otro mundo con el mod desactivado.
Para volver, reinstala y activa el paquete original. Haz una copia de seguridad antes de
cambiar el contenido de un mundo existente.

Busca en los claros, en la orilla y al pie de los abedules. Recoge a mano. La primera
recolección abre la ficha de la planta en el herbario. Las estaciones son las del mundo.

| Planta | Dónde buscar | Cuándo recoger | Recurso |
|---|---|---|---|
| Campanilla del ocaso | Praderas abiertas | Verano y otoño | Flores azules |
| Rueda de sol | Laderas herbosas | Verano | Flores de prado |
| Clavelina de espuma | Praderas junto al mar | Primavera y verano | Flores de prado |
| Aguja de rosa | Claros húmedos | Verano | Flores de prado |
| Estrella de nieve | Pedregales de montaña | Primavera y verano | Flores de prado |
| Grosellero de lluvia | Lindes húmedas del bosque | Verano | Grosellas rojas |
| Zarza de tinta | Claros | Otoño | Moras |
| Ascua de turbera | Suelos encharcados | Verano | Moras de los pantanos |
| Copa de abedul | Bajo los abedules | Verano y otoño | Seta |
| Junco de bronce | Orillas húmedas | Verano y otoño | Fibra vegetal |

En el morral, ata un ramo azul y dorado con **una flor azul, dos flores de prado y una
fibra vegetal**. También sirven los mismos ingredientes de otras plantas. Obtendrás un
ramo silvestre. Deja descansar la zona unos días y vuelve en época de recolección.

## Para creadores

Cada archivo de especie de `data/` reúne el aspecto, la especie y la ficha del diario.
En `rose_spire.json` se hereda la espiga del epilobio y se quita el fruto algodonoso
para que se vea la flor cuando se pueda recoger. En el arbusto de `rain_currant.json`,
el calendario de cosecha determina cuándo se ven las bayas. Las traducciones están en
`i18n/`. La receta de `blue_and_gold.json` usa objetos del juego.

Ejecuta estas órdenes desde esta carpeta con la herramienta del juego. Sustituye
GAME_FOLDER por el directorio del juego. Si distribuyes una variante, cambia el
identificador del paquete y usa tu propio espacio de nombres.

```sh
utmark-mod validate . --game GAME_FOLDER
utmark-mod package . ../northern_wildflowers.utmod
```
