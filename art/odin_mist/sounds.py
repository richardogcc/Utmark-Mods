# The sounds of Odin among the Mist. Wind, whispers and wings are made here from noise (own work, CC0);
# the ravens' voices are cut from CC0 field recordings (see CREDITS.md).
# blender -b --factory-startup -P sounds.py -- RAVEN_DIR OUT_DIR    (Blender's Python has numpy; ffmpeg on the PATH)
# RAVEN_DIR has five cuts of recordings on freesound.org, all CC0, mono at 44.1 kHz with a high-pass at 180 Hz:
#   night_raven_oneshot_01.ogg  572720 (TRP)         from  0.68 s, 0.85 s long
#   night_raven_oneshot_03.ogg  572720 (TRP)         from  2.52 s, 1.00 s long
#   night_raven_oneshot_08.ogg  519591 (Nivatius)    from  4.88 s, 0.70 s long
#   night_raven_oneshot_09.ogg  519591 (Nivatius)    from  8.42 s, 0.90 s long
#   night_raven_oneshot_11.ogg  849152 (inspire153)  from  3.68 s, 0.95 s long
# ffmpeg -ss 0.68 -t 0.85 -i 572720.mp3 -af highpass=f=180 -ac 1 -ar 44100 RAVEN_DIR/night_raven_oneshot_01.ogg
import sys,subprocess,numpy as np
SRC,OUT=sys.argv[sys.argv.index('--')+1:][:2]; R=44100; rng=np.random.default_rng(13)
def band(n,lo,hi,loop=True):
    f=np.fft.rfft(rng.normal(size=n)); k=np.fft.rfftfreq(n,1/R); f*=np.exp(-(k/hi)**4)*(1-np.exp(-(k/lo)**4)); o=np.fft.irfft(f,n); return o/np.abs(o).max()
def slow(n,hz): f=np.fft.rfft(rng.normal(size=n)); k=np.fft.rfftfreq(n,1/R); f[(k>hz)|(k==0)]=0; o=np.fft.irfft(f,n); return (o-o.min())/(o.max()-o.min())
def save(name,x,peak):
    x=x/np.abs(x).max()*peak; raw=(x*32767).astype('<i2').tobytes(); subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-c:a','libvorbis','-q:a','4','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact',f'{OUT}/{name}.ogg'],input=raw,check=True); print(name,round(len(x)/R,2),'s rms',round(float(20*np.log10(np.sqrt((x**2).mean()))),1),'dBFS')
def raven(i): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{SRC}/night_raven_oneshot_{i:02d}.ogg','-f','f32le','-ar',str(R),'-ac','1','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def bell(n,a,b): t=np.arange(n)/n; return np.minimum(1,t/a)**1.5*np.minimum(1,(1-t)/b)**1.5
def syllable(d,f1,f2,f3,s=0.):      # breath through a mouth: noise in three moving bands, nothing that can be made out
    n=int(d*R); k=np.fft.rfftfreq(n,1/R); out=np.zeros(n)
    for f,w,g in ((f1,140,.8),(f2,200,1.0),(f3,420,.55),(6200,1500,s)): h=np.fft.rfft(rng.normal(size=n))*np.exp(-((k-f)/w)**2); q=np.fft.irfft(h,n); out+=g*q/max(1e-9,np.abs(q).max())
    return out*bell(n,.25,.55)
# the presence: 26 s that close on themselves
n=26*R; g=slow(n,.22); wind=band(n,90,420)*(.35+.65*g)+.5*band(n,420,900)*slow(n,.35)**2; hum=band(n,38,85)*(.5+.5*slow(n,.12)); x=.62*wind+.30*hum
V=((420,1050,2500),(620,1250,2550),(360,1900,2650),(330,820,2400),(520,1500,2500))
for start in (2.4,8.9,13.2,19.8):
    t=start+rng.uniform(-.3,.3)
    for _ in range(rng.integers(4,8)):
        d=rng.uniform(.16,.42); s=syllable(d,*V[rng.integers(len(V))],s=.9 if rng.random()<.35 else .08); i=int(t*R)%n; idx=(i+np.arange(len(s)))%n; x[idx]+=.15*rng.uniform(.6,1)*s; echo=(idx+int(.19*R))%n; x[echo]+=.05*s; t+=d*rng.uniform(.75,1.15)
save('presence',x,.42)
# he comes: air drawn in, a low swell, one far croak
n=int(5.5*R); t=np.arange(n)/R; x=band(n,60,300)*np.interp(t,[0,3.2,3.9,5.5],[0,1,.35,0])**1.6+.35*band(n,500,2200)*np.interp(t,[0,3.2,3.5,5.5],[0,.5,.08,0])**2
r=raven(9); r=np.convolve(r,np.ones(5)/5,'same'); i=int(3.55*R); x[i:i+len(r)]+=.55*r/np.abs(r).max(); [x.__setitem__(slice(i+int(e*R),i+int(e*R)+len(r)),x[i+int(e*R):i+int(e*R)+len(r)]+g_*r/np.abs(r).max()) for e,g_ in ((.31,.16),(.55,.08))]
save('arrive',x,.5)
# he goes: wings, and the air closing after him
n=int(4.5*R); t=np.arange(n)/R; x=.6*band(n,70,380)*np.interp(t,[0,.9,2.2,4.5],[0,1,.4,0])
b=.10
for k in range(13):
    for off in (0,.037):
        d=int(.13*R); i=int((b+off)*R); w=band(d,180,1500)*bell(d,.18,.6)*(1-k/15); x[i:i+d]+=.75*w
    b+=.155+.012*k*.4
save('leave',x,.5)
def calls(name,plan,L,pitch):
    n=int(L*R); x=np.zeros(n)
    for at,i,g in plan:
        r=raven(i); m=int(len(r)/pitch); r=np.interp(np.arange(m)*pitch,np.arange(len(r)),r); j=int(at*R)
        for e,q in ((0,1),(.23,.14),(.47,.06)): k=j+int(e*R); q_=min(m,n-k); x[k:k+q_]+=g*q*r[:q_]/np.abs(r).max()
    save(name,x,.6)
calls('ravens',((0.05,1,1),(1.15,3,.8),(4.3,8,.55),(4.95,8,.4),(8.2,11,.9)),10.2,.94)
