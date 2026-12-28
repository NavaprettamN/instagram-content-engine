"""Sound for the channel opening and closing (src/brand). Usage: .venv/bin/python scripts/mix_brand.py stories/channel-outro out/brand <intro|outro>   -> out/brand/<part>.wav"""
import sys, json, re, numpy as np, soundfile as sf
from pathlib import Path
SR = 48000; story, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
T = json.loads((story/"voice/timing.json").read_text()); PART = sys.argv[3]; D = 4.0 if PART == "intro" else 16.0; N = int(D*SR); rng = np.random.default_rng(12)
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
# ---- music: each piece is (bpm, chords per bar as root+quality, melody per bar as (eighth, note, length), players)
def flute(m, d): t = tt(d); v = 1+.005*np.sin(2*np.pi*5*t)*np.minimum(1, t/.3); p = np.cumsum(v)/SR*2*np.pi*hz(m); return (np.sin(p)+.25*np.sin(2*p)+.08*np.sin(3*p))*env(t, d, .04, .08)
def pad(m, d): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*(k+q)*t)/k**1.6 for k in (1, 2, 3, 4) for q in (-.002, .002))*env(t, d, .35, .4)*.5
def pluck(m): t = tt(.28); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(13+4*k))/k for k in range(1, 7))*env(t, .28, .002, .05)
def shaker(): t = tt(.06); return noise(.06, 4500, 13000)*np.exp(-t*60)
CH = {"M": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 10)}
MARCH = (112, [(43, "M"), (43, "M"), (48, "M"), (50, "7"), (43, "M"), (40, "m"), (45, "m"), (50, "7")], [[(0, 74, 2), (2, 71, 1), (3, 74, 1), (4, 79, 3), (7, 78, 1)], [(0, 76, 2), (2, 74, 2), (4, 71, 4)], [(0, 72, 2), (2, 76, 1), (3, 79, 1), (4, 76, 4)], [(0, 74, 2), (2, 72, 2), (4, 69, 3)], [(0, 74, 2), (2, 71, 1), (3, 74, 1), (4, 79, 3), (7, 81, 1)], [(0, 83, 3), (3, 81, 1), (4, 79, 4)], [(0, 76, 2), (2, 79, 2), (4, 78, 2), (6, 76, 2)], [(0, 74, 6)]], "march")
HOPE = (84, [(48, "M"), (45, "m"), (41, "M"), (43, "M"), (48, "M"), (40, "m"), (41, "M"), (43, "7")], [[(0, 76, 3), (3, 74, 1), (4, 72, 4)], [(0, 72, 2), (2, 76, 2), (4, 79, 4)], [(0, 77, 3), (3, 76, 1), (4, 72, 4)], [(0, 74, 6)], [(0, 76, 2), (2, 79, 2), (4, 84, 4)], [(0, 83, 3), (3, 79, 1), (4, 76, 4)], [(0, 77, 2), (2, 76, 2), (4, 74, 2), (6, 72, 2)], [(0, 74, 6)]], "soft")
SNEAK = (100, [(45, "m"), (45, "m"), (41, "M"), (40, "7")], [[(0, 69, 1), (3, 72, 1), (4, 71, 1), (6, 69, 1)], [(2, 76, 1), (4, 75, 1), (6, 76, 1)], [(0, 77, 1), (3, 76, 1), (4, 72, 1), (6, 69, 1)], [(0, 71, 1), (2, 68, 1), (4, 64, 2)]], "sneak")
CHASE = (152, [(45, "m"), (43, "M"), (41, "M"), (40, "7"), (45, "m"), (48, "M"), (50, "m"), (40, "7")], [[(0, 81, 1), (1, 81, 1), (2, 84, 1), (3, 81, 1), (4, 88, 2), (6, 86, 1), (7, 84, 1)], [(0, 83, 1), (1, 83, 1), (2, 86, 1), (3, 83, 1), (4, 79, 3)], [(0, 81, 1), (1, 84, 1), (2, 81, 1), (3, 77, 1), (4, 81, 3)], [(0, 80, 2), (2, 83, 2), (4, 88, 3)], [(0, 81, 1), (1, 81, 1), (2, 84, 1), (3, 81, 1), (4, 88, 2), (6, 86, 1), (7, 84, 1)], [(0, 88, 2), (2, 86, 1), (3, 84, 1), (4, 79, 3)], [(0, 81, 2), (2, 77, 1), (3, 81, 1), (4, 86, 2), (6, 84, 2)], [(0, 83, 2), (2, 80, 2), (4, 76, 3)]], "chase")
POMP = (92, [(50, "M"), (55, "M"), (45, "7"), (50, "M")], [[(0, 74, 1), (2, 78, 1), (4, 81, 2), (7, 78, 1)], [(0, 79, 1), (2, 83, 1), (4, 79, 2)], [(0, 76, 1), (2, 79, 1), (4, 73, 2), (7, 76, 1)], [(0, 74, 1), (4, 69, 1), (6, 74, 1)]], "pomp")
def play(P, t0, t1, g=1.):
    bpm, chords, tune, kind = P; e8 = 60/bpm/2; b = 0; buf = np.zeros(int((t1-t0+3)*SR))
    while b*8*e8 < t1-t0:
        t = b*8*e8; r, q = chords[b % len(chords)]; c = [r+12+x for x in CH[q]]; mel = tune[b % len(tune)]; rest = kind != "chase" and b % 16 >= 12   # the tune rests now and then
        if kind == "soft":
            for x in c: add(buf, pad(x, 8*e8), t, .07)
            for k2 in range(8): add(buf, lute(c[(0, 1, 2, 1)[k2 % 4]]+12, .8), t+k2*e8, .07)
            add(buf, horn(r, 7*e8), t, .06)
        elif kind == "sneak":
            for k2 in (0, 4): add(buf, pluck(r), t+k2*e8, .4)
            for k2 in (2, 6): [add(buf, pluck(x+12), t+k2*e8, .1) for x in c]
            for k2 in range(8): add(buf, shaker(), t+k2*e8, .03 if k2 % 2 else .06)
        else:
            for k2 in (0, 4): add(buf, bass(68), t+k2*e8, .5); add(buf, horn(r if k2 == 0 else r-5, 1.7*e8), t+k2*e8, .17)
            for k2 in ((2, 6) if kind != "chase" else (1, 3, 5, 7)): [add(buf, (horn if kind == "march" else lute)(x+(0 if kind == "march" else 12), e8*.7), t+k2*e8, .045 if kind == "march" else .1) for x in c]
            for k2, g2 in {"march": ((2, .3), (3, .12), (3.5, .12), (6, .3), (7, .15)), "chase": ((1, .2), (2, .34), (3, .16), (5, .2), (6, .34), (7, .22), (7.5, .16)), "pomp": ((2, .1), (6, .1))}[kind]: add(buf, snare(), t+k2*e8, g2)
        if not rest:
            for k2, m, d in mel: add(buf, {"march": flute, "soft": flute, "sneak": lambda m, d: pluck(m), "chase": lambda m, d: lute(m, max(.25, d)), "pomp": shawm}[kind](m, d*e8*.92), t+k2*e8, {"march": .16, "soft": .15, "sneak": .3, "chase": .2, "pomp": .1}[kind]*(.8 if kind == "march" and b % 16 > 7 else 1))
        b += 1
    n = int((t1-t0)*SR); buf = buf[:n]; buf /= rms0(buf)*10; f = int(.35*SR); buf[:int(.03*SR)] *= np.linspace(0, 1, int(.03*SR)); buf[-f:] *= np.linspace(1, 0, f); add(mus, buf, t0, g)
