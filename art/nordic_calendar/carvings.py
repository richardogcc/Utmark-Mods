"""The wood and the carved signs of Nordic Calendar. Nothing but Python 3, and the noise of the Runic Interface's plates.
Run: python3 art/nordic_calendar/carvings.py      (writes mods/nordic_calendar/ui/images/*.png). CC0 1.0."""
import math
import pathlib
import sys

ART = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ART / "runic_interface"))
import plates  # noqa: E402
from plates import cut_distance, mix, rough, save, step  # noqa: E402

plates.OUT = ART.parent / "mods/nordic_calendar/ui/images"

PALE, HONEY, SILVER, DARK, BURNT = (190, 160, 116), (156, 119, 76), (166, 154, 134), (92, 64, 38), (36, 21, 12)
OCHRE, OCHRE_WORN = (146, 44, 24), (112, 52, 32)


def ring(x, y, r, start=0.0, sweep=360.0, parts=20):
    """An arc as straight cuts; degrees from the right, up is positive."""
    at = [(x + r * math.cos(math.radians(start + sweep * k / parts)), y + r * math.sin(math.radians(start + sweep * k / parts))) for k in range(parts + 1)]
    return [(*a, *b) for a, b in zip(at, at[1:])]


def path(*points):
    return [(*a, *b) for a, b in zip(points, points[1:])]


def both(cuts):
    """The cuts and their reflection."""
    return cuts + [(-a, b, -c, d) for a, b, c, d in cuts]


def leaf(x, y, turn, size):
    """A leaf from its stalk at (x, y): two bowed cuts."""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    def at(u, v):
        return x + size * (u * c - v * s), y + size * (u * s + v * c)
    return path(at(0, 0), at(.35, .24), at(.7, .2), at(1, 0)) + path(at(0, 0), at(.35, -.24), at(.7, -.2), at(1, 0))


def crystal():
    cuts = []
    for k in range(6):
        c, s = math.cos(math.radians(90 + 60 * k)), math.sin(math.radians(90 + 60 * k))
        cuts.append((0, 0, .84 * c, .84 * s))
        for side in (1, -1):
            u, v = math.cos(math.radians(90 + 60 * k + 45 * side)), math.sin(math.radians(90 + 60 * k + 45 * side))
            cuts.append((.48 * c, .48 * s, .48 * c + .26 * u, .48 * s + .26 * v))
    return cuts


def stones():
    cuts = []
    for k in range(7):  # the ring of the assembly, open towards us
        a = math.radians(-50 + 280 * k / 6)
        x, y = .68 * math.cos(a), .58 * math.sin(a) - .02
        cuts += path((x - .08, y - .13), (x - .07, y + .1), (x + .02, y + .17), (x + .09, y + .08), (x + .09, y - .13), (x - .08, y - .13))
    return cuts + [(0, -.42, 0, .3), (-.13, .16, 0, .32), (.13, .16, 0, .32)]


# Each in a square from -1 to 1, up is 1.
SIGNS = {
    "var": path((0, -.9), (.02, -.3), (-.02, .4)) + leaf(-.02, .38, 90, .5) + leaf(.01, -.45, 35, .62) + leaf(.01, -.2, 145, .62) + leaf(0, .1, 40, .5),
    "sumar": ring(0, 0, .5) + [(0, -.5, 0, .5), (-.5, 0, .5, 0)] + [(.66 * math.cos(math.radians(a)), .66 * math.sin(math.radians(a)), .9 * math.cos(math.radians(a)), .9 * math.sin(math.radians(a))) for a in range(0, 360, 45)],
    "haust": both(path((.1, -.88), (.05, -.2), (.2, .3), (.46, .72)) + path((.34, -.86), (.12, -.2), (.42, .2), (.74, .42)) + [(.24, .4, .42, .4), (.34, .54, .53, .53), (.5, .27, .66, .19), (.6, .36, .78, .28)])
             + [(0, -.9, 0, .86), (-.17, .62, 0, .5), (.17, .62, 0, .5), (-.17, .8, 0, .68), (.17, .8, 0, .68), (-.2, -.14, .2, -.14), (-.2, -.27, .2, -.27)],
    "vetr": crystal(),
    "sigrblot": both(path((0, .92), (.17, .56), (.09, .28), (0, .22)) + [(.0, .1, .2, .02)]) + [(0, .84, 0, -.92)] + both(path((.3, -.62), (.5, -.2), (.34, .02))),
    "thing": stones(),
    "vetrnaetr": both(path((.08, -.5), (.26, -.18), (.58, .02), (.72, .4), (.62, .8)) + [(.4, -.1, .36, .34), (.62, .12, .9, .3), (.71, .42, .92, .62)] + path((.08, -.5), (.13, -.74), (0, -.92))) + [(-.08, -.5, .08, -.5)],
    "jol": path((-.72, .62), (-.6, .1), (-.28, -.36), (.2, -.6), (.74, -.56)) + path((-.12, .7), (-.1, .3), (.1, -.02), (.4, -.26), (.74, -.56)) + ring(-.42, .66, .3, 0, 360, 14)
           + [(-.62, .14, -.09, .34), (-.27, -.34, .1, -.02)],
    "disablot": [(0, .92, 0, -.92)] + both(path((0, .74), (.24, .5), (.3, .2), (.16, -.08), (0, -.16))) + [(-.24, .48, .28, .3), (-.3, .24, .26, .06), (-.2, .0, .14, -.1)] + both(path((0, -.42), (.3, -.5), (.3, -.62), (0, -.7))),
}


