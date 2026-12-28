"""Soundtrack for olympic-marathon: an original piano rag (it is 1904), effects, voice -> out/<slug>/mix.wav. All generated.
Usage: .venv/bin/python scripts/mix_olympic_marathon.py stories/olympic-marathon out/olympic-marathon"""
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
# ---- a slightly out-of-tune upright piano: two strings a few cents apart, a hammer knock
cache = {}
def piano(m, d):
    if (m, d) not in cache:
        t = tt(d+.18); x = sum(np.sin(2*np.pi*hz(m+c)*k*np.sqrt(1+.0005*k*k)*t)*np.exp(-t*(1.6+.9*k+m/60))/k**1.15 for c in (-.05, .06) for k in range(1, 9))
        x *= env(t, d+.18, .002, .16); h = noise(.03, 800, 5000)*np.exp(-tt(.03)*150); x[:len(h)] += .25*h; cache[m, d] = x
    return cache[m, d]
def tick(g=1): return g*noise(.05, 3000, 9000)*np.exp(-tt(.05)*90)
# ---- the rag: F major, 2/4, quarter = 104; left hand oom-pah, right hand syncopated sixteenths
Q = 60/104; S = Q/4; mus = np.zeros(N)
CH = {"F": (41, 48, (57, 60, 65)), "C7": (36, 43, (58, 60, 64)), "D7": (38, 45, (57, 60, 66)), "G7": (43, 38, (59, 62, 65)), "Bb": (46, 41, (58, 62, 65)), "Bdim": (47, 41, (56, 62, 65))}
A = [("F", [(0, 72), (1, 77), (2, 81), (4, 84), (6, 81), (7, 77)]), ("F", [(0, 74), (1, 77), (3, 81), (4, 79), (6, 77)]), ("D7", [(0, 78), (1, 81), (2, 84), (4, 86), (6, 84), (7, 81)]), ("G7", [(0, 83), (1, 79), (3, 77), (4, 74)]),
     ("C7", [(0, 76), (1, 79), (2, 82), (4, 84), (6, 82), (7, 79)]), ("C7", [(0, 76), (1, 74), (3, 72), (4, 70), (6, 67)]), ("F", [(0, 69), (1, 72), (2, 77), (4, 81), (6, 79), (7, 76)]), ("F", [(0, 77), (3, 72), (4, 77)])]
B_ = [("Bb", [(0, 82), (1, 86), (3, 89), (4, 86), (6, 82)]), ("Bdim", [(0, 80), (1, 86), (3, 89), (4, 86), (6, 83)]), ("F", [(0, 81), (1, 84), (3, 89), (4, 84), (6, 81)]), ("D7", [(0, 78), (1, 81), (3, 84), (4, 81), (6, 78)]),
      ("G7", [(0, 79), (1, 83), (3, 86), (4, 83), (6, 79)]), ("C7", [(0, 76), (1, 79), (3, 82), (4, 84), (6, 82)]), ("F", [(0, 81), (1, 77), (3, 72), (4, 77)]), ("F", [(0, 77), (4, 65)])]
