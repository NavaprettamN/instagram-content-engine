"""Soundtrack for war-of-the-bucket: a mock-heroic march for shawm and drums at 116 bpm, effects, voice -> out/<slug>/mix.wav. All generated.
Usage: .venv/bin/python scripts/mix_war_of_the_bucket.py stories/war-of-the-bucket out/war-of-the-bucket"""
import sys, json, re, numpy as np, soundfile as sf
from pathlib import Path
SR = 48000; story, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
T = json.loads((story/"voice/timing.json").read_text()); D = np.ceil((T["duration"]+.9)*30)/30; N = int(D*SR); rng = np.random.default_rng(5)
nm = lambda s: re.sub("[^a-z0-9]", "", s.lower())
def at(l, w=None, n=0):
    L = next(x for x in T["lines"] if x["id"] == l); return L["start"] if w is None else [q[1] for q in L["words"] if nm(q[0]) == w][n]
tt = lambda d: np.arange(int(d*SR))/SR
def add(b, s, t, g=1.):
    i = int(t*SR)
    if i < 0: s, i = s[-i:], 0
    s = s[:max(0, len(b)-i)]; b[i:i+len(s)] += g*s
def noise(d, lo, hi):
    n = int(d*SR); X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1/SR); X *= np.exp(-(lo/np.maximum(f, 1))**4)*np.exp(-(f/hi)**4); x = np.fft.irfft(X, n); return x/np.abs(x).max()
hz = lambda m: 440*2**((m-69)/12)
env = lambda t, d, a, r: np.minimum(1, t/a)*np.minimum(1, np.maximum(0, d-t)/r)
# ---- instruments: shawm (nasal reed), low brass, plucked lute, side drum, bass drum
def shawm(m, d): t = tt(d); v = 1+.006*np.sin(2*np.pi*5.5*t)*np.minimum(1, t/.2); p = np.cumsum(v)/SR*2*np.pi*hz(m); return .5*sum(g*np.sin(k*p) for k, g in enumerate((.6, .8, 1, .7, .45, .3, .2, .12), 1))*env(t, d, .015, .04)
def horn(m, d): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.minimum(1, t*(30/k))/k**1.4 for k in range(1, 8))*env(t, d, .03, .06)
def lute(m, d=.5): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*(1+.0004*k*k)*t)*np.exp(-t*(4+3*k))/k**.9 for k in range(1, 9))*env(t, d, .002, .05)
def bass(f=68): t = tt(.4); return np.sin(2*np.pi*f*t*(1-.3*t))*np.exp(-t*10)+.2*noise(.4, 80, 900)*np.exp(-t*40)
def snare(g=1): t = tt(.12); return g*(noise(.12, 900, 6000)*np.exp(-t*38)+.4*np.sin(2*np.pi*190*t)*np.exp(-t*45))
# ---- music: G major march, two 8-bar strains of 4/4 halved; s = eighth note
E8 = 60/116/2; mus = np.zeros(N)
A = [("G", [(0, 79, 1), (1, 79, 1), (2, 83, 2), (4, 86, 3), (7, 83, 1)]), ("C", [(0, 84, 2), (2, 88, 2), (4, 86, 4)]), ("G", [(0, 83, 1), (1, 81, 1), (2, 79, 2), (4, 83, 2), (6, 79, 2)]), ("D", [(0, 81, 3), (3, 83, 1), (4, 81, 2), (6, 74, 2)]),
     ("G", [(0, 79, 1), (1, 79, 1), (2, 83, 2), (4, 86, 3), (7, 83, 1)]), ("C", [(0, 84, 2), (2, 88, 2), (4, 91, 4)]), ("D", [(0, 90, 1), (1, 88, 1), (2, 86, 2), (4, 84, 1), (5, 83, 1), (6, 81, 2)]), ("G", [(0, 79, 3), (3, 74, 1), (4, 79, 3)])]
