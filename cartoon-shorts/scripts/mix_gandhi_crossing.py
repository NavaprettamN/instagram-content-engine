"""Soundtrack for gandhi-crossing: a curious sitar riff over a tanpura drone and soft keherwa tabla at 96 bpm, near silence for the question,
a ticking clue, warm harmonium for the answer, effects, voice -> out/<slug>/mix.wav. All generated.
Usage: .venv/bin/python scripts/mix_gandhi_crossing.py stories/gandhi-crossing out/gandhi-crossing"""
import sys, json, re, numpy as np, soundfile as sf
from pathlib import Path
SR = 48000; story, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
T = json.loads((story/"voice/timing.json").read_text()); D = np.ceil((T["duration"]+.9)*30)/30; N = int(D*SR); rng = np.random.default_rng(34)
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
pk = lambda x: x/np.abs(x).max()
# ---- key moments, all read from the timing file
a = at
t_meant, t_what, t_bombw = a("hook", "meant"), a("hook", "what"), a("hook", "bomb")
t_sets, t_pulls, t_crowd = a("way", "sets"), a("car", "pulls"), a("car", "crowd")
t_blasta, t_bang, t_fire = a("blast", "a"), a("blast", "blast"), a("blast", "fireworks")
t_bomb, t_bombw2 = a("bomb"), a("bomb", "bomb")
t_clue, t_hint, t_clw, t_he = a("clue"), a("clue", "heres"), a("clue", "clue"), a("clue", "he", 1)
t_five, t_mins, t_late = a("clue", "five"), a("clue", "minutes"), a("clue", "late")
t_ans, t_closed = a("answer"), a("answer", "closed")
t_gate, t_wrote, t_the = a("gate"), a("gate", "wrote"), a("gate", "the")
t_forg, t_forgiven, t_ask, t_lateA = a("forgive"), a("forgive", "forgiven"), a("ask"), a("ask", "late")
t_gate_end = next(x for x in T["lines"] if x["id"] == "gate")["end"]
# ---- instruments: tanpura string, sitar (buzzing pluck with a slide), harmonium, tabla (dayan + bayan), clock tick
def tanpura(m, L=3.2):
    t = tt(L); y = sum(np.sin(2*np.pi*hz(m)*k*t+.7*k)/k**.8*np.exp(-t*(.45+.13*k))*(1-np.exp(-t*(25+4*k)))*(1+.5*np.sin(2*np.pi*(.7+.1*k)*t)*(k > 2)) for k in range(1, 15))
    return np.tanh(1.4*pk(y))*env(t, L, .002, .4)
def sitar(m, d, slide=0):
    L = d+.35; t = tt(L); p = 2*np.pi*np.cumsum(hz(m)*2**(-slide*np.exp(-t*16)/12))/SR
    y = sum(np.sin(k*p)/k**.7*np.exp(-t*(2.4+1.1*k)/(1+.35*d)) for k in range(1, 11)); y = np.tanh(2*pk(y)); c = int(.02*SR)
    y[:c] += .4*noise(.02, 2000, 7000)*np.exp(-t[:c]*150); return pk(y)*env(t, L, .001, .1)
def harmonium(ms, d, att=.25):
    t = tt(d); y = 0
    for m in ms:
        for c in (-.0035, .0035): p = 2*np.pi*hz(m)*(1+c)*t; y = y+sum(g*np.sin(k*p) for k, g in enumerate((1, .55, .7, .25, .35, .12, .15), 1))
    return pk(y)*env(t, d, att, .5)
