// All sounds are synthesized locally. The audio clock runs independently of game time.
let mix,noiseBuffer,nextBeat=0,beatIndex=0,nextLap=0,nextBubble=0,lastScene='',lastMuted=null
const strings=new Map()
function gainBus(output,level){
 const bus=audio.createGain()
 bus.gain.value=level;bus.connect(output);return bus
}
function unlock(){
 try{
 if(!audio||audio.state==='closed'){
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 audio=new Context({latencyHint:'interactive'})
 }
 // Safari and Chromium both need resume inside a trusted user gesture.
 if(audio.state!=='running')audio.resume().catch(()=>{})
 if(mix)return
 const master=gainBus(audio.destination,0)
 mix={master,guitar:gainBus(master,0),lake:gainBus(master,0),water:gainBus(master,0)}
 let wake=audio.createBufferSource()
 wake.buffer=audio.createBuffer(1,1,audio.sampleRate);wake.connect(master);wake.start()
 noiseBuffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate)
 let data=noiseBuffer.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 // A short, quiet room reflection adds a little sustain to the wooden soundboard.
 let room=audio.createDelay(.5);room.delayTime.value=.117
 mix.guitar.connect(room);room.connect(gainBus(master,.13))
 breeze(mix.lake,1060,.043,.12)
 breeze(mix.lake,420,.065,.29)
 breeze(mix.water,165,.22,.15)
 breeze(mix.water,360,.055,.31)
 lastMuted=null;lastScene=''
 updateAudio()
 }catch(err){console.warn('Audio setup unavailable',err)}
}
function breeze(bus,hz,level,rate){
 let source=audio.createBufferSource(),filter=audio.createBiquadFilter()
 source.buffer=noiseBuffer;source.loop=true
 filter.type='lowpass';filter.frequency.value=hz;filter.Q.value=.32
 source.connect(filter);filter.connect(gainBus(bus,level))
 let swell=audio.createOscillator()
 swell.frequency.value=rate;swell.connect(gainBus(filter.frequency,hz*.32))
 swell.start();source.start(0,Math.random()*3)
}
function sound(freq,dur,to=freq,type='sine',vol=.07,delay=0,bus){
 if(!mix||soundOff)return
 let t=audio.currentTime+delay,o=audio.createOscillator(),g=gainBus(bus||mix.master,0)
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+dur)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(g);o.start(t);o.stop(t+dur+.005)
}
function rush(startHz,endHz,duration,level,attack=.008,delay=0,bus){
 if(!mix||soundOff)return
 let t=audio.currentTime+delay,s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=gainBus(bus||mix.master,0)
 s.buffer=noiseBuffer;s.loop=true
 f.type='bandpass';f.Q.value=.84
 f.frequency.setValueAtTime(startHz,t);f.frequency.exponentialRampToValueAtTime(endHz,t+duration)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+attack)
 g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 s.connect(f);f.connect(g);s.start(t,Math.random()*3);s.stop(t+duration)
}
// Karplus-Strong string with fractional-delay tuning and a warm body resonance.
function stringBuffer(note){
 if(strings.has(note))return strings.get(note)
 let rate=audio.sampleRate,hz=440*2**((note-69)/12),period=rate/hz-.5
 let n=floor(period),frac=period-n
 let buf=audio.createBuffer(1,round(rate*1.95),rate),out=buf.getChannelData(0)
 let loop=new Float32Array(n+1),body=0,prev=0,peak=.001
 for(let j=0;j<n;j++)loop[j]=.55*sin(tau*j/n)+.24*sin(2*tau*j/n)+.45*(Math.random()*2-1)
 for(let j=0;j<out.length;j++){
 let k=j%loop.length
 let val=loop[(k+1)%loop.length]*(1-frac)+loop[k]*frac
 loop[k]=.498*(val+prev);prev=val
 body+=.37*(val-body)
 let t=j/rate
 out[j]=(.76*body+.1*sin(tau*hz*t)+.07*sin(2*tau*hz*t)*Math.exp(-6*t))*min(1,t*450)*Math.exp(-2.35*t)*min(1,(out.length-j)/400)
 peak=max(peak,abs(out[j]))
 }
 for(let j=0;j<out.length;j++)out[j]/=peak
 strings.set(note,buf);return buf
}
const stations=[
 {name:'Off',description:'Music off / Game sounds stay on'},
 {name:'Dock only',description:'Original fingerstyle / Marina and shop'},
 {name:'Night Bite',description:'MIDI country / 156 BPM',bpm:156},
 {name:'Porch Pick',description:'Lazy back porch banjo / 72 BPM',bpm:72},
 {name:'Bayou Bend',description:'Harmonica and slide / 63 BPM',bpm:63}
]
let channel=-1,trackBus=null
function pick(note,t,volume){
 let s=audio.createBufferSource();s.buffer=stringBuffer(note)
 s.connect(gainBus(trackBus,volume));s.start(t)
}
const chordVoicings=[[40,47,52,56,59,62,64],[45,40,52,55,57,61,64],[47,42,51,57,59,63,66]]
function guitarBeat(i,t){
 let bar=floor(i/4)%12,beat=i%4,chord=chordVoicings[[0,1,0,0,1,1,0,0,2,1,0,2][bar]]
 let phrase=[[4,5,3,6],[6,4,5,3],[3,4,6,4]][bar%3]
 pick(chord[beat%2],t,.16)
 if(beat===0||beat===2)pick(chord[2],t+.026,.059)
 if(beat!==3||bar%3!==1)pick(chord[phrase[beat]],t+.485,.103)
 if(beat===1)pick(chord[3],t+.025,.085)
 if(beat===3&&bar%4===3)pick(chord[4]-1,t+.663,.075)
}
// Bend a plucked steel string into pitch and finish with a small vibrato.
function slide(note,t,from,duration){
 let voice=audio.createBufferSource(),gain=gainBus(trackBus,0)
 voice.buffer=stringBuffer(note)
 let rate=voice.playbackRate
 rate.setValueAtTime(2**(from/12),t)
 rate.exponentialRampToValueAtTime(1,t+duration*.28)
 for(let j=0;j<12;j++)rate.linearRampToValueAtTime(1+.006*sin(j*1.65),t+duration*(.32+j*.055))
 gain.gain.setValueAtTime(.001,t)
 gain.gain.linearRampToValueAtTime(.146,t+.047)
 gain.gain.exponentialRampToValueAtTime(.002,t+duration)
 voice.connect(gain);voice.start(t);voice.stop(t+duration+.01)
}
// Station 1: D-major two-step. Short, palm-muted guitar notes leave
// space for the walking bass and the high steel answers.
const nightChords=[
 [38,50,57,62,66], // D
 [43,50,55,59,67], // G
 [33,52,57,61,64], // A
 [40,52,55,59,64]  // Em
]
const nightChanges=[
 0,0,0,0, 1,1,0,0, 0,0,1,1, 3,2,0,2,
 0,0,0,0, 1,1,1,1, 0,0,1,1, 3,2,0,2
]
// Eighth-note slots. Negative notes slide up from the preceding fret.
const nightFills={
 2:[0,57,62,-66,64,62,0,57], 3:[62,0,0,0,0,0,0,0],
 5:[0,0,67,69,-71,69,67,62], 7:[66,0,64,62,57,0,0,0],
 9:[0,0,0,57,59,62,-66,0],11:[67,0,71,69,67,0,64,0],
 13:[64,0,61,59,57,0,0,0],15:[0,0,57,59,61,0,64,61],
 16:[-69,0,69,0,66,64,62,0],17:[0,57,62,64,66,0,0,0],
 18:[69,0,71,69,0,66,64,62],19:[66,0,0,0,0,0,62,66],
 20:[-67,0,67,69,71,0,69,67],21:[62,0,0,0,59,62,64,0],
 22:[67,0,71,0,74,71,69,67],23:[0,0,62,64,67,0,0,0],
 24:[-66,0,69,0,66,0,64,62],25:[57,0,62,64,66,0,0,0],
 26:[67,0,71,69,67,0,62,0],27:[59,0,62,0,67,0,0,0],
 28:[64,0,67,0,71,69,67,64],29:[61,0,64,0,69,0,67,64],
 30:[-66,0,64,62,0,57,62,0],31:[0,0,0,0,57,59,61,0]
}
function countryPick(note,t,d,vol,bend=false){
 const voice=audio.createBufferSource(),envNode=gainBus(trackBus,0),env=envNode.gain
 voice.buffer=stringBuffer(note)
 if(bend){
 voice.playbackRate.setValueAtTime(2**(-2/12),t)
 voice.playbackRate.exponentialRampToValueAtTime(1,t+.064)
 }
 env.setValueAtTime(0,t);env.linearRampToValueAtTime(vol,t+.003)
 env.setTargetAtTime(0,t+d*.7,d*.085)
 voice.connect(envNode);voice.start(t);voice.stop(t+d+.015)
}
function radioBeat(track,i,t){
 const s=60/track.bpm,bar=floor(i/4)%32,b=i%4,idx=nightChanges[bar]
 const [root,low,midNote,third,top]=nightChords[idx]
 const next=nightChords[nightChanges[(bar+1)%32]][0]
 const off=t+s*.52,delay=t-audio.currentTime
 let bass=b===2?root+(root<38?7:-5):root
 if(b===3&&next!==root)bass=next+(next>root?-2:2)
 if(b%2===0||b===3&&next!==root){
 const freq=440*2**((bass-69)/12)
 sound(freq,s*1.65,freq,'triangle',.128,delay,trackBus)
 countryPick(bass+12,t,s*.7,.058)
 }
 // Kick, side stick, closed hats and a little open hat at the turnaround.
 if(b%2===0)sound(119,.18,48,'sine',.14,delay,trackBus)
 else{
 sound(226,.078,154,'triangle',.067,delay,trackBus)
 rush(3200,1350,.128,.082,.002,delay,trackBus)
 }
 rush(9400,6900,.05,.027,.002,delay,trackBus)
 rush(9200,5700,b===3&&bar%4===3?.17:.064,.034,.002,delay+s*.52,trackBus)
 if(b%2){
 ;[low,midNote,third,top].forEach((n,j)=>countryPick(n,t+j*.009,s*.43,.048-j*.004))
 }else countryPick(b===0?low:midNote,t,s*.61,.094)
 const lick=[[57,62,64,66],[55,59,62,67],[57,61,64,61],[55,59,64,67]][idx]
 countryPick(lick[bar%2?3-b:b],off,s*.41,.062,b===2&&idx===0&&bar%2===0)
 const fill=nightFills[bar]
 if(!fill)return
 for(let k=b*2;k<b*2+2;k++){
 const note=fill[k]
 if(!note)continue
 const at=k%2?off:t,d=s*(fill[k+1] ? .54 : 1.13)
 countryPick(abs(note),at,d,.118,note<0)
 if(bar>=16&&k%2===0)bandNote(abs(note),at+.012,d*.89,.036,true)
 }
}
// A little General MIDI-style horn section, with a softer reed for the radio.
let hornWave,reedWave
function bandNote(note,t,d,vol,reed=false){
 let o=audio.createOscillator(),bus=gainBus(trackBus,0),env=bus.gain
 let hz=440*2**((note-69)/12)
 if(reed){
 reedWave??=audio.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.39,.28,.12,.08]))
 }else{
 hornWave??=audio.createPeriodicWave(new Float32Array(9),new Float32Array([0,1,.68,.51,.42,.31,.19,.11,.06]))
 }
 o.setPeriodicWave(reed?reedWave:hornWave)
 o.frequency.setValueAtTime(hz*(reed?.947:.989),t)
 o.frequency.exponentialRampToValueAtTime(hz,t+d*.16)
 if(reed)for(let k=4;k<=24;k++)o.frequency.linearRampToValueAtTime(hz*(1+.006*sin(k*d*1.45)),t+k*d/24)
 env.setValueAtTime(.0001,t)
 env.linearRampToValueAtTime(vol,t+min(d*.17,reed?.14:.023))
 env.linearRampToValueAtTime(vol*.74,t+d*.8)
 env.exponentialRampToValueAtTime(.0001,t+d+.045)
 o.connect(bus);o.start(t);o.stop(t+d+.055)
}
function fanfareBeat(i,t){
 let k=i%32,bar=floor(k/4),beat=k%4,s=60/114
 let root=[48,43,45,41,48,41,43,48][bar]
 let melody=[67,72,76,79, 77,74,71,67, 69,72,76,81, 79,77,0,72,
  76,79,84,0, 81,79,77,72, 74,76,77,79, 84,0,0,0]
 let note=melody[k]
 if(note){
 let length=k===28?3.5:melody[k+1]===0?1.75:beat===3?.67:.86
 bandNote(note,t,s*length,.135)
 bandNote(note-12,t+.012,s*length,.079)
 if([0,7,15,23,26].includes(k))bandNote(note,t+s*.76,s*.18,.084)
 }
 if(beat%2===0){
 bandNote(root,t,s*1.63,.109);bandNote(root+7,t,s*1.54,.064)
 sound(117,.21,46,'sine',.23,t-audio.currentTime,trackBus)
 }else if(k<29){
 rush(2400,900,.118,.113,.004,t-audio.currentTime,trackBus)
 if(beat===3)for(let j=1;j<4;j++)rush(2100,1200,.074,.034+j*.012,.002,t-audio.currentTime+j*s/4,trackBus)
 }
 if(k===0||k===28)rush(7100,3700,.89,.084,.008,t-audio.currentTime,trackBus)
}
function porchBeat(i,t){
 // A lazy alternating thumb with high, syncopated banjo answers.
 let s=60/72,bar=floor(i/4)%8,b=i%4
 let chord=[[38,57,62,66],[43,55,59,62],[45,57,61,64],[47,59,62,66]][[0,0,1,0,3,1,2,0][bar]]
 if(b%2===0)pick(chord[0]+(b===2?-5:0),t,.135)
 pick(chord[[1,3,2,3][b]],t+.025,.083)
 if(b!==3||bar%2===0)pick(b===1?69:chord[b===2?3:2],t+s*.56,.057)
 if(b===3&&bar%2)slide(chord[2],t,-2,.74)
}
function bayouBeat(i,t){
 let beat=i%4,bar=floor(i/4)%8
 let bass=[41,45,46,41,38,43,48,41][bar],minor=[1,4,5].includes(bar)
 if(beat===0||beat===2)pick(bass+(beat===2?7:0),t,.124)
 pick(bass+12+[0,7,minor?3:4,7][beat],t+.037,.055)
 if(!beat){
 let n=[69,72,74,69,65,67,64,65][bar]
 bandNote(n,t+.098,1.46,.082,true)
 if(bar%2===0)bandNote(n-2,t+1.65,.51,.062,true)
 }else if(beat===2&&bar%2)slide(bass+19,t+.12,-2,1.63)
}
function musicClock(scene,now,muted){
 const selected=(mode==='title'||mode==='pick')?5:gear.radio===1&&scene!=='guitar'?0:gear.radio
 if(selected!==channel){
 if(trackBus)trackBus.gain.setTargetAtTime(0,now,.035)
 trackBus=selected?gainBus(mix.guitar,1):null
 channel=selected;beatIndex=0;nextBeat=now+.035
 }
 if(!selected||muted||audio.state!=='running')return
 let track=selected===5?{bpm:114}:stations[selected]
 nextBeat=max(nextBeat,now+.005)
 while(nextBeat<now+.16){
 if(selected===1)guitarBeat(beatIndex++,nextBeat)
 else if(selected===2)radioBeat(track,beatIndex++,nextBeat)
 else if(selected===3)porchBeat(beatIndex++,nextBeat)
 else if(selected===4)bayouBeat(beatIndex++,nextBeat)
 else fanfareBeat(beatIndex++,nextBeat)
 nextBeat+=60/(track.bpm||76)
 }
}
// One looping outboard voice. The crank, ignition and running motor all
// pass through the same mute and pause bus as the rest of the game.
let outboard=null
function makeOutboard(){
 const rate=audio.sampleRate,buffer=audio.createBuffer(1,rate*2,rate)
 const pcm=buffer.getChannelData(0)
 let rumble=0
 for(let i=0;i<pcm.length;i++){
 let t=i/rate
 // Uneven firing pulses with a little mechanical vibration and prop wash.
 let p=tau*48*t+.08*sin(tau*5*t)+.03*sin(tau*13*t)
 let pulse=(.5+.5*cos(p))**6
 rumble=.88*rumble+.12*(Math.random()*2-1)
 pcm[i]=.29*sin(p)+.18*sin(2*p+.32)+.11*sin(3*p)+.08*sin(5*p)+
   .13*sin(p*.5)+.12*(pulse-.226)+rumble*(.14+.52*pulse)
 }
 const source=audio.createBufferSource(),tone=audio.createBiquadFilter()
 const bus=gainBus(mix.master,0),volume=gainBus(bus,0)
 source.buffer=buffer;source.loop=true;tone.type='lowpass';tone.frequency.value=580
 source.connect(tone);tone.connect(volume);source.start()
 return {source,tone,bus,volume,ignition:-10}
}
function startMotor(){
 if(!mix||soundOff)return
 outboard??=makeOutboard()
 const motor=outboard
 motor.ignition=audio.currentTime
 // Starter solenoid, three compression strokes, then the motor catches.
 sound(980,.062,255,'triangle',.115,0,motor.bus)
 for(let i=0;i<3;i++){
 let delay=.035+i*.117
 rush(750,250,.15,.22,.012,delay,motor.bus)
 sound(93+i*11,.14,44+i*8,'triangle',.26,delay,motor.bus)
 }
 rush(190,1080,.55,.21,.065,.35,motor.bus)
 sound(65,.37,158,'triangle',.15,.35,motor.bus)
}
function motorAudio(now,muted){
 let drive=mode==='map'&&!muted
 if(!outboard){
 if(!drive||!helmActive)return
 outboard=makeOutboard()
 }
 let {source,tone,bus,volume,ignition}=outboard
 if(!drive)outboard.ignition=-10
 let age=now-ignition
 let flare=age<.32||age>1.32?0:sin(pi*(age-.32))**2
 let ratio=abs(boatSpeed)/topSpeed()
 let rpm=max(flare*.62,ratio)
 let gain=max(flare*.27,helmActive?.128+.11*ratio:.235*Math.sqrt(ratio))
 if(!drive||(!moving&&!helmActive&&flare===0))gain=0
 bus.gain.setTargetAtTime(drive?1:0,now,.023)
 volume.gain.setTargetAtTime(gain,now,gain?.052:.024)
 source.playbackRate.setTargetAtTime((.87+rpm*1.83)*(1+.075*gear.motor),now,.08)
 tone.frequency.setTargetAtTime(470+rpm*1280,now,.08)
}
let lastMusicVolume=-1
function updateAudio(){
 if(!mix)return
 const now=audio.currentTime,muted=soundOff||paused||document.hidden
 motorAudio(now,muted)
 if(lastMuted!==muted){
 mix.master.gain.setTargetAtTime(muted?0:.82,now,.014);lastMuted=muted
 }
 const scene=['cabin','dock','shop','events','gameOver','end','title','pick'].includes(mode)?'guitar':['bite','retrieve','windIn','fight'].includes(mode)?'water':'lake'
 if(scene!==lastScene||gear.musicVolume!==lastMusicVolume){
 lastMusicVolume=gear.musicVolume
 let level=scene==='water'?.38:scene==='lake'?.67:.92
 mix.guitar.gain.setTargetAtTime(level*lastMusicVolume/100,now,.06)
 }
 if(scene!==lastScene){
 for(let id of ['lake','water'])mix[id].gain.setTargetAtTime(id===scene?1:0,now,.24)

 if(scene==='water')nextBubble=now+.42
 lastScene=scene
 }
 musicClock(scene,now,muted)
 if(muted||audio.state!=='running')return
 if(scene==='lake'&&now>=nextLap){
 rush(480,1740,.96,.11,.28,0,mix.lake)
 rush(1320,350,.85,.085,.14,.41,mix.lake)
 sound(185,.21,290,'sine',.019,.38,mix.lake)
 nextLap=now+1.1+Math.random()*1.9
 }else if(scene==='water'&&now>=nextBubble){
 for(let j=0;j<3;j++){
 let f=270+Math.random()*245+j*80
 sound(f,.16,f*1.85,'sine',.038-j*.006,j*.105,mix.water)
 }
 nextBubble=now+1.8+Math.random()*3.5
 }
}
function toggleSound(){
 soundOff=!soundOff;updateAudio()
 if(!soundOff)sound(550,.13,825,'sine',.065)
}
function effect(kind){
 if(!mix||soundOff)return
 switch(kind){
 case 'creak':{
 let bend=clamp(tension/limit(),0,1)
 let f=115+155*bend
 sound(f,.21,f*1.19,'triangle',.055)
 sound(f*2.03,.14,f*2.2,'sine',.023,.012)
 rush(f*3,f*5,.18,.074,.048);break
 }
 case 'breach':
 rush(410,3600,.46,.41,.045);sound(124,.23,264,'triangle',.19);break
 case 'impact':
 rush(2900,260,.79,.54,.016);sound(128,.35,38,'sine',.39)
 for(let i=0;i<7;i++)sound(300+i*53,.18,525+i*122,'sine',.041,.04*i)
 break
 case 'pop':
 sound(510,.065,102,'sine',.33);sound(146,.115,315,'sine',.22,.035)
 rush(4300,720,.12,.23,.002);rush(950,2600,.17,.085,.018,.04);break
 case 'flick':
 sound(245,.08,570,'triangle',.063);rush(1900,420,.14,.09,.006);break
 case 'bank':
 sound(158,.13,43,'triangle',.32);rush(790,160,.11,.27,.002)
 rush(6600,1750,.041,.2,.001,.035);sound(1090,.035,210,'square',.04,.04);break
 case 'cast':
 rush(340,3900,.54,.28,.165);rush(3200,620,.35,.12,.045,.18)
 sound(570,.39,146,'triangle',.05);break
 case 'splash':
 rush(3200,420,.47,.38);sound(205,.22,52,'sine',.25)
 for(let i=0;i<11;i++){let f=300+Math.random()*1050;sound(f,.15,f*1.35,'sine',.041,i*.028)}
 break
 case 'click':
 rush(6200,2400,.033,.15,.001);sound(1240,.039,435,'triangle',.086);break
 case 'drag':
 rush(2800,490,.1,.12,.002);sound(1240,.135,780,'sawtooth',.025);break
 case 'bite':
 rush(4700,750,.25,.5,.003);sound(188,.24,44,'sine',.46)
 sound(910,.1,1280,'triangle',.14,.015);sound(1250,.12,1540,'triangle',.11,.093);break
 case 'set':
 rush(7300,1450,.11,.36,.001);sound(1350,.095,180,'triangle',.19)
 sound(300,.16,112,'triangle',.15,.04);break
 case 'caught':
 ;[392,494,587,784,988,1175].forEach((f,j)=>{
 sound(f,.54,f,'triangle',.17,j*.108)
 sound(f/2,.42,f/2,'sine',.09,j*.108)
 })
 rush(6000,2700,.57,.12,.008,.53);break
 }
}

