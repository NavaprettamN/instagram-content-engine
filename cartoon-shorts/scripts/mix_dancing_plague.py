"""Soundtrack for dancing-plague: a town-band dance at 120 bpm (the dancers' beat), effects, voice -> out/<slug>/mix.wav. All generated.
Usage: .venv/bin/python scripts/mix_dancing_plague.py stories/dancing-plague out/dancing-plague"""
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
# ---- instruments: recorder, plucked lute, hurdy-gurdy drone, frame drum, tambourine
def pipe(m, d): t = tt(d); v = 1+.005*np.sin(2*np.pi*5.2*t)*np.minimum(1, t/.25); p = np.cumsum(v)/SR*2*np.pi*hz(m); return (np.sin(p)+.22*np.sin(2*p)+.12*np.sin(3*p)+.05*noise(d, 1500, 6000)[:len(t)])*env(t, d, .02, .05)
def lute(m, d=.6): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*(1+.0004*k*k)*t)*np.exp(-t*(4+3*k))/k**.9 for k in range(1, 9))*env(t, d, .002, .05)
def drone(m, d): t = tt(d); return sum(np.sin(2*np.pi*hz(m)*k*t+k)/k for k in range(1, 9))*(.8+.2*np.sin(2*np.pi*4*t))*env(t, d, .4, .4)
def drum(f=88): t = tt(.35); return np.sin(2*np.pi*f*t*(1-.35*t))*np.exp(-t*13)+.25*noise(.35, 150, 1500)*np.exp(-t*45)
def jing(): t = tt(.14); return noise(.14, 5000, 12000)*np.exp(-t*30)
# ---- music: D dorian, 6/8 feel, 120 bpm; 8-beat tune in two halves
B = .5; mus = np.zeros(N); beats = int(D/B)+1; th = B/3
tuneA = [(0, 74, 2), (2, 76, 1), (3, 77, 2), (5, 76, 1), (6, 74, 2), (8, 72, 1), (9, 69, 3), (12, 74, 2), (14, 76, 1), (15, 77, 1), (16, 79, 1), (17, 77, 1), (18, 76, 2), (20, 72, 1), (21, 74, 3)]
tuneB = [(0, 81, 2), (2, 79, 1), (3, 77, 2), (5, 79, 1), (6, 81, 2), (8, 79, 1), (9, 76, 3), (12, 77, 2), (14, 76, 1), (15, 74, 1), (16, 76, 1), (17, 77, 1), (18, 76, 1), (19, 74, 1), (20, 73, 1), (21, 74, 3)]
chord = [(50, 62, 65, 69), (50, 62, 65, 69), (48, 60, 64, 67), (45, 60, 64, 69), (50, 62, 65, 69), (53, 60, 65, 69), (45, 61, 64, 69), (50, 62, 65, 69)]
for b in range(beats):
    c = chord[b % 8]; t = b*B
    add(mus, drum(88 if b % 2 == 0 else 120), t, .34); add(mus, drum(150), t+2*th, .12); [add(mus, jing(), t+k*th, g) for k, g in ((0, .05), (2, .035))]
    add(mus, lute(c[0]), t, .2); [add(mus, lute(m), t+2*th, .075) for m in c[1:]]