rms0 = lambda x: np.sqrt(np.mean(x**2))
mus = np.zeros(N); a = at; 
if PART == "intro": [add(mus, horn(m, d)*.9+flute(m+12, d)*.5, 1.6+t, .16) for t, m, d in ((0, 55, .16), (.18, 55, .16), (.36, 59, .16), (.54, 62, 1.5), (.54, 55, 1.5), (.54, 67, 1.5))]; [add(mus, snare(), 1.0+i*.075, .1+.02*i) for i in range(8)]; add(mus, bass(60), 2.14, 1.2)
else: play(MARCH, 0, D, 1.1)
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
def gunfire(t0, t1, g=.5):
    t = t0
    while t < t1: add(fx, noise(.11, 150, 3500)*np.exp(-tt(.11)*34), t, g*(.8+.4*rng.random())); t += .105
def motor(d): t = tt(d); return (np.sign(np.sin(2*np.pi*38*t))*.35+np.sin(2*np.pi*76*t)*.6+.5*noise(d, 80, 700))*(.75+.25*np.sin(2*np.pi*11*t))*env(t, d, .3, .4)
def drum(d=1.2): t = tt(d); return (np.sin(2*np.pi*72*t)*np.exp(-t*9)+np.roll(np.sin(2*np.pi*66*t)*np.exp(-t*9), int(.17*SR))*(t > .17))*env(t, d, .004, .1)   # an emu's boom
def rainy(d): return noise(d, 700, 9000)*env(tt(d), d, .4, .5)
def crickets(d): t = tt(d); return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*27*t) > .2)*(np.sin(2*np.pi*1.3*t) > .1)*env(t, d, .2, .2)
def stamp(g=1): add_ = thud(1.1, 60); return g*add_
def run(t0, t1, g=.5, n=3): feet(t0, t1, g, n); [add(fx, thud(.25, 90), q) for q in np.arange(t0, t1, .33)]
def dings(t, m=86, n=3, g=.12): [add(fx, ding(m+3*i), t+i*.11, g) for i in range(n)]
if PART == "intro":
    run(0, 2.4, 1.1, 6); add(fx, whoosh(.8), .9, .8); add(fx, stamp(), 1.6, 1.4); add(fx, stamp(), 1.83, 1.2); add(fx, drum(), 2.5, 2); dings(2.3, 86, 4, .12)
else:
    [add(fx, thud(.8, 90), q, 1) for q in (.55, .78)]; dings(a("sub", "subscribe"), 86, 4, .16); add(fx, drum(), a("sub", "waiting")+.6, 1.8); add(fx, drum(), 12, 1.4)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
if PART == "intro": vo += 1e-9
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= 0 if PART == "intro" else .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= (.11 if PART == "intro" else .05)/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/(PART+".wav"), np.stack([x, x], 1), SR)
0 and print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
