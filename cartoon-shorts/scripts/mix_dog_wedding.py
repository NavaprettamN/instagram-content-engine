"""Soundtrack for dog-wedding: an Indian wedding band, reed and dhol over a drone, at 112 bpm, effects, voice -> out/<slug>/mix.wav. All generated.
Usage: .venv/bin/python scripts/mix_dog_wedding.py stories/dog-wedding out/dog-wedding"""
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
E8 = 60/112/2; mus = np.zeros(N); a = at
A = [[(0, 74, 1), (1, 76, 1), (2, 78, 2), (4, 81, 3), (7, 79, 1)], [(0, 78, 2), (2, 76, 1), (3, 78, 1), (4, 74, 4)], [(0, 74, 1), (1, 76, 1), (2, 78, 2), (4, 81, 2), (6, 83, 2)], [(0, 81, 6), (6, 79, 1), (7, 78, 1)],
     [(0, 83, 2), (2, 81, 1), (3, 80, 1), (4, 81, 3), (7, 79, 1)], [(0, 78, 2), (2, 79, 1), (3, 78, 1), (4, 76, 3), (7, 74, 1)], [(0, 76, 1), (1, 78, 1), (2, 79, 1), (3, 78, 1), (4, 76, 2), (6, 73, 2)], [(0, 74, 6)]]
b = 0
while b*8*E8 < D:
    t = b*8*E8
    for k, g in ((0, .55), (3, .4), (4, .3), (6, .5)): add(mus, dhol(), t+(k+.12*(k % 2))*E8, g)
    for k, g in ((1, .16), (2, .26), (4, .2), (5, .16), (6.5, .12), (7, .26)): add(mus, dhol(False), t+(k+.12*(int(k) % 2))*E8, g)
    for k in range(8): add(mus, bells(), t+k*E8, .05 if k % 2 else .09)
    for k in (0, 4): add(mus, horn(38, E8*4), t+k*E8, .09); add(mus, lute(50), t+k*E8, .1); add(mus, lute(57), t+(k+1)*E8, .08); add(mus, lute(62), t+(k+2)*E8, .08); add(mus, lute(62), t+(k+3)*E8, .06)
    for k, m, d in A[b % 8]: add(mus, reed(m, d*E8*.94, 2 if d >= 2 else 0), t+k*E8, .15); add(mus, reed(m-12, d*E8*.94), t+k*E8, .05)
    b += 1
pts = [(0, 1.1), (a("hook", "the")-.12, 1.1), (a("hook", "the"), .12), (a("hook", "dog")+.05, .12), (a("hook", "dog")+.25, 1.2), (a("viceroy")-.05, 1), (a("viceroy")+.1, .75), (a("viceroy", "the", 1), .9), (a("viceroy", "the", 2)-.08, .9), (a("viceroy", "the", 2), 0), (a("groom")-.08, 0), (a("groom")+.05, .8),
    (a("groom", "at")-.05, .8), (a("groom", "at")+.05, 1.25), (a("bride")-.05, 1.3), (a("bride")+.1, 1.0), (a("life"), .75), (a("life", "and")-.08, .75), (a("life", "and"), 0), (a("plane")-.05, 0), (a("plane")+.05, 1.1), (a("plane", "they")-.05, 1.1), (a("plane", "they")+.1, .4), (a("plane", "so")-.1, .4), (a("plane", "so"), 0), (a("plane", "dogs")+.05, 0), (a("plane", "dogs")+.2, 1.1),
    (a("lions")-.05, .9), (a("lions")+.2, .6), (a("lions", "they"), .6), (a("ask")-.1, .4), (a("ask")+.1, .85), (a("ask", "better")-.05, .85), (a("ask", "better"), .3), (a("ask", "you")+.3, .4), (a("ask", "you")+.5, 1.25), (D, 1.25)]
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
for s in ("viceroy", "groom", "bride", "life", "plane", "lions", "ask"): add(fx, page(), a(s)-.16, .5); add(fx, thud(.5, 90), a(s)+.12, .6)
add(fx, crowd(a("hook", "the")), 0, .22); [add(fx, ding(86+4*i), a("hook", "dog")+i*.12, .12) for i in range(3)]; add(fx, bark(460), a("hook", "dog")+.42, .3); add(fx, bark(500), a("hook", "dog")+.64, .26)
add(fx, whoosh(.5), a("viceroy", "viceroy")-.4, .4); add(fx, thud(1.1, 55), a("viceroy", "no"), 1.6); add(fx, whine(), a("viceroy", "no")+.3, .1)
[add(fx, ding(88+3*i), a("groom", "gold")+i*.13, .12) for i in range(4)]; add(fx, whistle(), a("groom", "at")-.1, .09)
t = a("groom", "at")
while t < a("groom", "two"): add(fx, noise(.12, 200, 2500)*np.exp(-tt(.12)*30), t, .3); t += .2
for i in range(26): add(fx, bark(330+260*rng.random()), a("groom", "two")+.05+i*.11+.05*rng.random(), .07+.07*rng.random())
[add(fx, step(), a("bride")+i*.36, .4) for i in range(5)]; [add(fx, ding(86+5*i), a("bride", "silver")+i*.1, .13) for i in range(3)]
for i in range(6): add(fx, bark(340+240*rng.random()), a("life", "hundreds")+i*.21, .1)
add(fx, blip(420, 800), a("life", "servant"), .14); add(fx, ring(), a("life", "and")-.05, .07); add(fx, ring(), a("life", "telephone"), .07); add(fx, bark(440), a("life", "telephone")+.72, .3)
add(fx, motor(a("plane", "they")-a("plane")), a("plane"), .22); feet(a("plane"), a("plane", "they"), .35, 3); feet(a("plane", "ran"), a("plane", "child"), .45, 2); add(fx, motor(a("lions")-a("plane", "so")), a("plane", "so"), .1)
[add(fx, thud(.5, 110), a("plane", "dogs")-.4+i*.2, .8) for i in range(2)]; add(fx, bark(470), a("plane", "dogs")+.35, .28); add(fx, bark(400), a("plane", "dogs")+.55, .26); [add(fx, wood(), a("plane", "dogs")+.1+i*.12, .22) for i in range(3)]
add(fx, purr(1.5), a("lions", "they")+.35, .5); add(fx, ding(81), a("ask", "friend"), .1); add(fx, blip(700, 260), a("ask", "better"), .22); add(fx, bark(480), a("ask", "you")+.45, .3)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
