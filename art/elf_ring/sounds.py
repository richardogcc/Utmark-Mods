# The sounds of the ring of lights, all made here (own work, CC0): a low hum that comes and goes, small far bells and
# dry wood; lights that catch one by one; lights that are pinched out.
# blender -b --factory-startup -P sounds.py -- OUT_DIR    (Blender's Python has numpy; ffmpeg on the PATH)
import sys, subprocess, numpy as np
OUT = sys.argv[sys.argv.index('--') + 1]; R = 44100; rng = np.random.default_rng(31)
def noise(n, lo, hi): f = np.fft.rfft(rng.normal(size=n)); k = np.fft.rfftfreq(n, 1 / R); o = np.fft.irfft(f * np.exp(-(k / hi) ** 4) * (1 - np.exp(-(k / lo) ** 4)), n); return o / np.abs(o).max()
def bell(f, s): t = np.arange(int(s * R)) / R; return sum(g * np.sin(2 * np.pi * f * m * t + p) * np.exp(-t * d) for m, g, d, p in ((1, 1, 2.2, 0), (2.76, .42, 4.1, 1), (5.4, .2, 8, 2), (.502, .35, 1.4, 0))) * np.minimum(1, t / .004)
def wood(f): t = np.arange(int(.16 * R)) / R; return (np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + .5 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 95)) + .25 * noise(len(t), 300, 3000) * np.exp(-t * 120)
def put(x, y, at, g, loop):
    for e, q in ((0, 1), (.17, .16), (.39, .08)):
        i = int((at + e) * R); k = (i + np.arange(len(y)))
        if loop: np.add.at(x, k % len(x), g * q * y)
        else: k = k[k < len(x)]; x[k] += g * q * y[:len(k)]
def save(name, x, peak):
    x = x / np.abs(x).max() * peak; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', f'{OUT}/{name}.ogg'], input=(x * 32767).astype('<i2').tobytes(), check=True)
    print(name, round(len(x) / R, 2), 's rms', round(float(20 * np.log10(np.sqrt((x ** 2).mean()))), 1), 'dBFS')
L = 24; n = L * R; t = np.arange(n) / R; x = np.zeros(n)
for f, g, c in ((98, .30, 2), (147, .22, 3), (196.5, .12, 5), (220, .07, 4)): f = round(f * L) / L; x += g * np.sin(2 * np.pi * f * t) * (.5 + .5 * np.sin(2 * np.pi * c * t / L + f)) ** 2      # voices with no words, whole turns
x += .16 * noise(n, 500, 1500) * (.5 + .5 * np.sin(2 * np.pi * 3 * t / L)) ** 2
scale = (587.3, 659.3, 784, 880, 1046.5)
for k in range(15): put(x, bell(scale[rng.integers(5)] * rng.uniform(.995, 1.005), 2.6), (k + rng.uniform(.1, .9)) * L / 15, .10 * rng.uniform(.3, 1), True)
for k in range(20): put(x, wood(rng.uniform(420, 760)), k * 1.2 + rng.uniform(-.06, .06) + .1, .20 * rng.uniform(.4, 1), True)
save('ring', x, .40)
n = int(6.5 * R); x = np.zeros(n)
for i in range(7):
    at = .8 + i * .62; d = int(.5 * R); q = np.arange(d) / R; put(x, noise(d, 250, 2200) * np.minimum(1, q / .05) * np.exp(-q * 9), at, .35, False); put(x, bell(scale[(i * 2) % 5], 1.8), at + .12, .16, False)
save('lit', x, .42)
n = int(4.5 * R); x = np.zeros(n)
for i in range(7): at = .1 + ((i * 3) % 7) * .33; d = int(.35 * R); q = np.arange(d) / R; put(x, noise(d, 120, 900) * np.minimum(1, q / .012) * np.exp(-q * 14), at, .8, False)
put(x, wood(300), 2.6, .5, False); put(x, wood(240), 2.95, .35, False); save('out', x, .45)