def na(): t = tt(.3); f = hz(62); return pk(np.sin(2*np.pi*f*t)*np.exp(-t*22)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*30)+.35*noise(.3, 2500, 8000)*np.exp(-t*150))
def tin(): t = tt(.6); f = hz(62); return pk(np.sin(2*np.pi*f*t)*np.exp(-t*8)+.45*np.sin(6*np.pi*f*t+1)*np.exp(-t*12)+.2*np.sin(4*np.pi*f*t)*np.exp(-t*14)+.3*noise(.6, 2500, 8000)*np.exp(-t*120))
def ge(): t = tt(.45); return pk(np.sin(2*np.pi*np.cumsum(98*(1+.45*(1-np.exp(-t*12))))/SR)*np.exp(-t*8)+.25*noise(.45, 80, 600)*np.exp(-t*40))
def ka(): t = tt(.12); return pk(noise(.12, 1200, 5000)*np.exp(-t*60)+.5*np.sin(2*np.pi*190*t)*np.exp(-t*50))
def tick(): t = tt(.06); return pk(noise(.06, 2500, 9000)*np.exp(-t*220)+.6*np.sin(2*np.pi*2400*t)*np.exp(-t*180)+.5*np.roll(noise(.06, 2500, 9000)*np.exp(-t*260), int(.012*SR)))
def tock(): t = tt(.07); return pk(.9*np.sin(2*np.pi*1500*t)*np.exp(-t*140)+.6*noise(.07, 1200, 5000)*np.exp(-t*200)+.3*np.sin(2*np.pi*700*t)*np.exp(-t*90))
# ---- music. Sa = D. Curious bars lean on Bhairav (flat 2nd, flat 6th); the answer opens to D major; forgiveness is slow D major pentatonic
E8 = 60/96/2; BAR = 8*E8
drone, sit, tab, har = (np.zeros(N) for _ in range(4))
CUR = [[(0, 62, 1), (1, 63, 1), (2, 66, 2), (4, 63, 1), (5, 62, 1), (6, 63, 2)],
       [(0, 66, 1), (1, 67, 1), (2, 69, 2), (4, 67, 1), (5, 66, 1), (6, 63, 2)],
       [(0, 69, 1), (1, 70, 1), (2, 73, 2, 1), (4, 70, 1), (5, 69, 1), (6, 67, 1), (7, 66, 1)],
       [(0, 63, 2), (2, 66, 1), (3, 63, 1), (4, 62, 4)]]
WARM = [[(0, 66, 1), (1, 69, 1), (2, 74, 2, 1), (4, 73, 1), (5, 74, 1), (6, 76, 2)],
        [(0, 67, 1), (1, 71, 1), (2, 74, 2, 1), (4, 71, 1), (5, 67, 1), (6, 71, 2)],
        [(0, 69, 1), (1, 73, 1), (2, 76, 2, 1), (4, 73, 1), (5, 69, 1), (6, 73, 2)]]
PLAY = [[(0, 74, 1), (1, 76, 1), (2, 78, 1), (3, 76, 1), (4, 74, 2), (6, 69, 1), (7, 71, 1)],
        [(0, 73, 1), (1, 74, 1), (2, 76, 1), (3, 78, 1), (4, 81, 2, 1), (6, 78, 2)]]
def riff(bars, t0, t1, g, lo=None, unit=E8):
    b = 0
    while t0+b*8*unit < t1:
        for k, m, d, *s in bars[b % len(bars)]:
            t = t0+(b*8+k)*unit
            if t >= t1 or (lo is not None and t < lo): continue
            add(sit, sitar(m, d*unit*.95, s[0] if s else 0), t, g*(.85+.15*rng.random()))
        b += 1
