"""Soundtrack for eiffel-sale: an accordion waltz, effects, voice -> out/<slug>/mix.wav. All generated.
Usage: .venv/bin/python scripts/mix_eiffel_sale.py stories/eiffel-sale out/eiffel-sale"""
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
# ---- music: a Paris waltz in A minor at 168 bpm: tuba on one, soft chords on two and three, accordion on top
Q = 60/168; mus = np.zeros(N); a = at
def acc(m, d): t = tt(d); return sum(g*np.sin(2*np.pi*hz(m)*k*q*t+k) for q in (.996, 1, 1.004) for k, g in enumerate((1, .7, .55, .3, .22, .12), 1))/3*env(t, d, .02, .05)
C = [(33, (57, 60, 64)), (33, (57, 60, 64)), (38, (57, 62, 65)), (38, (57, 62, 65)), (28, (56, 59, 64)), (28, (56, 62, 64)), (33, (57, 60, 64)), (28, (56, 59, 64)),
     (41, (57, 60, 65)), (41, (57, 60, 65)), (36, (55, 60, 64)), (36, (55, 60, 64)), (28, (56, 59, 64)), (28, (56, 62, 64)), (33, (57, 60, 64)), (33, (57, 60, 64))]
A = [[(0, 76, 2), (2, 75, .5), (2.5, 76, .5)], [(0, 81, 2), (2, 76, 1)], [(0, 77, 1.5), (1.5, 76, .5), (2, 74, 1)], [(0, 69, 3)], [(0, 71, 1), (1, 74, 1), (2, 77, 1)], [(0, 76, 1.5), (1.5, 74, .5), (2, 71, 1)], [(0, 72, 1), (1, 69, 1), (2, 72, 1)], [(0, 71, 2), (2, 68, 1)],
     [(0, 81, 1.5), (1.5, 79, .5), (2, 77, 1)], [(0, 72, 2), (2, 77, 1)], [(0, 79, 1.5), (1.5, 77, .5), (2, 76, 1)], [(0, 72, 3)], [(0, 74, 1), (1, 71, 1), (2, 68, 1)], [(0, 71, .5), (.5, 74, .5), (1, 77, 1), (2, 80, 1)], [(0, 81, 2), (2, 76, 1)], [(0, 69, 2.5)]]
b = 0
while b*3*Q < D:
    t = b*3*Q; lo, ch = C[b % 16]; add(mus, tuba(lo+12 if lo < 33 else lo, .34), t, .2)
    for q in (1, 2): [add(mus, acc(m, .16), t+q*Q, .05) for m in ch]; add(mus, snare(), t+q*Q, .03)
    for o, m, d in A[b % 16]: add(mus, acc(m, d*Q*.94), t+o*Q, .17); add(mus, lute(m-12, d*Q+.2), t+o*Q, .08)
    b += 1
Z = lambda t, g0, g1: [(t-.05, g0), (t+.05, g1)]
pts = [(0, 1.1), *Z(a("hook", "he"), 1.1, .5), *Z(a("hook", "and"), .5, .8), *Z(a("hook", "can"), .8, .2), *Z(a("who"), .2, 1.1), *Z(a("meet", "scrap", 1), 1, 0), *Z(a("secret"), 0, .12), *Z(a("buyer"), .12, 1), *Z(a("run"), 1, 1.2), *Z(a("guess"), 1.2, .3),
       *Z(a("guess", "you")-.1, .3, 0), *Z(a("answer", "imagine"), 0, .7), *Z(a("last"), .7, 1.1), *Z(a("last", "this"), 1.1, 0), *Z(a("last", "told"), 0, 1.1), *Z(a("ask"), 1.1, 1), (D, 1.2)]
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
add(fx, thud(1, 75), a("hook", "sold"), 1.1); add(fx, blip(700, 260), a("hook", "didnt"), .18); [add(fx, ring(), a("hook", "never")+o, .06) for o in (0, .9)]; add(fx, blip(420, 1000), a("hook", "can"), .2)
add(fx, thud(.8, 80), a("who"), .8); feet(a("who"), a("who", "orders"), .25, 1); add(fx, page(), a("who", "fake")-.05, .4); add(fx, thud(1, 70), a("who", "fake")+.5, 1.1); add(fx, thud(.7, 95), a("who", "and")+.45, .7); [add(fx, ding(79+4*i), a("who", "job")+i*.09, .1) for i in range(3)]
add(fx, murmur(3.6), a("meet"), .3); feet(a("meet"), a("meet", "dealers"), .3, 3); add(fx, squeak(), a("meet", "tower"), .1); [add(fx, page(), a("meet", "costs")+o, .22) for o in (0, .4, .8, 1.2)]; add(fx, thud(.7, 95), a("meet", "selling")+.2, .7); add(fx, clang(), a("meet", "scrap", 1), .3); add(fx, squeak(), a("meet", "scrap", 1)+.3, .13)
add(fx, whoosh(.5), a("secret"), .25); add(fx, gasp(), a("secret", "secret")+.1, .35)
[add(fx, ding(84+3*i), a("buyer", "wants")+i*.14, .09) for i in range(5)]; add(fx, rustle(.6), a("buyer", "pays"), .3); add(fx, ding(91), a("buyer", "bribe"), .2)
feet(a("run", "runs")-.4, a("guess")-.1, .5, 3); add(fx, whoosh(.6), a("run", "runs"), .5); add(fx, thud(.7, 90), a("run", "austria"), .6)
add(fx, blip(420, 900), a("guess"), .14); [add(fx, tick(i % 2 == 0), a("guess", "stay")+i*.27, .55) for i in range(12)]; add(fx, blip(500, 1100), a("guess", "you"), .2)
add(fx, blip(900, 200), a("answer", "embarrassed"), .28); add(fx, thud(.8, 80), a("answer", "embarrassed"), .8); add(fx, crowd(1.3), a("answer", "bought"), .25); add(fx, squeak(), a("answer", "bought"), .12)
feet(a("last"), a("last", "back"), .3, 1); add(fx, thud(.8, 90), a("last", "again")+.05, .8); add(fx, whistle(), a("last", "told")-.05, .16); add(fx, whistle(), a("last", "police")+.2, .16); feet(a("last", "told"), a("ask"), .5, 3)
add(fx, thud(.7, 95), a("ask")+.35, .6); [add(fx, ding(84+4*i), a("ask", "everything")+.35+i*.1, .13) for i in range(4)]
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