def wood(x, y, w, h, seed):
    """Old birch, silvered along its edges: the grain runs along x."""
    bend = (rough(x * .006, 2, seed) - .5) * 26
    lines = rough(x * .0035, (y + bend) * .085, seed + 3, 5)
    c = mix(HONEY, PALE, step(.3, .75, lines))
    c = mix(c, DARK, step(.6, .72, rough(x * .008, (y + bend) * .26, seed + 9)) * .45)
    c = mix(c, SILVER, step(.45, .7, rough(x * .012, y * .02, seed + 15)) * .5)
    return mix(c, BURNT, step(.66, .8, rough(x * .02, y * .05, seed + 21)) * .3)


def face(name, w, h, scale):
    """One face of the staff: rounded, handled, with a cut line along it for the marks to stand on. Drawn `scale` smaller."""
    def at(x, y):
        x, y = x * scale, y * scale
        wave = (rough(x * .01, 5, 61) - .5) * 7
        side = min(x - 2, w - 2 - x, y - 3 - wave, h - 3 + wave - y)
        c = wood(x, y, w, h, 51)
        c = mix(c, (222, 198, 152), step(26, 6, y) * .35)
        c = mix(c, BURNT, step(h - 46, h - 3, y) * .62 + step(12, 1, side) * .5)
        split = abs(y - h * .3 - (rough(x * .02, 9, 71) - .5) * 14)
        if x > w * .78:
            c = mix(c, BURNT, step(2.4, .6, split) * step(w * .78, w * .84, x) * .8)
        line = abs(y - (h - 15) - (rough(x * .015, 1, 81) - .5) * 3)
        c = mix(c, (214, 186, 138), step(4.5, 2.5, line) * .35)
        c = mix(c, BURNT, step(2.6, 1.2, line) * .85)
        return *c, step(0, 2.5, side)
    save(name, round(w / scale), round(h / scale), at)


def carving(name, cuts, side=112):
    """A sign cut with a knife and rubbed with red ochre: dark in the hollow, lit on its lower edge."""
    def at(x, y):
        u, v = (x / side * 2 - 1) * 1.08, (1 - y / side * 2) * 1.08
        u, v = u + (rough(x * .07, y * .07, 5) - .5) * .05, v + (rough(x * .07, y * .07, 15) - .5) * .05
        wide = .078 + .03 * (rough(x * .09, y * .09, 25) - .5)
        d, low = cut_distance(u, v, cuts), cut_distance(u - .035, v + .035, cuts)
        lit = step(wide + .035, wide - .01, low) * .75
        cut = step(wide, wide - .03, d)
        c = mix((236, 214, 168), BURNT, step(wide + .01, wide - .02, d))
        pigment = step(.72, .4, rough(x * .1, y * .1, 35))
        c = mix(c, mix(OCHRE_WORN, OCHRE, pigment), step(wide * .85, wide * .35, d) * (.55 + .4 * pigment))
        return *c, max(lit, cut)
    save(name, side, side, at)


if __name__ == "__main__":
    face("staff.png", 1536, 192, 1.5)
    for sign, cuts in SIGNS.items():
        carving(sign + ".png", cuts)