def keherwa(t0, t1, g, swing=0, fill=False, lo=None):
    i = 0
    while t0+i*E8 < t1:
        t = t0+i*E8+(swing*E8 if i % 2 else 0); x = i % 8
        if lo is None or t >= lo:
            if x == 0: add(tab, tin(), t, .7*g); add(tab, ge(), t, g)
            elif x == 1: add(tab, ge(), t, .55*g)
            elif x in (2, 4): add(tab, na(), t, .7*g)
            elif x == 3: add(tab, na(), t, .35*g)
            elif x == 5: add(tab, ka(), t, .6*g)
            elif x == 6: add(tab, tin(), t, .55*g); add(tab, ge(), t, .5*g)
            elif fill and (i//8) % 2 == 1: [add(tab, na(), t+j*E8/4, g*(.35+.15*j)) for j in range(4)]
            else: add(tab, na(), t, .5*g)
        i += 1
# tanpura: Pa, Sa, Sa, low Sa, one pluck a beat, all the way through
for i in range(int(D/(60/96))+1): add(drone, tanpura((45, 50, 50, 38)[i % 4]), i*60/96, 1)
# hook and the road to the hall: curious riff, tabla comes in on "What saved him", drops out as the crowd steps forward
riff(CUR, t_meant, t_crowd, .9)
keherwa(t_meant, t_crowd, .55, lo=t_what-.02)
for k, t in enumerate(np.arange(t_crowd, t_bang-.1, E8)): add(sit, sitar(69, .2), t, .35+.08*k)
# after the blast: a few low, slow notes
for w, m in (("people", 63), ("hurt", 62), ("gandhi", 66), ("wasnt", 63), ("car", 62)): add(sit, sitar(m, .9, 0), a("bomb", w), .6)
# the answer opens warm and major; harmonium chords D, G, A over the drone
for i, ch in enumerate(([50, 57, 62, 66], [55, 59, 62, 67], [52, 57, 61, 64, 69])): add(har, harmonium(ch, BAR+.4, .12), t_ans+i*BAR, .75)
riff(WARM, t_ans, t_forg, 1)
keherwa(t_ans, t_forg, .5)
# forgiveness: slow notes, one soft held chord, no drums
add(har, harmonium([50, 57, 62, 66, 71], t_forgiven-t_forg+.2, .5), t_forg-.05, .6); add(har, harmonium([50, 57, 62, 66, 74], t_ask-t_forgiven+.4, .15), t_forgiven, .6)
SL = 2*E8
riff([[(0, 69, 2, 1), (2, 73, 2, 1), (4, 71, 1), (5, 69, 1), (6, 66, 2)], [(0, 71, 2, 1), (2, 69, 2), (4, 66, 2, 1), (6, 64, 2)]], t_forg, t_forgiven-.2, .75, unit=SL)
add(sit, sitar(74, 1.8, 1), t_forgiven, .8); add(sit, sitar(66, 1.2), a("forgive", "him", 1)+.05, .55)
# the last line: playful again, bouncy tabla with a roll at the end of every second bar, and a button on "late"
riff(PLAY, t_ask, t_lateA+.4, 1); keherwa(t_ask, t_lateA+.4, .65, swing=.12, fill=True)
add(sit, sitar(74, .7), t_lateA+.5, .8); add(sit, sitar(62, .9), t_lateA+.5, .7); add(tab, tin(), t_lateA+.5, .8); add(tab, ge(), t_lateA+.5, 1)
# music levels: near silence on "So where was he", a hush after the blast, thin drone under the clue
Z = lambda t, g0, g1: [(t-.05, g0), (t+.05, g1)]
pts = [(0, .7), *Z(t_what, .7, 1), *Z(t_bang, 1, .1), *Z(t_bomb, .1, .5), *Z(t_clue, .5, .02), *Z(t_hint, .02, .3), *Z(t_ans, .3, .9), *Z(t_gate, .9, .8), *Z(t_forg, .8, .95), *Z(t_ask, .95, .9), (D, .9)]
tv = np.arange(N)/SR; mus = (.5*drone+sit+.8*tab+.5*har)*np.interp(tv, [p[0] for p in pts], [p[1] for p in pts])
# ---- effects
fx = np.zeros(N)
def fuse(d):
    n = int(d*SR); t = tt(d); imp = np.zeros(n); imp[rng.integers(0, n, int(d*45))] = rng.uniform(.3, 1, int(d*45)); k = noise(.006, 2500, 9000)*np.exp(-tt(.006)*600)
    return pk(.55*noise(d, 3000, 12000)*(.5+.5*t/d)+.8*np.convolve(imp, k)[:n])*env(t, d, .04, .03)
def putter(d, r0, r1, f=80):
    n = int(d*SR); ph = np.cumsum(np.linspace(r0, r1, n))/SR; y = .12*noise(d, 70, 500)*(.6+.4*np.sin(2*np.pi*r0*tt(d))); p = tt(.07)
    for j, i in enumerate(np.nonzero(np.diff(np.floor(ph)) > 0)[0]):
        i = max(0, i+int(rng.uniform(-.004, .004)*SR)); s = (np.sin(2*np.pi*f*(1+.3*rng.random())*p)*np.exp(-p*55)+.5*noise(.07, 150, 1800)*np.exp(-p*80))*(1 if j % 2 == 0 else .6)*(.7+.5*rng.random()); s = s[:max(0, n-i)]; y[i:i+len(s)] += s
    return pk(y)
def babble(d):
    t = tt(d); y = 0
    for _ in range(7):
        lo = rng.uniform(220, 1100); m = np.abs(np.sin(2*np.pi*rng.uniform(2, 5.5)*t+rng.uniform(0, 6)))**1.5*(.5+.5*np.sin(2*np.pi*rng.uniform(.2, .7)*t+rng.uniform(0, 6))); y = y+noise(d, lo, lo*2.2)*m
    return pk(y)
def boom():
    L = 3.2; t = tt(L); p = 2*np.pi*np.cumsum(28+42*np.exp(-t*3.5))/SR; a_ = (1-np.exp(-t*160))
    return pk(np.tanh(.9*(np.sin(p)*np.exp(-t*1.7)+.5*np.sin(2*p)*np.exp(-t*4)+.25*np.sin(3*p)*np.exp(-t*7))*a_+.8*noise(L, 25, 220)*np.exp(-t*2.2)*a_))
def crackle(d):
    n = int(d*SR); y = .12*noise(d, 2500, 7000)*np.exp(-tt(d)/d*2)
    for tp in np.cumsum(rng.exponential(1/np.linspace(40, 6, 300)))[:300]:
        if tp < d-.05: add(y, noise(.03, 1200, 4500)*np.exp(-tt(.03)*110), tp, rng.uniform(.15, 1))
    for tp in rng.uniform(0, d-.2, 3): add(y, np.sin(2*np.pi*(110+20*rng.random())*tt(.15))*np.exp(-tt(.15)*28), tp, .5)
    return pk(y)*env(tt(d), d, .03, .25)
def far_whistle(d, f=392):
    t = tt(d); y = sum(sum(np.sin(2*np.pi*q*k*t)/k**1.4 for k in (1, 2, 3)) for q in (f, f*1.26))+.12*noise(d, 800, 3000)
    return pk(y)*env(t, d, .12, min(.3, d*.4))
def dly(x, taps=((.33, .35), (.66, .15))):
    y = x.copy()
    for s, g in taps: y = np.concatenate([y, np.zeros(int(s*SR))]); y[int(s*SR):int(s*SR)+len(x)] += g*x
    return y
def clank():
    t = tt(.9); return pk(sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*k) for f, k in ((210, 9), (610, 14), (1120, 18), (1860, 26)))+.6*noise(.9, 400, 4500)*np.exp(-t*45))