// Each chord shares its consonant and vowel timing with the plaque's jaw.
const bassSong=[
 {at:.42,length:.32,vowel:.19,notes:[43,55,59,62]},
 {at:.85,length:.32,vowel:.19,notes:[38,54,60,62]},
 {at:1.28,length:1.48,vowel:.57,notes:[31,50,59,67]}
]
let plaqueVoice=null,plaqueStart=-10,plaqueAudio=false
function plaqueAge(){
 return (plaqueAudio?audio.currentTime:performance.now()/1000)-plaqueStart
}
function stopPlaque(){
 if(plaqueVoice){
 plaqueVoice.gain.cancelScheduledValues(audio.currentTime)
 plaqueVoice.gain.setTargetAtTime(0,audio.currentTime,.015)
 plaqueVoice=null
 }
 plaqueStart=-10;plaqueAudio=false
}
// Harmonic peaks at the open "uh" and closed nasal "mm" resonances.
function quartetWave(hz,hum){
 let amp=new Float32Array(37)
 for(let n=1;n<amp.length;n++){
 let f=n*hz
 let peak=(center,width)=>Math.exp(-(((f-center)/width)**2))
 amp[n]=(hum?1.3*peak(240,120)+.15*peak(920,140):
 .95*peak(620,145)+.57*peak(1170,185)+.29*peak(2510,260)) / Math.sqrt(n)
 amp[n]+=(hum?.6:.29)/(n*n)
 }
 return audio.createPeriodicWave(new Float32Array(amp.length),amp)
}
function singPlaque(){
 if(plaqueAge()<3.25)return
 plaqueAudio=!!mix&&!soundOff&&audio.state==='running'
 plaqueStart=plaqueAudio?audio.currentTime:performance.now()/1000
 if(!plaqueAudio)return
 plaqueVoice=gainBus(mix.master,.82)
 for(let {at,length,vowel,notes} of bassSong){
 let start=plaqueStart+at
 rush(420,130,.067,.12,.003,at,plaqueVoice)
 notes.forEach((midi,i)=>{
 let t=start+i*.006,hz=440*2**((midi-69)/12),volume=[.158,.106,.086,.073][i]
 for(let hum of [false,true]){
 let singer=audio.createOscillator(),voice=gainBus(plaqueVoice,0)
 singer.setPeriodicWave(quartetWave(hz,hum))
 let pitch=singer.frequency
 pitch.setValueAtTime(hz*.89,t)
 pitch.exponentialRampToValueAtTime(hz,t+.065)
 for(let j=.1;j<length;j+=.025)
 pitch.linearRampToValueAtTime(hz*(1+.006*sin((30+i)*j+i)*min(1,j*2)),t+j)
 let env=voice.gain
 env.setValueAtTime(0,t)
 if(hum){
 env.setValueAtTime(0,t+vowel-.075)
 env.linearRampToValueAtTime(volume*.68,t+vowel+.018)
 env.linearRampToValueAtTime(volume*.52,t+length-.09)
 env.linearRampToValueAtTime(0,t+length)
 }else{
 env.linearRampToValueAtTime(volume,t+.035)
 env.linearRampToValueAtTime(volume*.82,t+vowel-.07)
 env.linearRampToValueAtTime(0,t+vowel+.03)
 }
 singer.connect(voice);singer.start(t);singer.stop(t+length+.01)
 }
 })
 }
}
