"""The grounds of the Runic Interface: two carved discs, a plank and a slab. Nothing but Python 3.
Run: python3 art/runic_interface/plates.py      (writes mods/runic_interface/ui/images/*.png). CC0 1.0."""
import math
import pathlib
import struct
import zlib

OUT = pathlib.Path(__file__).resolve().parents[2] / "mods/runic_interface/ui/images"

# The sixteen runes of the younger futhark as straight cuts: (x0, y0, x1, y1), the stave from 0 to 1, up is 1.
S = (0, 0, 0, 1)
RUNES = [
    [S, (0, .45, .34, .8), (0, .7, .3, 1)], [S, (0, 1, .32, .72), (.32, .72, .32, 0)], [S, (0, .8, .28, .6), (.28, .6, 0, .4)],
    [S, (-.25, .72, .25, .52), (-.25, .5, .25, .3)], [S, (0, 1, .3, .78), (.3, .78, 0, .55), (0, .55, .3, 0)], [S, (0, .7, .32, .95), (0, .4, .32, .65)],
    [S, (-.25, .65, .25, .35), (-.25, .35, .25, .65)], [S, (-.24, .62, .24, .38)], [S], [S, (-.24, .38, .24, .62)],
    [(-.16, 1, -.16, .45), (-.16, .5, .16, .5), (.16, .55, .16, 0)], [S, (0, 1, -.28, .72), (0, 1, .28, .72)],
    [S, (0, 1, .28, .8), (.28, .8, 0, .56), (0, .5, .28, .28), (.28, .28, 0, .04)], [S, (0, .62, -.3, .95), (0, .62, .3, .95)],
    [S, (0, 1, .3, .72)], [S, (0, .38, -.3, .05), (0, .38, .3, .05)]]


def mix(a, b, t):
    t = min(max(t, 0.0), 1.0)
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def step(a, b, x):
    t = min(max((x - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)


def grain(ix, iy, seed):
    n = (ix * 374761393 + iy * 668265263 + seed * 2147483647) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535


def noise(x, y, seed):
    ix, iy = math.floor(x), math.floor(y)
    fx, fy = x - ix, y - iy
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a = grain(ix, iy, seed) * (1 - fx) + grain(ix + 1, iy, seed) * fx
    b = grain(ix, iy + 1, seed) * (1 - fx) + grain(ix + 1, iy + 1, seed) * fx
    return a * (1 - fy) + b * fy


def rough(x, y, seed, octaves=4):
    return sum(noise(x * 2 ** o, y * 2 ** o, seed + o) * .5 ** (o + 1) for o in range(octaves)) / (1 - .5 ** octaves)


def cut_distance(px, py, cuts):
    best = 9.0
    for x0, y0, x1, y1 in cuts:
        dx, dy = x1 - x0, y1 - y0
        t = min(max(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy), 0), 1)
        best = min(best, math.hypot(px - x0 - dx * t, py - y0 - dy * t))
    return best


def save(name, w, h, at):
    rows = bytearray()
    for y in range(h):
        rows.append(0)
        for x in range(w):
            r, g, b, a = at(x + .5, y + .5)
            rows += bytes(min(max(int(v + .5), 0), 255) for v in (r, g, b, a * 255))
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / name).write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(bytes(rows), 9)) + chunk(b"IEND", b""))


BRONZE, BRONZE_DARK, VERDIGRIS = (138, 108, 66), (58, 43, 26), (74, 96, 80)
STONE, STONE_DARK, HOLLOW = (92, 87, 79), (48, 45, 41), (17, 14, 11)


def bronze(light, x, y, seed):
    worn = rough(x * .06, y * .06, seed)
    c = mix(BRONZE_DARK, BRONZE, .25 + .75 * light)
    return mix(mix(c, VERDIGRIS, step(.55, .75, worn) * .55), (214, 178, 118), step(.8, 1.0, light) * step(.35, .6, 1 - worn) * .6)