def xbell(f):
    t = tt(.7); return pk(sum(np.sin(2*np.pi*f*q*t)*np.exp(-t*(7+3*q))*g for q, g in ((1, 1), (1.65, .5), (2.5, .25))))*env(t, .7, .002, .1)
def stroke(d): t = tt(d); return noise(d, 2200, 9500)*(.5+.5*np.abs(np.sin(2*np.pi*rng.uniform(30, 55)*t)))*np.sin(np.pi*t/d)**.6
def chug(d):
    n = int(d*SR); y = .1*noise(d, 4000, 10000)*(.6+.4*np.sin(2*np.pi*3.6*tt(d))); c = tt(.17); t = 0; k = 0
    while t < d-.12:
        s = noise(.17, 250, 3200)*np.exp(-c*20)*(1-np.exp(-c*400))+.8*np.sin(2*np.pi*52*c)*np.exp(-c*22); add(y, s, t, 1 if k % 2 == 0 else .55)
        add(y, noise(.04, 800, 4000)*np.exp(-tt(.04)*90), t+.1, .25); t += .29-.06*t/d; k += 1
    return pk(y)*env(tt(d), d, .5, .6)
def soft_bell(m=74): L = 3.6; t = tt(L); return pk(sum(np.sin(2*np.pi*hz(m)*k*t)*np.exp(-t*(.9+.7*k))*g for k, g in ((1, 1), (2.0, .4), (2.76, .28), (4.1, .12)))*np.minimum(1, t/.006))
def passing(L):
    t = tt(L); amp = np.minimum(1, t/.6)**1.5*np.exp(-np.maximum(0, t-.9)*.5)
    y = 1.2*noise(L, 35, 320)*amp+.5*noise(L, 300, 2500)*amp*(.45+.4*np.sin(2*np.pi*7.5*t)**2)
    for k in range(int(L/.14)): add(y, noise(.05, 600, 4200)*np.exp(-tt(.05)*70)+.8*np.sin(2*np.pi*95*tt(.05))*np.exp(-tt(.05)*60), k*.14, .45*amp[min(len(amp)-1, int(k*.14*SR))]*(1 if k % 2 == 0 else .6))
    return pk(y)
