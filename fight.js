// Fish positions use metres from the boat, positive depth below the surface.
function smooth(current,target,rate,dt){
 return current+(target-current)*(1-Math.exp(-rate*dt))
}
function swimTo(f,dt,tx,ty,tz,pace){
 let dx=tx-f.x,dy=ty-f.y,dz=tz-f.z
 let rate=min(5,pace/max(.01,hypot(dx,dy,dz)))
 let response=pace>3?11:6
 f.vx=smooth(f.vx||0,dx*rate,response,dt)
 f.vy=smooth(f.vy||0,dy*rate,response,dt)
 f.vz=smooth(f.vz||0,dz*rate,response,dt)
 f.x+=f.vx*dt;f.z+=f.vz*dt
 f.y=clamp(f.y+f.vy*dt,.12,castBottom(f.z,f.x)-.13)
 let velocity=hypot(f.vx,f.vy,f.vz)
 f.beat=(f.beat??f.phase)+(2.2+velocity*4.2)*dt
 f.sway=smooth(f.sway??.4,clamp(.24+velocity*.34,.2,1.3),6,dt)
 if(abs(f.vx)>.12)f.dir=Math.sign(f.vx)
 f.heading=smooth(f.heading??f.dir,f.dir*(1-.55*abs(f.vz)/max(.3,velocity)),9,dt)
 f.pitch=smooth(f.pitch||0,clamp(Math.atan2(f.vy,.46+hypot(f.vx,f.vz)),-.65,.65),7,dt)
}
function patrol(f,dt){
 let t=(f.path??f.phase),hover=sin(elapsed*1.08+f.phase)<-.68
 let pace=hover?.07:.55+.31*cos(t*1.65)
 f.path=t+dt*pace
 let u=f.anchor.x+1.34*sin(t)+.26*sin(t*2.7)
 let v=f.anchor.z+.86*sin(t*2+.8)
 let bed=castBottom(v,u)
 let d=f.home+.22*sin(t*1.7)+.075*cos(elapsed*1.9+f.phase)
 for(let o of cover){
 if(abs(o.x-u)>1.3||abs(o.z-v)>1.3)continue
 let height=o.s*(o.log?.6:o.kind===1?1.65:o.kind===2?.75:.46)
 d=min(d,o.y-height*(1-clamp(hypot(o.x-u,o.z-v)/1.6,0,1))-.2)
 }
 swimTo(f,dt,u,clamp(d,.14,bed-.16),v,pace)
}