for r in range(beats//8+1):
    for s, m, d in (tuneA if r % 4 < 2 else tuneB): add(mus, pipe(m, d*th*.92), r*8*B+s*th, .15)
add(mus, drone(38, D), 0, .045); add(mus, drone(45, D), 0, .03)
a = at
pts = [(0, 1), (a("hook", "a")-.12, 1), (a("hook", "a"), 0), (a("hook", "started")-.05, 0), (a("hook", "started")+.1, .8),
    (a("alone")-.1, .9), (a("alone"), 0), (a("alone", "her")-.05, 0), (a("alone", "she"), .55), (a("alone", "collapsed")-.05, .7), (a("alone", "collapsed")+.05, 0), (a("alone", "danced", 1)-.05, 0), (a("alone", "danced", 1)+.1, .9),
    (a("doctors")-.2, 1), (a("doctors"), .25), (a("doctors", "more")-.05, .2), (a("doctors", "more")+.05, 1), (a("curse")-.2, 1.1), (a("curse", "curse")-.4, .35), (a("curse", "saint")+.2, .3), (a("curse", "and"), 1),
    (a("ban", "tore")-.03, 1.1), (a("ban", "tore")+.03, 0), (a("shoes")-.05, 0), (a("shoes")+.1, .75), (a("stop", "slowly"), .7), (a("stop", "stopped"), 0), (a("end", "why")+.05, 0), (a("end", "why")+.25, 1), (D, 1.1)]
mus *= np.interp(np.arange(N)/SR, [p[0] for p in pts], [p[1] for p in pts])
# ---- effects
fx = np.zeros(N)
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
feet(0, a("hook", "a"), .35, 7); walk = a("hook", "a")
while walk < a("hook", "started")-.1: add(fx, step(), walk, .5); walk += .43
feet(a("hook", "started"), a("alone", "collapsed"), .4, 1); add(fx, blip(700, 300), a("alone", "no"), .25)
add(fx, thud(), a("alone", "collapsed")+.28, 1); add(fx, whoosh(.28), a("alone", "got")-.1, .35); feet(a("alone", "danced", 1), a("spread", "started"), .4, 1)
add(fx, murmur(a("spread", "within")-a("spread")), a("spread"), .1); feet(a("spread", "started"), a("spread", "within"), .4, 4); feet(a("spread", "within"), a("doctors"), .4, 9)
[add(fx, blip(300+30*i, 500+45*i), a("spread", "within")+i*.13, .1) for i in range(12)]; add(fx, whoosh(1.1), a("spread", "within", 1), .3)
add(fx, whoosh(.25), a("doctors", "they")-.1, .3); t = tt(.8); add(fx, np.sin(2*np.pi*np.cumsum(260+520*(t/.8)**2)/SR)*env(t, .8, .05, .1), a("doctors", "overheated")-.1, .12); add(fx, ding(), a("doctors", "more"), .16)
add(fx, thud(.9, 60), a("stage", "built")+.13, 1.1); [add(fx, wood(), a("stage", "built")+.14+i*.05, .4) for i in range(5)]; [add(fx, thud(.5, 95), a("stage", "paid")+i*.3, .8) for i in range(3)]
feet(a("stage", "to"), a("curse"), .4, 4); add(fx, bell(), a("curse", "curse")-.1, .3); add(fx, noise(2.2, 30, 160)*env(tt(2.2), 2.2, .5, 1.2), a("curse", "curse")-.3, .4); feet(a("curse", "and"), a("ban", "tore"), .4, 8)
[add(fx, wood(), a("ban", "tore")+.02+.6*rng.random()**1.5, .55) for _ in range(20)]; add(fx, thud(1, 55), a("ban", "tore")+.35, 1.1); add(fx, thud(.8, 90), a("ban", "and")+.4, 1); feet(a("ban", "banned"), a("ban", "music"), .35, 1)
t0, t1 = a("shoes")-.05, a("shoes", "took"); [add(fx, wood(), x, .16) for x in np.arange(t0, t1, .21)]; add(fx, noise(t1-t0, 60, 350)*env(tt(t1-t0), t1-t0, .15, .2), t0, .16); feet(t0, a("stop", "slowly"), .3, 3)
add(fx, bell(57), a("shoes", "took"), .1); [add(fx, ding(86+5*i), a("shoes", "red")+i*.17, .16) for i in range(2)]; add(fx, bell(50), a("stop", "stopped")+.25, .12)
[add(fx, blip(380, 620+90*i), a("end", "nobody")+i*.2, .16) for i in range(3)]; feet(a("end", "why")+.2, D-.2, .45, 1)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