bar = 0
while bar*2*Q < D:
    c, mel = (A if (bar//8) % 4 != 2 else B_)[bar % 8]; b0, b1, up = CH[c]; t = bar*2*Q
    for k, b in ((0, b0), (4, b1)): add(mus, piano(b, .22), t+k*S, .34); add(mus, piano(b-12, .22), t+k*S, .16)
    for k in (2, 6): [add(mus, piano(m, .13), t+k*S, .12) for m in up]; add(mus, tick(), t+k*S, .03)
    for i, (k, m) in enumerate(mel):
        d = ((mel[i+1][0] if i+1 < len(mel) else 8)-k)*S*.9; add(mus, piano(m, round(d, 3)), t+k*S, .26 if k % 4 else .3)
        if k in (0, 4): add(mus, piano(m-12, round(d, 3)), t+k*S, .1)
    bar += 1
a = at
pts = [(0, 1), (a("hook", "given")-.05, .8), (a("hook", "given")+.02, 0), (a("hook", "during"), 0), (a("hook", "and"), 0), (a("hook", "and")+.1, .9), (a("heat", "and")-.1, .9), (a("heat", "one"), .2), (a("car")-.05, .2), (a("car"), .9),
    (a("car", "then")-.02, 1), (a("car", "then")+.03, 0), (a("car", "so", 1), 0), (a("car", "so", 1)+.05, 1), (a("crown", "when")-.03, 1), (a("crown", "when")+.03, 0), (a("crown", "said")-.05, 0), (a("crown", "said")+.1, .5), (a("mailman"), 1),
    (a("mailman", "bad")-.03, 1), (a("mailman", "bad")+.03, 0), (a("mailman", "still")-.05, 0), (a("mailman", "still")+.05, 1), (a("hicks")-.2, 1.1), (a("hicks"), .25), (a("hicks", "he")-.1, .25), (a("hicks", "he"), .05), (a("hicks", "they")-.1, .05), (a("hicks", "they"), .9),
    (a("end")-.1, 1), (a("end", "only"), .5), (a("end", "and"), .15), (a("end", "the", 2), .2), (a("end", "won"), 1.1), (D, 1.15)]
mus *= np.interp(np.arange(N)/SR, [p[0] for p in pts], [p[1] for p in pts])
# ---- effects
fx = np.zeros(N)
def thud(g=.6, f=70): t = tt(.3); return g*(np.sin(2*np.pi*f*t*(1-.6*t))*np.exp(-t*16)+.35*noise(.3, 80, 1200)*np.exp(-t*30))
def step(): return noise(.07, 250, 2200)*np.exp(-tt(.07)*55)
def feet(t0, t1, g, n=1, p=8.5/30):
    t = t0
    while t < t1: [add(fx, step(), t+.05*rng.random(), g*(.5+.5*rng.random())) for _ in range(n)]; t += p
def whoosh(d=.35): t = tt(d); return noise(d, 400, 3500)*np.sin(np.pi*t/d)**2
def blip(f0=420, f1=1000): t = tt(.14); return np.sin(2*np.pi*(f0*t+(f1-f0)*t*t*3))*np.exp(-t*20)
def ding(m=86): t = tt(1.2); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(3+k))/k for k in (1, 2.76, 5.4))
def motor(d, f=17): t = tt(d); return (np.maximum(0, np.sin(2*np.pi*f*t))**6*noise(d, 60, 900)+.3*np.sin(2*np.pi*3*f*t)*np.maximum(0, np.sin(2*np.pi*f*t)))*env(t, d, .12, .12)
def crowd(d, att=.1): t = tt(d); x = noise(d, 350, 1800)*(.75+.25*np.sin(2*np.pi*5.3*t))+.6*noise(d, 900, 3200); return x*env(t, d, att, min(.9, d*.5))
def honk(): t = tt(.32); return np.sign(np.sin(2*np.pi*233*t))*.4*env(t, .32, .01, .08)+.3*np.sin(2*np.pi*466*t)*env(t, .32, .01, .08)
def bark(): t = tt(.16); f = 520-900*t; p = 2*np.pi*np.cumsum(f)/SR; return (np.sin(p)+.6*np.sin(2*p)+.4*np.sin(3*p)+.5*noise(.16, 500, 3000))*np.sin(np.pi*t/.16)**.6
def snore(): t = tt(.9); return noise(.9, 90, 700)*np.sin(np.pi*t/.9)**2*(.5+.5*np.sign(np.sin(2*np.pi*27*t)))
def gulp(): t = tt(.2); return np.sin(2*np.pi*(260*t-500*t*t))*np.exp(-t*14)
def wobble(d): t = tt(d); return sum(np.sin(2*np.pi*np.cumsum(f*(1+.06*np.sin(2*np.pi*v*t)))/SR) for f, v in ((330, 2.1), (415, 2.6), (494, 1.7)))/3*env(t, d, .4, .4)
feet(0, a("hook", "given"), .4, 3); add(fx, whoosh(.25), a("hook", "given")-.12, .35); add(fx, ding(62), a("hook", "given")+.05, .2); add(fx, gulp(), a("hook", "during")+.3, .5)
c = a("hook", "cross"); feet(a("hook", "and"), c, .4); add(fx, crowd(2.2, .5), c-1, .28); add(fx, whoosh(.2), c-.15, .3)
feet(a("heat"), a("heat", "cars"), .4, 4); t0 = a("heat", "cars")-.1; add(fx, motor(a("heat", "and")-t0+.2), t0, .7); [add(fx, honk(), t0+x, .16) for x in (.35, 1.2)]; add(fx, noise(2, 200, 1400)*env(tt(2), 2, .6, .8), t0+.5, .14); add(fx, thud(.8, 90), a("heat", "one")+.05, .9)
feet(a("car"), a("car", "had")+.2, .4); add(fx, blip(500, 220), a("car", "had")+.2, .22); t0 = a("car", "so"); add(fx, motor(a("car", "then")-t0+.1), t0, .6); add(fx, honk(), a("car", "waved"), .16)
b = a("car", "then"); [add(fx, thud(1, 60+12*i), b+.05+x, 1.1-.2*i) for i, x in enumerate((0, .24, .42))]; add(fx, noise(.25, 150, 5000)*np.exp(-tt(.25)*18), b+.05, .8); add(fx, noise(1.4, 1800, 7000)*env(tt(1.4), 1.4, .1, .9), b+.25, .12)
l = a("car", "first"); feet(a("car", "so", 1), l, .4); add(fx, crowd(a("crown", "when")-l+.6, .5), l-.6, .3); add(fx, whoosh(.2), l-.15, .3); add(fx, ding(), a("crown", "medal"), .16); add(fx, blip(700, 250), a("crown", "when")+.1, .3); add(fx, blip(420, 900), a("crown", "came"), .2); add(fx, honk(), a("crown", "car"), .14); [add(fx, blip(500-90*i, 420-90*i), a("crown", "joke")+.25+i*.17, .18) for i in range(3)]
feet(a("mailman"), a("mailman", "he"), .4); add(fx, noise(.12, 900, 5000)*np.exp(-tt(.12)*35), a("mailman", "ate")+.05, .6); add(fx, wobble(.7), a("mailman", "bad")+.1, .22); add(fx, thud(), a("mailman", "and")+.1, .8); add(fx, snore(), a("mailman", "nap")-.15, .4); add(fx, ding(84), a("mailman", "fourth"), .18)
b = a("dogs", "chased"); [add(fx, bark(), b-.25+x, .34) for x in (0, .22, .7, .95, 1.5, 1.72, 2.2)]; feet(a("dogs"), b, .35); feet(b, a("dogs", "he"), .45, 2, .16); add(fx, crowd(1.2), a("dogs", "he"), .18); add(fx, ding(81), a("dogs", "ninth"), .18)
add(fx, whoosh(.3), a("hicks", "his")-.15, .3); [add(fx, blip(300+90*i, 520+120*i), a("hicks", w), .24) for i, w in enumerate(("strychnine", "egg", "brandy"))]; add(fx, gulp(), a("hicks", "brandy")+.3, .4)
t0 = a("hicks", "he"); add(fx, wobble(a("hicks", "they")-t0+.2), t0-.05, .3); l = a("hicks", "line"); feet(a("hicks", "they"), l, .4, 2); add(fx, crowd(3.6, .8), l-.8, .3); add(fx, whoosh(.2), l-.15, .3); add(fx, ding(89), a("hicks", "gold"), .22)
[add(fx, blip(340+22*i, 250+20*i), a("end", "only")+i*1.1/30, .12) for i in range(18)]; add(fx, thud(.7, 80), a("end", "fourteen")+.1, .9)
w = a("end", "won"); feet(a("end", "the", 2), w, .4); add(fx, crowd(D-w+.4, .4), w-.4, .3); f0 = a("end", "on"); add(fx, motor(1.2), f0-.85, .5); [add(fx, honk(), f0+.45+x, .2) for x in (0, .25)]
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .042/rms(fx)
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
