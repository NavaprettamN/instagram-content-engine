"""Soundtrack for taj-hidden: a heist march with a plucked lute and hand drums, effects, voice -> out/<slug>/mix.wav. All generated.
Usage: .venv/bin/python scripts/mix_taj_hidden.py stories/taj-hidden out/taj-hidden"""
import sys, json, re, numpy as np, soundfile as sf
from pathlib import Path
SR = 48000; story, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
T = json.loads((story/"voice/timing.json").read_text()); D = np.ceil((T["duration"]+.9)*30)/30; N = int(D*SR); rng = np.random.default_rng(12)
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
def piano(m, d=.4): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*(1+.0005*k*k)*t)*np.exp(-t*(3.2+2.2*k))/k**1.1 for k in range(1, 9))*env(t, d, .002, .06)
def tuba(m, d=.3): t = tt(d); return np.tanh(1.5*sum(np.sin(2*np.pi*hz(m)*k*t)/k**1.6 for k in range(1, 6)))*env(t, d, .015, .08)
# ---- music: a secret-job march on D with a raised third (D Eb F# G A Bb C), 112 bpm: drone, lute, hand drums, low brass
E8 = 60/112/2; mus = np.zeros(N); a = at
def dha(): t = tt(.34); return np.sin(2*np.pi*(95*t+14*np.exp(-t*18)))*np.exp(-t*9)
def na(): t = tt(.14); return (np.sin(2*np.pi*410*t)+.5*np.sin(2*np.pi*835*t))*np.exp(-t*34)+.2*noise(.14, 1500, 6000)*np.exp(-t*80)
def drone(m, d): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*t+k)*(1+.5*np.sin(2*np.pi*.9*t+k))/k for k in range(1, 9))*env(t, d, .05, .2)
C = [(38, 45), (38, 45), (39, 46), (38, 45), (43, 38), (43, 38), (39, 46), (45, 40)]
A = [[(0, 74, 1), (1, 75, 1), (2, 78, 2), (5, 79, 1), (6, 78, 1), (7, 75, 1)], [(0, 74, 3), (4, 69, 1), (5, 70, 1), (6, 72, 2)], [(0, 75, 1), (1, 78, 1), (2, 79, 2), (5, 82, 1), (6, 81, 1), (7, 79, 1)], [(0, 78, 3), (4, 75, 1), (5, 74, 3)],
     [(0, 79, 1), (1, 81, 1), (2, 82, 2), (5, 86, 1), (6, 84, 1), (7, 82, 1)], [(0, 81, 3), (4, 79, 1), (5, 78, 1), (6, 79, 2)], [(0, 82, 1), (1, 81, 1), (2, 79, 1), (3, 78, 1), (4, 75, 2), (6, 78, 2)], [(0, 76, 1), (2, 73, 1), (4, 69, 1), (6, 73, 2)]]
b = 0
while b*8*E8 < D:
    t = b*8*E8; lo, hi = C[b % 8]; add(mus, drone(50, 8*E8), t, .035)
    for q, m in ((0, lo), (3, hi), (4, lo), (6, hi)): add(mus, tuba(m, .24), t+q*E8, .2)
    for q in (0, 3, 6): add(mus, dha(), t+q*E8, .5)
    for q in (1, 2, 4, 5, 7): add(mus, na(), t+q*E8, .13 if q % 2 else .08)
    for q, m, d in A[b % 8]: add(mus, lute(m, .7), t+q*E8, .3); add(mus, lute(m-12, .6), t+q*E8+.012, .14)
    b += 1
