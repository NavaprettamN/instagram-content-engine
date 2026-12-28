"""Soundtrack for great-hedge: a sly bamboo flute and plucked strings over hand drums at 104 bpm, a stiff little march for the British,
effects, voice -> out/<slug>/mix.wav. All generated. Usage: .venv/bin/python scripts/mix_great_hedge.py stories/great-hedge out/great-hedge"""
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
# ---- music: D, raised 4th now and then; 8 eighths a bar, swung dhol; the reed slides into its long notes
def reed(m, d, slide=0):
    t = tt(d); v = 1+.007*np.sin(2*np.pi*5.8*t)*np.minimum(1, t/.25); b = slide*np.exp(-t*28); p = np.cumsum(v*2**(-b/12))/SR*2*np.pi*hz(m)
    return .5*sum(g*np.sin(k*p) for k, g in enumerate((.5, .9, 1, .8, .5, .35, .22, .14), 1))*env(t, d, .02, .05)
def dhol(low=True):
    t = tt(.32); return (np.sin(2*np.pi*(82*t-26*t*t))*np.exp(-t*9)+.25*noise(.32, 80, 700)*np.exp(-t*35)) if low else .6*np.sin(2*np.pi*330*t)*np.exp(-t*30)+.55*noise(.32, 700, 5200)*np.exp(-t*42)
def bells(): t = tt(.12); return noise(.12, 5000, 14000)*np.exp(-t*30)
def flute(m, d, slide=0):
    t = tt(d); v = 1+.005*np.sin(2*np.pi*5.2*t)*np.minimum(1, t/.3); p = np.cumsum(v*2**(-slide*np.exp(-t*22)/12))/SR*2*np.pi*hz(m)
    return (np.sin(p)+.28*np.sin(2*p)+.1*np.sin(3*p)+.05*noise(d, 1500, 6000))*env(t, d, .03, .07)
E8 = 60/104/2; mus = np.zeros(N); a = at
# G minor with a raised 6th now and then; bars 0-3 sneaky, 4-7 answer
A = [[(0, 67, 2), (2, 70, 1), (3, 72, 1), (4, 74, 3), (7, 72, 1)], [(0, 70, 1), (1, 72, 1), (2, 70, 1), (3, 67, 1), (4, 65, 3)], [(0, 67, 2), (2, 70, 1), (3, 72, 1), (4, 74, 2), (6, 77, 2)], [(0, 76, 3), (3, 74, 1), (4, 72, 4)],
     [(0, 79, 2), (2, 77, 1), (3, 74, 1), (4, 76, 3), (7, 74, 1)], [(0, 72, 2), (2, 74, 1), (3, 72, 1), (4, 70, 4)], [(0, 67, 1), (1, 70, 1), (2, 72, 1), (3, 74, 1), (4, 72, 2), (6, 70, 2)], [(0, 67, 6)]]
march = [(a("men"), a("men", "from")-.05), (a("quit"), a("quit", "and")-.05)]
b = 0
while b*8*E8 < D:
    t = b*8*E8; brit = any(p <= t+.3 < q for p, q in march)
    for k, g in ((0, .5), (3, .32), (6, .42)): add(mus, dhol(), t+k*E8, g)
    for k, g in ((2, .2), (4, .26), (5, .12), (7, .18)): add(mus, dhol(False), t+k*E8, g)
    root = (43, 43, 43, 48, 43, 46, 48, 43)[b % 8]
    for k, m, g in ((0, root, .2), (2, root+12, .11), (3, root+7, .09), (4, root, .16), (6, root+12, .11), (7, root+7, .09)): add(mus, lute(m, .7), t+k*E8, g)
    for k, m, d in A[b % 8]:
        if brit: add(mus, horn(m-12, d*E8*.7), t+k*E8, .14)
        else: add(mus, flute(m, d*E8*.95, 2 if d >= 2 else 0), t+k*E8, .13); add(mus, lute(m, .5), t+k*E8, .07)
    if brit: [add(mus, snare(), t+k*E8, .12) for k in (0, 2, 3, 4, 6, 6.5, 7)]
    b += 1
Z = lambda t, g0, g1: [(t-.05, g0), (t+.05, g1)]
pts = [(0, 1.1), *Z(a("men", "from"), 1.1, 0), *Z(a("ants"), 0, .8), *Z(a("over"), .8, .35), *Z(a("over", "threw"), .35, 1.2), *Z(a("quit"), 1.1, .9), *Z(a("forgot"), .9, .35), *Z(a("forgot", "then"), .35, .8), *Z(a("found", "a"), 1, 0), *Z(a("ask"), 0, .9), *Z(a("ask", "fries"), .9, .4), *Z(a("ask", "this")+.4, .4, 1.25), (D, 1.25)]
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
[add(fx, rustle(.35), i*.28, .16) for i in range(8)]; add(fx, whoosh(.7), a("hook", "it")-.2, .3); add(fx, rustle(1.2), a("hook", "it"), .14)
feet(a("why"), a("why")+.85, .4, 2); add(fx, thud(.9, 70), a("why")+.88, 1); add(fx, blip(700, 260), a("why")+1, .2)
add(fx, ding(88), a("tax", "cheap"), .16); [add(fx, ding(80+3*i), a("tax", "taxed")+i*.09, .12) for i in range(3)]; add(fx, thud(.7, 80), a("tax", "taxed"), .8)
[add(fx, rustle(.3), a("thorns")+.35+i*.16, .24) for i in range(6)]; add(fx, thud(1, 60), a("thorns", "twelve"), 1); add(fx, thud(1.2, 50), a("thorns", "fourteen"), 1.2)
feet(a("men"), a("men", "from")-.1, .3, 6); add(fx, squeak(), a("men", "from")+.15, .2); add(fx, squeak(), a("men", "from")+.55, .16)
t = a("ants")
while t < a("ants", "storms"): add(fx, wood(), t, .16); add(fx, noise(.05, 2000, 8000)*np.exp(-tt(.05)*60), t+.05, .3); t += .11
q = a("over")-a("ants", "storms"); add(fx, wind(q), a("ants", "storms"), .8); add(fx, thud(1.4, 42), a("ants", "storms")+.05, 1.6); add(fx, whoosh(.9), a("ants", "blew"), .5)
for w, o in (("threw", -.2), ("threw", .27), ("top", -.13)): add(fx, whoosh(.5), a("over", w)+o, .45); add(fx, blip(420, 900), a("over", w)+o, .1); add(fx, thud(.7, 95), a("over", w)+o+.72, .9)
add(fx, thud(.8, 80), a("quit", "1879"), .8); add(fx, whine(), a("quit", "gave"), .1); add(fx, thud(.9, 70), a("quit", "taxed"), 1); [add(fx, ding(84+3*i), a("quit", "taxed")+i*.09, .1) for i in range(3)]
add(fx, wind(1.6), a("forgot"), .45); add(fx, page(), a("forgot", "then")+.1, .5); [add(fx, ding(86+4*i), a("forgot", "old")+i*.1, .12) for i in range(3)]; feet(a("forgot", "went")-.1, a("found")-.1, .35, 2)
[add(fx, ding(84+4*i), a("found", "found")+i*.1, .13) for i in range(4)]; add(fx, whoosh(.4), a("found", "a")-.25, .3); add(fx, thud(.8, 65), a("found", "bump"), 1.2)
[add(fx, rustle(.25), a("ask")+.25+i*.14, .2) for i in range(5)]; add(fx, blip(900, 240), a("ask", "fries"), .22); add(fx, thud(1, 60), a("ask", "fries"), .8)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
