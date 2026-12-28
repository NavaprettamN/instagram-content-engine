"""Original comic march + synthesised effects + voice -> out/<slug>/mix.wav. All generated here, so no licences.
Usage: .venv/bin/python scripts/mix.py stories/<slug> out/<slug>"""
import sys, json, re, numpy as np, soundfile as sf
from pathlib import Path
SR = 48000; story, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
T = json.loads((story/"voice/timing.json").read_text()); D = np.ceil((T["duration"]+.9)*30)/30; N = int(D*SR); rng = np.random.default_rng(3)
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
# ---- instruments
def pizz(m, d=.45): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(7+5*k))/k for k in range(1, 7))*np.minimum(1, t/.003)
def tuba(m, d=.34): t = tt(d); return np.tanh(1.6*sum(np.sin(2*np.pi*hz(m)*k*t)/k**1.6 for k in range(1, 6)))*np.minimum(1, t/.02)*np.minimum(1, (d-t)/.08)*np.exp(-t*2)
def clar(m, d): t = tt(d); v = 1+.004*np.sin(2*np.pi*5.5*t)*np.minimum(1, t/.2); return sum(np.sin(2*np.pi*hz(m)*k*np.cumsum(v)/SR)/k**1.3 for k in (1, 3, 5, 7))*np.minimum(1, t/.02)*np.minimum(1, (d-t)/.05)
snare = lambda d=.12: noise(d, 900, 7000)*np.exp(-tt(d)*38)
# ---- music: G minor march at 112 bpm, 8-bar tune; drops out for the jam and the hat
mus = np.zeros(N); B = 60/112
chords = [(43, 58, 62, 67), (43, 58, 62, 67), (48, 60, 63, 67), (50, 60, 66, 69), (43, 58, 62, 67), (51, 58, 63, 67), (50, 60, 66, 69), (43, 58, 62, 67)]
tune = [(0, 74, .5), (.5, 74, .5), (1, 79, 1), (2, 77, .5), (2.5, 75, .5), (3, 74, 1), (4, 70, .5), (4.5, 72, .5), (5, 74, 1), (6, 67, 1.5), (8, 75, .5), (8.5, 75, .5), (9, 79, 1), (10, 77, .5), (10.5, 75, .5), (11, 74, .5), (11.5, 72, .5), (12, 69, 1), (13, 72, 1), (14, 74, 1.5),
        (16, 74, .5), (16.5, 74, .5), (17, 79, 1), (18, 82, .5), (18.5, 81, .5), (19, 79, 1), (20, 79, .5), (20.5, 77, .5), (21, 75, 1), (22, 70, 1.5), (24, 72, .5), (24.5, 74, .5), (25, 75, .5), (25.5, 74, .5), (26, 72, 1), (27, 69, 1), (28, 67, 2)]
