import mido
PPQ=480; BPM=120; TPS=PPQ*BPM/60          # 960 ticks per second: MIDI times = seconds of the WAV
# channel layout (GM)
CH={'lead':(0,80,'Lead (pulse 25/50%)'),'thin':(1,81,'Lead thin (pulse 12.5%)'),
    'bass':(2,38,'Bass (triangle)'),'zap':(3,81,'Zap / sweep'),'rumble':(4,47,'Thunder (timpani)'),
    'drums':(9,0,'Drums / noise')}
def ev2notes(ev):
    out=[]
    for t,kind,a,k,dur in ev:
        if kind=='pulse':
            duty=k.get('duty',0.25); vol=k.get('vol',0.3)
            ch='thin' if duty<=0.125 else 'lead'
            out.append((ch,t,dur,int(round(a[0])),min(127,int(vol*400))))
        elif kind=='tri':
            out.append(('bass',t,dur,int(round(a[0])),100))
        elif kind=='zap':
            out.append(('zap',t,dur,int(round(a[0])),90))
        elif kind=='rumble':
            out.append(('rumble',t,dur,40,90))
        elif kind=='kick':
            out.append(('drums',t,0.1,36,110))
        elif kind=='noise':
            d=a[0] if a else dur
            note=49 if d>=0.15 else (38 if d>=0.06 else 42)   # crash / snare / closed hat
            out.append(('drums',t,max(d,0.05),note,100))
    return out
def write(ev,path):
    notes=ev2notes(ev)
    mf=mido.MidiFile(ticks_per_beat=PPQ,type=1)
    meta=mido.MidiTrack(); mf.tracks.append(meta)
    meta.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(BPM)))
    meta.append(mido.MetaMessage('track_name',name=path.split('/')[-1][:-4]))
    for key,(ch,prog,name) in CH.items():
        ns=[n for n in notes if n[0]==key]
        if not ns: continue
        tr=mido.MidiTrack(); mf.tracks.append(tr)
        tr.append(mido.MetaMessage('track_name',name=name))
        if ch!=9: tr.append(mido.Message('program_change',channel=ch,program=prog,time=0))
        msgs=[]
        for _,t,d,n,v in ns:
            msgs.append((int(round(t*TPS)),1,n,v)); msgs.append((int(round((t+d)*TPS)),0,n,0))
        msgs.sort(key=lambda m:(m[0],m[1]))
        now=0
        for tick,on,n,v in msgs:
            tr.append(mido.Message('note_on' if on else 'note_off',channel=ch,note=max(0,min(127,n)),velocity=v,time=tick-now)); now=tick
    mf.save(path)