def disc(name, side, inner, count, turn):
    """A round stone with `count` runes between the hollow (`inner` of the radius) and a bronze rim."""
    half = side / 2
    def at(x, y):
        dx, dy = (x - half) / half, (y - half) / half
        r, a = math.hypot(dx, dy), math.atan2(dx, -dy)
        chip = (rough(x * .09 + 9, y * .09, 41) - .5) * .02
        alpha = 1 - step(.985 - 1.5 / half, .985, r + chip)
        if alpha <= 0:
            return 0, 0, 0, 0
        slope = -(dx + dy) / max(r, .01) * .7071  # the light comes from the top left
        rim, lip = .92, inner + .035
        if r > rim:
            across = (r - rim) / (.985 - rim)
            c = bronze(.5 + .5 * slope * math.cos(across * math.pi), x, y, 7)
            c = mix(c, HOLLOW, step(.12, 0, across) * .8)
            nail = min(math.hypot(dx - .952 * math.sin(k * math.pi / 4), dy + .952 * math.cos(k * math.pi / 4)) for k in range(8))
            c = mix(c, mix(BRONZE_DARK, (196, 160, 104), .5 + .5 * slope), step(.03, .018, nail))
        elif r > lip:
            speck = rough(x * .11, y * .11, 3)
            c = mix(STONE_DARK, STONE, .25 + .75 * speck)
            c = mix(c, (128, 121, 108), step(.66, .8, rough(x * .3, y * .3, 5)) * .5)
            c = mix(c, STONE_DARK, step(rim - .05, rim, r) * .7 + step(lip + .04, lip, r) * .6)
            slot = 2 * math.pi / count
            k = round((a - turn) / slot)
            off = a - turn - k * slot
            tall = (rim - lip) * .74
            u, v = r * math.sin(off) / tall, (r * math.cos(off) - (lip + (rim - lip) * .13)) / tall
            d = cut_distance(u, v, RUNES[(k * 5 + 3) % 16]) * tall * half
            edge = cut_distance(u + .05, v - .05, RUNES[(k * 5 + 3) % 16]) * tall * half
            width = max(side / 125, 1.25)
            c = mix(c, (14, 11, 9), step(width * 2.1, width * .8, edge) * .85)
            c = mix(c, mix((120, 98, 66), (222, 206, 170), step(.3, .6, rough(x * .12, y * .12, 11))), step(width * 1.35, width * .55, d))
        elif r > inner:
            c = bronze(.5 - .5 * slope, x, y, 13)
        else:
            c = mix(HOLLOW, (34, 29, 24), rough(x * .08, y * .08, 17) * .8)
            c = mix(c, (5, 4, 3), step(inner - .1, inner, r) * .8)
            alpha *= .9
        return *c, alpha
    save(name, side, side, at)


def plank(name, w, h):
    """Dark old wood between two bronze bands."""
    def at(x, y):
        bend = (rough(x * .012, 3, 23) - .5) * 5
        alpha = step(0, 2.2, min(y - 1 - bend * .5, h - 1 - y + bend * .4)) * step(0, 2, min(x - 1, w - 1 - x))
        lines = rough(x * .006, (y + bend) * .16, 29, 5)
        c = mix((30, 21, 14), (82, 59, 38), step(.25, .8, lines))
        c = mix(c, (14, 10, 7), step(.62, .7, rough(x * .02, (y + bend) * .45, 31)) * .65)
        c = mix(c, (108, 82, 56), step(4, 1.5, y - bend * .5) * .5)
        c = mix(c, (10, 7, 5), step(6, 1, h - y) * .7)
        band = h * .17
        side = min(x, w - x)
        if side < band:
            c = bronze(.35 + .45 * math.sin(side / band * math.pi) - .25 * (y / h), x, y, 37)
            for ny in (.22, .78):
                d = math.hypot(side - band / 2, y - h * ny) / (h * .055)
                c = mix(c, mix((190, 154, 100), BRONZE_DARK, .5 + (y - h * ny) / (h * .1)), step(1.25, .8, d))
        elif side < band + 3:
            c = mix(c, (8, 6, 4), .7)
        return *c, alpha * .96
    save(name, w, h, at)


def slab(name, w, h):
    """Slate for words: even, so that it may be stretched."""
    def at(x, y):
        side = min(x, y, w - x, h - y) + (rough(x * .05, y * .05, 43) - .5) * 7
        c = mix((27, 25, 23), (49, 46, 42), rough(x * .03, y * .06, 47))
        c = mix(c, (112, 92, 62), step(9, 7, side) * step(3, 5, side) * .7)
        return *c, step(1, 4, side) * .93
    save(name, w, h, at)


if __name__ == "__main__":
    disc("disc_large.png", 272, .70, 16, 0)
    disc("disc_small.png", 152, .685, 8, math.pi / 8)
    plank("plank.png", 876, 122)
    slab("slab.png", 480, 180)