beats = int(D/B)+1
for b in range(beats):
    c = chords[(b//4) % 8]; t = b*B
    add(mus, tuba(c[0]-(5 if b % 4 == 2 else 0)), t, .42) if b % 2 == 0 else [add(mus, pizz(m), t, .13) for m in c[1:]]
    add(mus, snare(), t+B/2, .05); add(mus, snare(), t, .09 if b % 2 else .03)
    if b % 8 == 7: [add(mus, snare(), t+B/2+k*B/8, .07) for k in range(4)]
for rep in range(beats//32+1):
    if rep == 0 or True:
        for b, m, d in tune: add(mus, clar(m-(12 if rep % 2 else 0), d*B*.88), (rep*32+b)*B, .085)
def duck(t0, t1, g):
    e = np.ones(N); r = int(.12*SR); a, b = int(t0*SR), int(t1*SR); e[a:b] = g; return np.convolve(np.pad(e, r//2, mode="edge"), np.ones(r)/r, "same")[r//2:r//2+N]
jam, hat, end = at("dam", "jammed"), at("end", "except"), at("end", "dignity")
mus *= duck(jam-.05, jam+.75, 0)*duck(at("dam", "waited")-.1, at("dam", "a", 1), .25)*duck(hat-.1, end+.35, .12)
btn = np.zeros(N); fin = D-.95
for k, m in enumerate((74, 79)): add(btn, clar(m, .16), fin+k*.18, .12); add(btn, tuba((50, 43)[k]), fin+k*.18, .5)
mus *= duck(end+.45, D, 0); mus += btn
# ---- effects
fx = np.zeros(N)
def shot(): t = tt(.16); return noise(.16, 200, 6000)*np.exp(-t*32)+.9*np.sin(2*np.pi*(95*t-90*t*t))*np.exp(-t*26)
def burst(t0, t1, g=.32):
    while t0 < t1: add(fx, shot(), t0, g*(.85+.3*rng.random())); t0 += .105
def thud(g=.6, f=70): t = tt(.28); return g*(np.sin(2*np.pi*f*t*(1-.6*t))*np.exp(-t*17)+.35*noise(.28, 80, 1200)*np.exp(-t*30))
def feet(t0, t1, g, rate=17, lo=70, hi=520):
    for _ in range(int((t1-t0)*rate)): d = .09; add(fx, noise(d, lo, hi)*np.exp(-tt(d)*42), t0+(t1-t0)*rng.random(), g*(.4+.6*rng.random()))
def boing(): t = tt(.75); f = 190+150*np.exp(-t*3)*np.sin(2*np.pi*13*t); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.5)
def clank(): t = tt(.35); return sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f, k in ((820, 16), (1370, 20), (2210, 26), (3340, 34)))/3+.5*noise(.35, 500, 5000)*np.exp(-t*50)
def emu(): t = tt(.42); f = 92-14*t; return np.tanh(2*np.sin(2*np.pi*f*t))*np.minimum(1, t/.03)*np.exp(-t*8)      # emus drum, they do not squawk
def whoosh(d=.3): t = tt(d); return noise(d, 400, 3500)*np.sin(np.pi*t/d)**2
b1 = at("hook", "birds")
for i in range(3): add(fx, emu(), b1-.12+i*.17, .34)
feet(at("hook", "and"), at("invade"), .3); feet(at("invade"), at("invade", "they"), .34, 30)
for i in range(7): add(fx, noise(.07, 900, 5000)*np.exp(-tt(.07)*50), at("invade", "they")+.2+i*.2, .14)
add(fx, clank(), at("invade", "and")+.47, .2); add(fx, thud(), at("invade", "and")+.6, .7); feet(at("invade", "and")+.4, at("ask"), .25)
add(fx, thud(.5, 120), at("ask", "yes"), .8)
add(fx, thud(), at("army", "major")-.3, .8)
for i in range(2): add(fx, thud(.5, 85), at("army", "two")+.07+i*.2, .8); add(fx, clank(), at("army", "machine")+i*.2, .26)
for i in range(6): add(fx, thud(.6, 60), at("army", "ten")+.1+i*4/30, .7)
burst(at("day1", "opened"), at("day1", "the", 1)-.1); feet(at("day1", "split"), at("dam"), .34, 26)
feet(at("dam", "a", 1), at("dam", "they", 1), .3, 24)
for i in range(4): add(fx, thud(.3, 55), at("dam", "a", 1)+.2+i*.5, .8)
burst(at("dam", "opened"), jam-.05); add(fx, clank(), jam, .5); add(fx, boing(), jam+.08, .3); add(fx, emu(), jam+.6, .4)
t0, t1 = at("truck")-.1, at("lookout")-.1; t = tt(t1-t0); eng = (np.tanh(3*np.sin(2*np.pi*46*t+1.2*np.sin(2*np.pi*23*t)))*.6+.4*noise(t1-t0, 60, 400))*np.minimum(1, t/.2)*np.minimum(1, (t[-1]-t)/.15+1e-3); add(fx, eng, t0, .1)
feet(at("truck"), at("truck", "and"), .22)
b = at("truck", "and"); k = 0
while b+k*.337 < t1-.2: add(fx, thud(.5, 80), b+k*.337, .6); add(fx, clank(), b+k*.337+.05, .09); k += 1
add(fx, whoosh(), at("lookout", "one")-.15, .12); add(fx, emu(), at("lookout", "one")+1.3, .4)
t = tt(at("end")-at("quit")); d = t[-1]; add(fx, (np.tanh(3*np.sin(2*np.pi*40*t))*.6+.4*noise(len(t)/SR, 60, 350)[:len(t)])*np.exp(-t*.9), at("quit"), .09)
for i in range(3): add(fx, emu(), at("quit", "then")+.5+i*.28, .22)
add(fx, whoosh(), end-.22, .35); pp = tt(.12); add(fx, np.sin(2*np.pi*(420*pp+2600*pp*pp))*np.exp(-pp*22), end-.05, .4); add(fx, emu(), end+.62, .35)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
env = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .042/rms(mus)*(1-.38*np.clip(env/.06, 0, 1)); fx *= .5
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.12*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