B_ = [("Em", [(0, 76, 2), (2, 79, 2), (4, 83, 3), (7, 81, 1)]), ("Em", [(0, 79, 1), (1, 78, 1), (2, 76, 2), (4, 71, 4)]), ("Am", [(0, 72, 2), (2, 76, 2), (4, 81, 3), (7, 79, 1)]), ("D", [(0, 78, 2), (2, 81, 2), (4, 86, 4)])]
CH = {"G": (43, 50, (59, 62, 67)), "C": (48, 43, (60, 64, 67)), "D": (50, 45, (57, 62, 66)), "Em": (40, 47, (59, 64, 67)), "Am": (45, 52, (57, 60, 64))}; bars = A+B_+A[4:]
b = 0
while b*8*E8 < D:
    c, mel = bars[b % len(bars)]; r0, r1, up = CH[c]; t = b*8*E8
    for k, m in ((0, r0), (4, r1)): add(mus, bass(), t+k*E8, .5); add(mus, horn(m, E8*1.8), t+k*E8, .16)
    for k in (2, 6): [add(mus, lute(m), t+k*E8, .1) for m in up]
    for k, g in ((0, .1), (2, .16), (3, .09), (3.5, .09), (4, .1), (6, .16), (7, .09), (7.5, .09)): add(mus, snare(), t+k*E8, g)
    for k, m, d in mel: add(mus, shawm(m-12, d*E8*.9), t+k*E8, .17); add(mus, horn(m-24, d*E8*.9), t+k*E8, .06)
    b += 1
a = at
pts = [(0, 1.1), (a("hook", "and")-.06, 1.1), (a("hook", "and"), 0), (a("myth")-.05, 0), (a("myth"), .7), (a("myth", "war"), 1), (a("myth", "the")-.05, 1), (a("myth", "the"), 0), (a("army")-.05, 0), (a("army")+.05, .8), (a("army", "in"), .6), (a("army", "took")-.02, .3), (a("army", "took")+.05, 1), (a("army", "so"), 1.1),
    (a("odds")-.15, 1.25), (a("odds"), 0), (a("trick")-.05, 0), (a("trick")+.05, .5), (a("trick", "then"), 1.15), (a("races", "gates")-.03, 1.15), (a("races", "gates")+.25, 0), (a("races", "they", 1)-.1, 0), (a("races", "they", 1), 1.1), (a("bucket")-.1, 1.1), (a("bucket"), .08), (a("bucket", "stole"), .08), (a("bucket", "bucket"), .9),
    (a("end")-.05, 1), (a("end"), .5), (a("end", "castles")+.35, .6), (a("end", "but")-.05, 0), (a("end", "bucket")+.35, 0), (a("end", "bucket")+.45, 1.2), (a("ask")-.1, 1.2), (a("ask")+.1, .7), (a("ask", "charger")+.4, .7), (a("ask", "charger")+.6, 1.2), (D, 1.2)]
mus *= np.interp(np.arange(N)/SR, [p[0] for p in pts], [p[1] for p in pts])
# ---- effects
fx = np.zeros(N); B = .3
def thud(g=.6, f=70): t = tt(.3); return g*(np.sin(2*np.pi*f*t*(1-.6*t))*np.exp(-t*16)+.35*noise(.3, 80, 1200)*np.exp(-t*30))
def step(): d = .07; return noise(d, 250, 2200)*np.exp(-tt(d)*55)
def feet(t0, t1, g, n=2):
    k = int(np.ceil(t0/B))
    while k*B < t1: [add(fx, step(), k*B+.03*rng.random(), g*(.5+.5*rng.random())) for _ in range(n)]; k += 1