add(fx, fuse(t_bombw+.07), 0, .5)
add(fx, putter(1.5, 9, 22)*env(tt(1.5), 1.5, .05, 1.4)**2, t_sets, .6)
add(fx, putter(1.6, 18, 7)*env(tt(1.6), 1.6, .6, .3), t_pulls-.05, .7)
d = t_blasta-t_crowd+.12; add(fx, babble(d)*(.4+.6*np.linspace(0, 1, int(d*SR)))*env(tt(d), d, .2, .25), t_crowd-.12, .5)
add(fx, boom(), t_bang+.02, 1.6)
d = t_bombw2-.1-t_fire; add(fx, crackle(d), t_fire, .6)
for t0, d in ((t_hint+.05, .4), (t_clw+.1, t_he-t_clw-.12)): add(fx, dly(far_whistle(d)), t0, .09)
for t, s in ((t_five, tick()), (t_mins, tock()), (t_late, tick())): add(fx, s, t, .8)
beat = 60/96
for i, t in enumerate(np.arange(t_hint, t_ans-.05, beat)):
    if not (t_five-.12 < t < t_late+.25): add(fx, (tick, tock)[i % 2](), t, .35)
add(fx, clank(), t_closed, .8); add(fx, clank(), t_closed+.19, .3)
for i in range(4): add(fx, xbell((1900, 2010)[i % 2]), t_closed+.12+i*.33, .22*(1-.18*i))
t = t_wrote
while t < t_the-.1: d = rng.uniform(.08, .14); add(fx, stroke(d), t, .55); t += d+.025
add(fx, noise(.05, 600, 3000)*np.exp(-tt(.05)*80), t_the-.08, .3)
add(fx, chug(t_gate_end-t_the+.1), t_the-.1, .5)
add(fx, soft_bell(74), t_forgiven, .5)
add(fx, passing(D-t_lateA), t_lateA, .9)
# ---- voice and levels
v, sr = sf.read(story/"voice/voice.wav"); v = np.interp(np.arange(int(len(v)*SR/sr))*sr/SR, np.arange(len(v)), v); vo = np.zeros(N); vo[:len(v)] = v[:N]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-3]**2)); vo *= .13/rms(vo)
e = np.convolve(np.abs(vo), np.ones(9600)/9600, "same"); mus *= .045/rms(mus)*(1-.38*np.clip(e/.06, 0, 1)); fx *= .42
x = vo+mus+fx; x = np.tanh(x*1.15)/np.tanh(1.15); x *= .89/np.abs(x).max()
f = int(.25*SR); x[-f:] *= np.linspace(1, 0, f); sf.write(out/"mix.wav", np.stack([x, x], 1), SR)
print(f"{D:.2f}s voice {20*np.log10(rms(vo)):.1f} music {20*np.log10(rms(mus)):.1f} fx {20*np.log10(rms(fx)):.1f} dB rms")
