# 11. Un encuentro completo

*Odín entre la niebla* es este mismo mod ya crecido. Tiene una figura con esqueleto y tres clips, dos cuervos, cuatro
sonidos, dos maneras de encontrarlo con un regalo distinto cada una, relatos, páginas de diario, ajustes y un modo de
demostración. En el juego no hay código para él: todo está en su carpeta, `mods/odin_mist` de
[Utmark-Mods](https://github.com/richardogcc/Utmark-Mods). *El corro callado*, `mods/elf_ring`, usa las mismas piezas para
otra cosa: premia a quien se queda quieto.

Qué mirar en Odín, en el orden de estas páginas:

| Página | Allí |
|---|---|
| 5 | `fits`: de noche, o con una niebla en la que se pierden los árboles lejanos |
| 6 | `data/apparitions.json`: pendiente máxima, terreno abierto, velocidad de giro y dos acompañantes que dan vueltas y graznan |
| 7 | `look`: nunca pide un lugar más lejos de lo que la niebla deja ver una silueta |
| 8 | `leave`: una nota guarda la espera, la cuenta y el último regalo, escritos de una vez con `storage.patch` |
| 9 | `apparition.expired`: quien se atrevió recibe la apuesta, los demás su consejo, y quien se alejó, nada |
| 10 | `docs/CREDITS.md`: el origen y la licencia de cada modelo y sonido |

Hazlo tuyo:

1. Copia la carpeta con otro nombre y cambia ese identificador en `pack.json`, los datos, los textos y `scripts/main.lua`.
2. Cambia `max_seconds` o un relato y ejecuta `validate` y `try`.
3. Sustituye `models/odin.glb` por tu figura. Conserva los nombres de los clips o cámbialos en el registro. `inspect` dice
   si cabe.
4. Activa *Demostración* en los ajustes, en un mundo hecho para probar: la figura viene en cuanto puede, de día.

Antes de compartirlo prueba también lo que sale mal: aléjate a medias, guarda y carga mientras está ahí, que un amigo entre
tarde. La espera debe mantenerse y nadie puede recibir nada dos veces. Un mundo jugado con un mod como este puede quedarse
sin él: Partidas, *Mods de la partida*, hace el cambio sobre una copia.

[Índice](README.md) · [← 10. Empaquetar y compartir](10-package-and-share.md)