Z = lambda t, g0, g1: [(t-.05, g0), (t+.05, g1)]
pts = [(0, 1), *Z(a("hook", "how"), 1, .15), *Z(a("why"), .15, .8), *Z(a("why", "planes"), .8, .35), *Z(a("glow"), .35, .7), *Z(a("light", "nope")-.1, .7, 0), *Z(a("cloth"), 0, 1), *Z(a("cloth", "eight"), 1, .3), *Z(a("sew"), .3, 1), *Z(a("wrap"), 1, 1.3), *Z(a("wrap", "done"), 1.3, .9),
       *Z(a("pilot"), .9, .12), *Z(a("found"), .12, 0), *Z(a("found", "under"), 0, .8), *Z(a("last", "then"), .8, 1.3), *Z(a("again"), 1.3, .7), *Z(a("again", "because"), .7, .4), *Z(a("fold"), .4, .2), *Z(a("fold", "somebody"), .2, 1.2), (D, 1.3)]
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
def bark(f=420, g=1): t = tt(.16); p = 2*np.pi*np.cumsum(f*(1+.5*np.exp(-t*20)-.9*t))/SR; return g*np.tanh(2*(np.sin(p)+.5*np.sin(2*p)+.3*noise(.16, 500, 2500)))*env(t, .16, .01, .08)*np.exp(-t*8)
def whine(): t = tt(.7); return np.sin(2*np.pi*np.cumsum(900-260*t+30*np.sin(2*np.pi*7*t))/SR)*env(t, .7, .1, .3)
def page(): t = tt(.42); return noise(.42, 900, 7000)*(np.sin(np.pi*t/.42)**2)*(1+.6*np.sin(2*np.pi*22*t))
def ring(): t = tt(.75); return (np.sin(2*np.pi*1320*t)+np.sin(2*np.pi*1660*t))*(np.sin(2*np.pi*21*t) > 0)*env(t, .75, .005, .1)
def whistle(): t = tt(.9); return sum(np.sin(2*np.pi*f*t) for f in (587, 740, 880))*env(t, .9, .06, .25)+.3*noise(.9, 1500, 6000)*env(t, .9, .06, .25)
def motor(d): t = tt(d); return (np.sign(np.sin(2*np.pi*58*t))*.4+np.sin(2*np.pi*117*t)*.6+.5*noise(d, 80, 900))*(.7+.3*np.sin(2*np.pi*14*t))*env(t, d, .2, .4)
def purr(d): t = tt(d); return (np.sin(2*np.pi*70*t)+.8*noise(d, 60, 500))*(.5+.5*np.sin(2*np.pi*24*t))*np.sin(np.pi*t/d)**.7
def rustle(d=.5): t = tt(d); return noise(d, 1500, 9000)*np.sin(np.pi*t/d)*(.6+.4*np.sign(np.sin(2*np.pi*23*t)))
def wind(d): t = tt(d); return noise(d, 150, 1100)*(.6+.4*np.sin(2*np.pi*1.3*t))*env(t, d, .3, .4)
def cough(): t = tt(.2); return noise(.2, 200, 1600)*np.exp(-t*20)*env(t, .2, .01, .08)+.4*np.sin(2*np.pi*150*t)*np.exp(-t*24)
def pop(): t = tt(.22); return noise(.22, 200, 3500)*np.exp(-t*30)+.9*np.sin(2*np.pi*(120*t-90*t*t))*np.exp(-t*20)
def gasp(): t = tt(.5); return noise(.5, 700, 3500)*(t/.5)*env(t, .5, .1, .06)
def snore(): t = tt(1); return noise(1, 80, 700)*(.5+.5*np.sin(2*np.pi*27*t))*np.sin(np.pi*t)
def tick(hi=True): t = tt(.03); return noise(.03, 2500, 9000)*np.exp(-t*160)*(1 if hi else .7)
def musicbox(m): t = tt(1.4); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(2.4+k))/k for k in (1, 3, 5.4))
def boom(): t = tt(1.1); return np.sin(2*np.pi*(62*t-14*t*t))*np.exp(-t*5)+.8*noise(1.1, 50, 900)*np.exp(-t*5)
def fly(d): t = tt(d); return motor(d)*(.25+.75*np.exp(-((t/d-.62)/.3)**2))
def sand(d): t = tt(d); return noise(d, 2500, 9000)*env(t, d, .2, .3)
def heart(): t = tt(.5); return np.sin(2*np.pi*52*t)*np.exp(-t*14)+.7*np.sin(2*np.pi*52*np.maximum(0, t-.17))*np.exp(-np.maximum(0, t-.17)*14)*(t > .17)
add(fx, blip(420, 1000), a("hook", "hide"), .2); add(fx, fly(2.2), a("hook", "and")-.3, .45); add(fx, squeak(), a("hook", "how"), .12); add(fx, thud(.8, 80), a("hook", "how"), .5)
add(fx, page(), a("why")+.2, .4); add(fx, thud(.8, 75), a("why", "war"), .7); add(fx, fly(2.9), a("why", "on")-.1, .4); [add(fx, boom(), a("why", w)-.06, .8) for w in ("attack", "airfield", "in")]; [add(fx, whistle()[:int(.4*SR)], a("why", w)-.5, .03) for w in ("attack", "airfield")]
add(fx, ding(81), a("glow", "white"), .1); add(fx, ding(86), a("glow", "marble"), .12); add(fx, blip(300, 800), a("glow", "moon"), .16); add(fx, ding(74), a("glow", "full"), .12)
add(fx, clang(), a("light", "switch"), .2); add(fx, thud(.9, 90), a("light", "switch")+.1, .8); [add(fx, tick(i % 2 == 0), a("light", "switch")+.25+i*.07, .5) for i in range(8)]; add(fx, blip(600, 180), a("light", "nope"), .2); [add(fx, ding(84+4*i), a("light", "still")+i*.07, .1) for i in range(4)]
add(fx, motor(1.9)*.5+.4*noise(1.9, 60, 400), a("cloth"), .16); feet(a("cloth"), a("cloth", "trees"), .4); add(fx, whoosh(.5), a("cloth", "eight")-.45, .35); add(fx, boom(), a("cloth", "eight")-.04, 1.3); add(fx, squeak(), a("cloth", "eight")+.15, .16); add(fx, clang(), a("cloth", "eight"), .12)
t0 = a("sew")-.1
while t0 < a("sew", "takes")-.2: add(fx, pop(), t0+.3, .35); add(fx, whoosh(.25), t0+.05, .2); t0 += .52
[add(fx, ding(88+(i % 5)), a("sew", "sixtythree")+i*.045, .035) for i in range(30)]; [add(fx, pop(), a("sew", "sixtythree")+i*.11, .2) for i in range(12)]
add(fx, rustle(1.7), a("wrap"), .22); add(fx, wind(3), a("wrap"), .2); add(fx, whoosh(.5), a("wrap", "one")-.1, .35); add(fx, bell(57)[:SR], a("wrap", "one"), .12); add(fx, whoosh(.5), a("wrap", "two")-.1, .35); add(fx, bell(57)[:SR], a("wrap", "two"), .12); [add(fx, ding(74+(0, 4, 7, 12)[i]), a("wrap", "done")+i*.07, .14) for i in range(4)]
add(fx, motor(a("found", "under")-a("pilot")), a("pilot"), .18); [add(fx, blip(900, 900), a("pilot", w), .2) for w in ("three", "two", "one")]; [add(fx, heart(), a("pilot", "can")+i*.55, .7) for i in range(4)]; add(fx, blip(500, 1400), a("found"), .24); add(fx, rustle(.5), a("found", "under"), .25); add(fx, squeak(), a("found", "blanket"), .14)
[add(fx, tick(i % 2 == 0), a("last")+.1+i*.075, .45) for i in range(17)]; add(fx, thud(.8, 85), a("last", "nineteen")+.2, .6); add(fx, whoosh(.9), a("last", "ends"), .5); add(fx, rustle(1.2), a("last", "and"), .25); [add(fx, ding(79+(0, 4, 7, 12)[i]), a("last", "off")+.1+i*.08, .13) for i in range(4)]
add(fx, blip(420, 900), a("again", "again"), .18); add(fx, sand(1.9), a("again", "sand")-.05, .2); add(fx, gasp(), a("again", "marble")-.15, .3); add(fx, ding(86), a("again", "marble"), .12)
add(fx, rustle(1.2), a("fold"), .14); add(fx, thud(.9, 70), a("fold", "somebody"), .8); [add(fx, rustle(.5), a("fold", "somebody")+.1+i*.45, .22) for i in range(4)]; add(fx, squeak(), a("fold", "fold")+.35, .15)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