let battle
const airTime=1.14
function beginFight(){
 mode='fight';mouse=false;tension=.45*limit();tell('')
 let mass=clamp(hooked.lb/8,.05,1)
 battle={phase:'pump',age:0,t:0,next:3.6+rnd()*1.4,energy:1,mass,rod:0,slack:0,
 force:0,dir:hooked.dir||1,vx:0,vy:0,steer:0,creak:0,click:0,
 jumps:0,runs:0,charges:0,dragLeft:dragSeconds[gear.reel],slipping:false,over:0,loose:0,visualZ:z,away:0,stress:0,turn:0,goal:0,deep:false,impact:0,beat:0,
 face:hooked.dir||1,pitch:0,grace:1.5,stroke:0,counter:false}
}
function fightPhase(name){
 let b=battle
 b.phase=name;b.t=0;b.stress=0;b.counter=false
 if(name==='pump'){
 b.next=3.8+2.1*rnd();b.turn=0
 }else if(name==='surge'){
 b.dir=x>.9?-1:x<-.9?1:rnd()<.5?-1:1
 b.runs++;b.remaining=1.55+b.mass*.6;b.counterTime=0
 b.deep=true
 effect('drag')
 }else if(name==='charge'){
 b.charges++;b.dir=x>0?-1:1;b.remaining=1.55+.32*b.energy
 b.counterTime=0;effect('splash')
 }else if(name==='rise'){
 b.dir=x>0?-1:1;b.jumps++
 effect('drag')
 }else if(name==='jump'){
 y=0;b.vy=0;effect('breach')
 }
}
function chooseRun(){
 let b=battle
 if(tension<limit()*.3)return fightPhase('surge')
 let roll=rnd(),jumper=[0,1,3].includes(hooked.i)
 if(roll<(jumper&&!b.jumps?.54:.16))return fightPhase('rise')
 if(z>3.5&&roll<.84)return fightPhase('charge')
 b.next=b.t+1.8+rnd()*1.5
}
function loseFish(message,snapped=false){
 sound(590,.28,44,'sawtooth',.06)
 let lost=snapped&&tackle!==bare
 if(lost)discardLure()
 back('')
 tell(message+(lost?' / Lure lost!':''),3.8)
 save()
}
function fightStep(dt,steer,pull,reel){
 let b=battle
 b.age+=dt;b.t+=dt;b.impact=max(0,b.impact-dt)
 b.grace=max(0,1.5-b.age)
 b.steer=smooth(b.steer,steer,8,dt)
 b.creak-=dt;b.click-=dt
 // Later lakes have fish that hold their pull longer. Starter rods absorb less load.
 let lakeLoad=lakes[lakeId].load*(hooked.mark?.boss ? 1.1 : 1)
 let rodLoad=[1.12,1.08,1.05,1.03][gear.rod]
 b.energy=max(0,b.energy-dt*(.023-.009*b.mass)/lakeLoad)
 let resistance=b.energy*(.6+.4*b.mass)*lakeLoad
 if(b.phase==='pump'&&b.t>1.65&&b.energy>.22&&tension<.27*limit()&&z>2.5)fightPhase('surge')
 if(b.phase==='pump'&&b.t>b.next&&b.energy>.09)chooseRun()
 let normal=b.phase==='pump',jump=b.phase==='jump',rush=b.phase==='surge',charging=b.phase==='charge'
 let winding=reel&&!pull
 let bed=castBottom(z,x),targetY=y,targetX=x
 if(normal){
 // The rod can lift only one stroke. Unwound line slips back if the rod drops.
 if(pull){
 b.force=smooth(b.force,1,4.6,dt)
 let lift=min(1-b.rod,dt*b.force*(1.04-.23*resistance))
 b.rod+=lift
 let gain=min(max(0,z-.48),lift*pumpPower[gear.rod]*(4.85-2.35*resistance)*(angler===1&&hooked.lb>=4?1.25:1))
 b.slack+=gain;z-=gain
 b.energy=max(0,b.energy-lift*(.15-.07*b.mass)/lakeLoad)
 tension+=dt*1.10*rodLoad*(1-gear.rod*.035)*(.115+.081*resistance+(b.rod>.97?.078:0))*b.force
 if(b.creak<=0){effect('creak');b.creak=.24-.1*tension/limit()}
 }else{
 b.force=0
 let drop=min(b.rod,dt*(winding?1.47*fightRate():.65))
 // A charge can leave slack after the rod has already dropped.
 // Keep taking it up even when there is no rod travel left.
 let take=b.rod>0?b.slack*drop/b.rod:winding?dt*6.5*fightRate():0
 b.rod-=drop;b.slack=max(0,b.slack-take)
 if(winding){
 // Dropping the rod gathers slack. Winding against a taut line adds pressure.
 let pressure=.38+resistance*(.065+(.12-.03*gear.rod)*.7)
 tension=smooth(tension,(drop>0?.415:pressure)*limit(),drop>0?2.85:1.65,dt)
 if(b.energy<.32)z=max(.48,z-dt*(.32-b.energy)*4.8*fightRate())
 }else{
 z+=take
 if(b.grace>0)tension=smooth(tension,.42*limit(),2,dt)
 else tension-=dt*(.135+.055*b.rod)
 }
 }
 b.turn-=dt
 if(b.turn<=0){
 b.turn=.8+rnd()*1.48
 b.goal=(rnd()-.5)*6.2
 b.deep=!b.deep
 }
 targetX=b.goal*(.48+.52*b.energy)+.48*sin(3*b.age)
 targetY=(b.deep?.81:.27)*bed*(.35+.65*b.energy)-b.rod*1.55
 if(z<2.6)targetY=min(targetY,.18+.16*z)
 if(winding&&z<=.76)targetY=.12
 if(b.impact>0)targetY=max(.5,bed*.4)
 }else if(charging){
 // A charge shortens the distance, but only winding takes up loose line.
 let step=min(max(0,z-.5),dt*(1.35+1.65*b.energy))
 z-=step;b.rod=max(0,b.rod-dt*1.9);b.force=0
 b.slack=max(0,b.slack+step-(winding?6.5*dt*fightRate():0))
 if(winding){
 b.counterTime+=dt
 tension=smooth(tension,.43*rodLoad*limit(),5,dt)
 }else tension-=dt*limit()*.51
 targetX=b.dir*1.5;targetY=min(1.15,bed*.36)
 if(b.t>b.remaining&&b.slack<.14&&b.counterTime>.28)fightPhase('pump')
 }else{
 // Counter a run by steering against it. Bow completely when the fish breaches.
 b.rod=max(0,b.rod-dt*1.9);b.force=0
 let lost=min(b.slack,dt*3.6);b.slack-=lost;z+=lost
 b.counter=rush&&steer===-b.dir&&!pull&&!reel
 if(pull||reel){
 b.stress+=dt*(jump&&angler===0?.65:1)
 tension+=dt*(jump?(angler===0?.85:1.32):rush?.52:.46)
 }else{
 b.stress=max(0,b.stress-dt*2)
 tension=smooth(tension,limit()*(jump?.34:b.counter?.43:.56),3,dt)
 }
 if(rush){
 if(b.counter)b.counterTime+=dt
 b.remaining-=dt*(b.counter?1.65:.51)
 if(b.t>5.5&&b.counterTime<.42)return loseFish('Fish ran free / steer against the run')
 b.energy=max(0,b.energy-dt*(b.counter?.15:.016))
 z+=dt*(b.counter?.56:steer===b.dir?3.45:2.55)*(.4+.6*b.energy)
 targetX=b.dir*(b.counter?2.45:3.8)
 targetY=bed*(b.deep?.86:.26)+.35*sin(b.t*6)
 if(b.remaining<=0&&b.counterTime>=.42)fightPhase('pump')
 }else if(!jump){
 targetX=b.dir*2.6
 z+=dt*.6
 b.vy=smooth(b.vy,-max(2.5,bed*.94),7,dt)
 y=max(0,y+dt*b.vy)
 if(y<=0)fightPhase('jump')
 }else{
 let f=min(1,b.t/airTime)
 y=-4*1.55*f*(1-f)
 targetX=b.dir*3
 if(b.stress>.32)return loseFish('The fish jumped and threw the hook!')
 if(f===1){
 y=.08;b.vy=2.7;b.impact=.68;b.energy=max(0,b.energy-.115)
 effect('impact');fightPhase('pump')
 }
 }
 }
 if(b.click<=0&&(reel||rush)){
 effect(rush?'drag':'click');b.click=rush?.13:b.rod>.02?.071:.16
 }
 // The clutch pays out line under sustained load. Lowering the rod resets it.
 b.slipping=false
 let releaseAt=limit()*(.98-.035*gear.reel)
 if(gear.reel&&tension>=releaseAt&&b.dragLeft>0){
 b.slipping=true
 b.dragLeft=max(0,b.dragLeft-dt)
 z+=dt*(1.3+resistance*.9)
 tension=releaseAt
 if(b.click<=0){effect('drag');b.click=.13}
 }else if(tension<limit()*.72){
 b.dragLeft=min(dragSeconds[gear.reel],b.dragLeft+dt*2)
 }
 // A brief overload is recoverable. Bleed the peak immediately on release.
 if(tension>=limit()){
 b.over+=dt;tension=limit()
 if(b.over>=.55)return loseFish('Line snapped from too much tension!',true)
 }else b.over=max(0,b.over-dt*3)
 if(tension<=0&&b.grace<=0){
 tension=0;b.loose+=dt
 if(b.loose>.38)return loseFish('The fish shook free on slack line!')
 }else b.loose=0
 b.visualZ=smooth(b.visualZ,z,1.1,dt)
 b.away=smooth(b.away,rush?1:0,3.4,dt)
 if(b.grace>0)tension=max(tension,.27*limit())
 b.vx=smooth(b.vx,clamp((targetX-x)*2.6,-5,5),5,dt)
 x=clamp(x+b.vx*dt,-4,4)
 waterDepth=castBottom(z,x)
 if(normal||rush||charging){
 let target=clamp(targetY,.12,waterDepth-.16)
 let rate=pull&&normal?-3.7:clamp((target-y)*2.2,-3.2,3.5)
 b.vy=smooth(b.vy,rate,6,dt)
 y=clamp(y+b.vy*dt,.08,waterDepth-.13)
 }
 b.face=smooth(b.face,abs(b.vx)>.28?Math.sign(b.vx):Math.sign(b.face)||1,10,dt)
 b.beat+=dt*(jump?34:rush?23:6+abs(b.vx)*2+abs(b.vy))
 b.pitch=smooth(b.pitch,clamp(b.vy*.17,-.76,.64),7,dt)
 // Once the line is banked at the boat, the fish may surface a few
 // frames after the player releases Reel. Finish without another pump.
 if(normal&&winding&&z<=.76&&b.slack<.1&&b.rod<.06)b.atBoat=true
 if(z>.76||!normal||pull)b.atBoat=false
 if(b.atBoat&&y<.6)return land()
}