def whoosh(d=.35): t = tt(d); return noise(d, 400, 3500)*np.sin(np.pi*t/d)**2
def blip(f0=420, f1=1000): t = tt(.14); return np.sin(2*np.pi*(f0*t+(f1-f0)*t*t*3))*np.exp(-t*20)
def ding(m=86): t = tt(1.2); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(3+k))/k for k in (1, 2.76, 5.4))
def bell(m=45): t = tt(3.2); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(.8+.5*k))*g for k, g in ((1, .8), (2, 1), (2.4, .6), (3, .5), (4.2, .4), (5.4, .25)))
def wood(): t = tt(.18); return np.sin(2*np.pi*(180+140*rng.random())*t)*np.exp(-t*30)+.6*noise(.18, 300, 3000)*np.exp(-t*40)
def murmur(d): return noise(d, 180, 700)*(.6+.4*np.sin(2*np.pi*3.1*tt(d)))*env(tt(d), d, .4, .4)
def hoof(): t = tt(.09); return np.sin(2*np.pi*(240+80*rng.random())*t)*np.exp(-t*50)+.5*noise(.09, 200, 1800)*np.exp(-t*45)
def horses(t0, t1, g):
    t = t0
    while t < t1: [add(fx, hoof(), t+o, g*(.6+.4*rng.random())) for o in (0, .09, .2)]; t += .33
def clang(): t = tt(1.1); return sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*(4+f/500)) for f in (310, 523, 811, 1247, 1790))*.4+noise(1.1, 200, 3000)*np.exp(-t*16)
def crowd(d): t = tt(d); return noise(d, 300, 1700)*(.7+.3*np.sin(2*np.pi*5.3*t))*env(t, d, .1, min(.5, d*.4))
def squeak(): t = tt(.35); return np.sin(2*np.pi*np.cumsum(620+160*np.sin(2*np.pi*3*t))/SR)*env(t, .35, .05, .15)
h2, m2 = a("hook", "and"), a("myth")
feet(0, h2, .45, 6); add(fx, crowd(h2), 0, .3); add(fx, squeak(), h2+.25, .07); add(fx, squeak(), h2+1.0, .07); [add(fx, ding(84+4*i), a("hook", "still")+i*.14, .13) for i in range(3)]
[add(fx, thud(), a("myth", "war")+i*.16, .7) for i in (0, 1)]; add(fx, blip(300, 480), a("myth", "pettier"), .16)
[add(fx, wood(), a("army")+.2+i*.8, .3) for i in range(4)]; add(fx, whoosh(.5), a("army", "took")-.1, .5); add(fx, thud(1, 60), a("army", "took")+.1, 1); add(fx, crowd(.9), a("army", "castle"), .25)
t0, t1 = a("army", "so"), a("odds"); feet(t0, t1, .55, 14); add(fx, crowd(t1-t0), t0, .22); add(fx, blip(700, 260), a("odds", "fewer"), .25); [add(fx, wood(), a("odds", "eight")+i*.09, .14) for i in range(5)]
add(fx, whoosh(.4), a("trick", "splitting"), .4); horses(a("trick", "then"), a("trick", "two"), .5); add(fx, crowd(a("trick", "two")-a("trick", "then")), a("trick", "then"), .2); feet(a("trick", "two"), a("races", "to"), .5, 10); add(fx, crowd(a("races")-a("trick", "two")), a("trick", "two"), .4)
add(fx, clang(), a("races", "gates")+.2, .6); add(fx, thud(1, 50), a("races", "gates")+.2, 1.2); add(fx, blip(420, 700), a("races", "attack"), .16)
t0, t1 = a("races", "they", 1), a("bucket"); horses(t0, t1, .5); add(fx, crowd(t1-t0-1), t0, .16); add(fx, crowd(1.4), t1-1.45, .35)
[add(fx, step(), a("bucket")+i*.38, .4) for i in range(4)]; add(fx, squeak(), a("bucket", "stole")-.1, .1); [add(fx, ding(84+5*i), a("bucket", "bucket")-.1+i*.12, .16) for i in range(3)]; horses(a("bucket", "and"), a("end")-.05, .4)
add(fx, ding(79), a("end", "peace"), .14); [add(fx, thud(.6, 95), a("end", "modena")+.6+i*.3, .8) for i in range(3)]; add(fx, whoosh(.25), a("end", "but"), .3); add(fx, squeak(), a("end", "bucket"), .1); add(fx, thud(.9, 60), a("end", "bucket")+.42, 1)
add(fx, squeak(), a("ask")+.3, .08); add(fx, blip(300, 520), a("ask", "charger"), .16)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
