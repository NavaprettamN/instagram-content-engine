"""Soundtrack for einstein-brain: a sneaky pizzicato walk, effects, voice -> out/<slug>/mix.wav. All generated.
Usage: .venv/bin/python scripts/mix_einstein_brain.py stories/einstein-brain out/einstein-brain"""
import sys, json, re, numpy as np, soundfile as sf
from pathlib import Path
SR = 48000; story, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
T = json.loads((story/"voice/timing.json").read_text()); D = np.ceil((T["duration"]+.9)*30)/30; N = int(D*SR); rng = np.random.default_rng(9)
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
# ---- music: a sneaky pizzicato walk in D minor at 116 bpm with a clarinet-like lead (shawm, low) and finger snaps
E8 = 60/116/2; mus = np.zeros(N); a = at
def pizz(m, d=.3): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(9+4*k))/k for k in range(1, 6))
def clar(m, d): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*t)/k**1.2 for k in (1, 3, 5, 7))*env(t, d, .02, .05)
C = [(38, 45, (62, 65, 69)), (38, 45, (62, 65, 68)), (43, 38, (62, 67, 70)), (45, 40, (61, 64, 67)), (38, 45, (62, 65, 69)), (41, 36, (60, 65, 69)), (46, 41, (62, 65, 70)), (45, 40, (61, 64, 69))]
A = [[(0, 74, 1), (1, 77, 1), (3, 81, 2), (6, 80, 1), (7, 81, 1)], [(0, 77, 2), (3, 74, 3)], [(0, 79, 1), (1, 82, 1), (3, 79, 2), (6, 77, 1), (7, 76, 1)], [(0, 73, 2), (3, 76, 3)],
     [(0, 74, 1), (1, 77, 1), (3, 81, 2), (6, 86, 2)], [(0, 84, 1), (1, 81, 1), (3, 77, 3)], [(0, 82, 1), (2, 81, 1), (4, 79, 1), (6, 77, 1)], [(0, 76, 1), (1, 73, 1), (3, 69, 3)]]
b = 0
while b*8*E8 < D:
    t = b*8*E8; lo, hi, ch = C[b % 8]
    for q, m in ((0, lo), (2, hi), (4, lo), (6, hi)): add(mus, pizz(m, .4), t+q*E8, .34)
    for q in (1, 3, 5, 7): [add(mus, pizz(m), t+q*E8, .08) for m in ch]
    for q in (2, 6): add(mus, snare(), t+q*E8, .07)
    for q, m, d in A[b % 8]: add(mus, clar(m-12, d*E8*.9), t+q*E8, .12); add(mus, pizz(m), t+q*E8, .12)
    b += 1
Z = lambda t, g0, g1: [(t-.05, g0), (t+.05, g1)]
pts = [(0, 1.1), *Z(a("hook", "can"), 1.1, .25), *Z(a("who"), .25, .6), *Z(a("who", "dies"), .6, .2), *Z(a("take"), .2, .9), *Z(a("take", "his")-.05, .9, 0), *Z(a("take", "nobody"), 0, 1), *Z(a("son", "out"), 1, 0), *Z(a("son", "in"), 0, .9), *Z(a("jars", "then"), 1, .4),
       *Z(a("guess"), .4, 1.1), *Z(a("guess", "so"), 1.1, .3), *Z(a("answer"), .3, 0), *Z(a("trip"), 0, 1.2), *Z(a("last"), 1.2, .7), *Z(a("last", "nobody"), .7, .2), *Z(a("ask"), .2, 1.1), (D, 1.2)]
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
feet(.1, a("hook", "a"), .4, 1); add(fx, squeak(), a("hook", "brain"), .13); add(fx, thud(.8, 85), a("hook", "twenty"), .7); add(fx, blip(420, 1000), a("hook", "can"), .2)
add(fx, thud(.7, 85), a("who")+.2, .6); [add(fx, ding(76+(0, 4, 7, 12)[i]), a("who", "dies")+i*.16, .1) for i in range(4)]; add(fx, thud(.8, 80), a("who", "cremate"), .7)
add(fx, blip(300, 700), a("take", "keeps"), .18); add(fx, pop(), a("take", "his"), .8); [add(fx, ding(84+3*i), a("take", "brain")+i*.09, .11) for i in range(4)]; add(fx, thud(.7, 90), a("take", "nobody")+.35, .7)
add(fx, gasp(), a("son", "out")-.2, .5); add(fx, clang(), a("son", "out"), .2); add(fx, thud(.7, 90), a("son", "but")+.27, .7)
[add(fx, blip(400+50*i, 800+60*i), a("jars", "pieces")-.8+i*.06, .1) for i in range(14)]; [add(fx, ding(72+2*i), a("jars", "and", 1)+.35+i*.1, .12) for i in range(6)]; add(fx, thud(1, 65), a("jars", "then")+.7, 1)
feet(a("guess"), a("guess", "so"), .3, 1); add(fx, thud(.7, 90), a("guess")+.35, .6); [add(fx, tick(i % 2 == 0), a("guess", "so")+i*.27, .55) for i in range(12)]; add(fx, blip(420, 900), a("guess", "museum")-.15, .16); add(fx, blip(420, 900), a("guess", "bank")-.2, .16)
add(fx, blip(700, 200), a("answer"), .2); add(fx, squeak(), a("answer", "cider"), .15); add(fx, thud(1.1, 60), a("answer", "cooler"), 1.3); add(fx, clang(), a("answer", "cooler"), .15)
add(fx, motor(a("last")-a("trip")), a("trip"), .16); [add(fx, ring()[:int(.22*SR)], a("trip", "road")+o, .07) for o in (0, .28)]; add(fx, squeak(), a("trip", "trunk"), .14)
[add(fx, page(), a("last", "scientists")+o, .25) for o in (0, .35)]; add(fx, blip(700, 260), a("last", "nobody"), .16); add(fx, squeak(), a("last", "prove"), .1)
feet(a("ask"), D-.3, .35, 1); add(fx, rustle(.8), a("ask"), .14); add(fx, squeak(), a("ask", "everything")+.45, .14)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
