import numpy as np, scipy.io.wavfile as wf
SR=44100
def hz(m): return 440*2**((m-69)/12)
def env(n,a=0.005,d=0.08,s=0.6,r=0.05):
    e=np.ones(n)*s; A=int(a*SR); D=int(d*SR); R=min(int(r*SR),n)
    A=min(A,n); e[:A]=np.linspace(0,1,A)
    D2=min(D,n-A); e[A:A+D2]=np.linspace(1,s,D2)
    e[n-R:]*=np.linspace(1,0,R); return e
def pulse(m,dur,duty=0.25,vib=0.0,slide=0.0,vol=0.3,**k):
    n=int(dur*SR); t=np.arange(n)/SR
    f=hz(m+slide*t/dur)*(1+vib*np.sin(2*np.pi*6*t)*np.clip(t/0.15,0,1))
    ph=np.cumsum(f)/SR%1
    return np.where(ph<duty,1.,-1.)*env(n,**k)*vol
def tri(m,dur,vol=0.35,slide=0.0):
    n=int(dur*SR); t=np.arange(n)/SR
    ph=np.cumsum(hz(m+slide*t/dur))/SR%1
    return (4*np.abs(ph-0.5)-1)*env(n,s=0.9,r=0.02)*vol
rng=np.random.default_rng(1)
def noise(dur,vol=0.25,decay=30):
    n=int(dur*SR); t=np.arange(n)/SR
    # NES-ish stepped noise
    s=np.repeat(rng.choice([-1.,1.],n//8+1),8)[:n]
    return s*np.exp(-t*decay)*vol
def kick(dur=0.12,vol=0.5):
    n=int(dur*SR); t=np.arange(n)/SR
    f=150*np.exp(-t*30)+45; ph=np.cumsum(f)/SR
    return np.sin(2*np.pi*ph)*np.exp(-t*20)*vol
class Track:
    def __init__(s,length): s.b=np.zeros(int(length*SR)+SR)
    def add(s,t,x):
        i=int(t*SR); s.b[i:i+len(x)]+=x[:len(s.b)-i]
    def save(s,name):
        y=s.b; nz=np.nonzero(np.abs(y)>1e-4)[0]; y=y[:nz[-1]+int(0.05*SR)]
        y=y/np.max(np.abs(y))*0.89
        # light echo for depth
        d=int(0.09*SR); e=y.copy(); e[d:]+=0.25*y[:-d]; e=e/np.max(np.abs(e))*0.89
        wf.write(name,SR,(e*32767).astype(np.int16))
def seq(tr,t0,notes,step,fn,**kw):
    t=t0
    for m,l in notes:
        if m is not None: tr.add(t,fn(m,l*step*0.95,**kw))
        t+=l*step
    return t

# ---- MIDI recorder: each generator tags its output, Track.add records the event ----
LAST=[None]
def _tag(fn,kind):
    def w(*a,**k):
        x=fn(*a,**k); LAST[0]=(kind,a,k,len(x)/SR); return x
    return w
pulse=_tag(pulse,'pulse'); tri=_tag(tri,'tri'); noise=_tag(noise,'noise'); kick=_tag(kick,'kick')
_add=Track.add
def _radd(self,t,x):
    if not hasattr(self,'ev'): self.ev=[]
    if LAST[0] is not None: self.ev.append((t,)+LAST[0]); LAST[0]=None
    _add(self,t,x)
Track.add=_radd
_save=Track.save
def _rsave(self,name):
    _save(self,name)
    import midi_out; midi_out.write(self.ev, name.replace('.wav','.mid'))
Track.save=_rsave
# Motif from the recording (sung, ~152 bpm), quantized to C major:
# phrase1: C F C' A B~  phrase2: C F A D' B~  phrase3: C G E C C~
P1=[(0,1),(5,2),(12,1),(9,1),(11,3)]
P2=[(0,1),(5,2),(9,1),(14,1),(11,3)]
P3=[(0,1),(7,2),(4,1),(0,1),(0,3)]
def tp(p,k): return [(m+k,l) for m,l in p]

# 1) GAME START — full tune, bass + drums + final fanfare
s=60/152/2; L=72
tr=Track(8); t=0
lead=tp(P1,L)+tp(P2,L)+[(L+0,1),(L+7,2),(L+4,1),(L+7,1),(L+12,3)]
end=seq(tr,0,lead,s,pulse,duty=0.25,vib=0.006,vol=0.28)
seq(tr,0,[(m-12,l) for m,l in lead],s,pulse,duty=0.125,vol=0.10) # harmony-ish echo
bass=[(48,2),(53,2),(48,2),(55,2)]*3
seq(tr,0,bass,s,tri)
for i in range(24):
    tr.add(i*s, kick() if i%4==0 else noise(0.06,0.12 if i%2 else 0.2,60))
# fanfare arpeggio
for j,m in enumerate([72,76,79,84,88,91,96]): tr.add(end+j*0.04,pulse(m,0.07,duty=0.5,vol=0.18))
tr.add(end+0.3,pulse(84,0.7,duty=0.25,vib=0.01,vol=0.25,s=0.5,r=0.4))
tr.add(end+0.3,pulse(79,0.7,duty=0.5,vol=0.12,s=0.5,r=0.4))
tr.add(end+0.3,tri(36,0.7)); tr.add(end+0.3,kick())
tr.save("out/saponella_inizio_partita.wav")

# 2) LEVEL START — phrase 1 fast, bubbly up-slides, ends on bright chord
s=60/170/2; tr=Track(3)
end=seq(tr,0,tp(P1[:4],76)+[(76+12,1)],s,pulse,duty=0.5,slide=0.6,vol=0.26)
seq(tr,0,[(52,2),(57,2),(52,1)],s,tri)
for j,m in enumerate([76,79,84,88,91,96,100]): tr.add(end+j*0.035,pulse(m,0.06,duty=0.25,vol=0.2))
tr.add(end+0.28,pulse(88,0.4,duty=0.25,vib=0.012,vol=0.24,r=0.3)); tr.add(end+0.28,tri(40,0.4))
tr.save("out/saponella_inizio_schema.wav")

# 3) DEATH — motif in minor, slowing down, pitch falling, a popping bubble
tr=Track(4)
tr.add(0,noise(0.15,0.35,25))                       # pop
tr.add(0,pulse(96,0.12,duty=0.5,slide=-24,vol=0.25))
t=0.18; dm=[(72,0.12),(77,0.14),(84,0.16),(80,0.2),(79,0.22),(75,0.26),(72,0.5)]
for m,d in dm:
    tr.add(t,pulse(m-5,d*0.95,duty=0.25,vib=0.015,vol=0.26))
    tr.add(t,tri(m-29,d*0.95,vol=0.25)); t+=d
tr.add(t,pulse(67,0.9,duty=0.125,slide=-12,vib=0.02,vol=0.25,s=0.7,r=0.6))
tr.add(t,tri(43,0.9,slide=-12))
tr.save("out/saponella_morte.wav")

# 4) HURRY UP — phrase 1 high and nervous, twice, rising a semitone, with alarm trill
s=60/200/2; tr=Track(4); t=0
for k in [79,80]:
    t=seq(tr,t,tp(P1[:4],k)+[(k+11,1)],s,pulse,duty=0.125,vol=0.25)
    for i in range(4): tr.add(t-5*s+i*s,noise(0.04,0.15,80))
for i in range(12):                                   # alarm trill
    tr.add(t+i*0.07,pulse(93+(i%2)*3,0.065,duty=0.5,vol=0.2))
    if i%2==0: tr.add(t+i*0.07,tri(57,0.06))
tr.save("out/saponella_hurry_up.wav")

# 5) SPEED UP — positive power-up: rising sweep, motif fast in bright major, sparkly ending
s=60/220/2; tr=Track(4)
for j in range(10):                                   # whoosh up
    tr.add(j*0.025,pulse(60+j*3,0.05,duty=0.5,vol=0.16))
t0=0.26
t=seq(tr,t0,tp(P1[:4],79)+[(91,1)],s,pulse,duty=0.25,slide=0.4,vol=0.26)
t=seq(tr,t,tp(P1[:4],84)+[(96,1)],s,pulse,duty=0.25,slide=0.4,vol=0.26)
seq(tr,t0,[(55,2),(60,2),(55,1),(60,2),(65,2),(60,1)],s,tri)
for i in range(10): tr.add(t0+i*s, kick(0.08,0.35) if i%5==0 else noise(0.04,0.13,70))
for j,m in enumerate([84,88,91,96,100,103,108,103,108]):   # sparkle
    tr.add(t+j*0.035,pulse(m,0.05,duty=0.125,vol=0.15))
tr.add(t+0.3,pulse(96,0.45,duty=0.25,vib=0.015,vol=0.22,r=0.35))
tr.add(t+0.3,pulse(91,0.45,duty=0.5,vol=0.1,r=0.35))
tr.add(t+0.3,tri(48,0.45)); tr.add(t+0.3,kick())
tr.save("out/saponella_speed_up.wav")

# 6) LIGHTNING — dark: crack, motif in minor low, smooth thunder tail
tr=Track(5)
def zap(m0,m1,dur,vol=0.22,jag=0.08):
    n=int(dur*SR); t=np.arange(n)/SR
    f=hz(m0+(m1-m0)*t/dur)*(1+jag*np.sign(np.sin(2*np.pi*55*t)))
    ph=np.cumsum(f)/SR%1
    return np.where(ph<0.5,1.,-1.)*np.exp(-t*6)*vol
def rumble(dur,vol=0.3,step=120,smooth=120,decay=1.6):
    n=int(dur*SR); t=np.arange(n)/SR
    x=np.repeat(rng.choice([-1.,1.],n//step+1),step)[:n]
    x=np.convolve(x,np.ones(smooth)/smooth,'same')
    x=np.convolve(x,np.ones(smooth)/smooth,'same')
    return x*np.exp(-t*decay)*np.clip(t/0.05,0,1)*vol
zap=_tag(zap,'zap'); rumble=_tag(rumble,'rumble')
tr.add(0,zap(96,60,0.18)); tr.add(0.0,noise(0.22,0.4,16)); tr.add(0.0,kick(0.25,0.55))
# motif in minor, low register, chopped but no octave flicker
Pm=[(0,1),(5,2),(12,1),(8,1),(10,3)]
t=0.24; st=0.045
for m,l in tp(Pm,62):
    for i in range(l*2):
        tr.add(t,pulse(m,st*0.85,duty=0.25,vol=0.22,a=0.002,r=0.01))
        tr.add(t,pulse(m-12,st*0.85,duty=0.5,vol=0.10,a=0.002,r=0.01)); t+=st
    t+=0.015
# dark ending: low minor drone sinking, steady thunder (no tremolo)
tr.add(t,tri(38,1.6,vol=0.38,slide=-3))
tr.add(t,pulse(50,1.4,duty=0.5,vol=0.08,slide=-3,s=0.5,r=1.0))
tr.add(0.15,rumble(2.4,0.35)); tr.add(t-0.05,rumble(1.8,0.35,decay=1.8))
tr.save("out/saponella_fulmine.wav")
