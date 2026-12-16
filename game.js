let dockChoice=0,heading=0,boatSpeed=0,helmActive=false
function topSpeed(){return motorSpeeds[gear.motor]}
function stopBoat(){boatSpeed=0;moving=false;helmActive=false}
function nearRock(u,v){
 // A circular hull leaves room to turn in place even at a dead stop.
 let a=u*scaleMap,b=v*scaleMap
 for(let rock of rockBounds){
 let dx=a-rock.x,dy=b-rock.y,r=rock.r+9
 if(abs(dx)<r&&abs(dy)<r&&dx*dx+dy*dy<r*r)return true
 }
 return false
}
// The entire timber pier is usable, including its sides and outer corners.
const pier={left:dockX+51*dockScale,right:dockX+108*dockScale,top:dockY+144*dockScale,bottom:dockY+162*dockScale,reach:32}
function pierDistance(u,v){
 let a=u*scaleMap,b=v*scaleMap
 return hypot(a-clamp(a,pier.left,pier.right),b-clamp(b,pier.top,pier.bottom))
}
function navigate(dt,turn,throttle){
 const top=topSpeed()
 helmActive=!!(turn||throttle)
 heading+=turn*dt*(angler===2?1.15:1)*(2.38-.6*abs(boatSpeed)/top)
 if(helmActive){angle=heading;aim=maxCast()}
 let target=throttle<0?-.44*top:throttle*top
 // Crossing neutral brakes first. Coasting always reaches an exact stop.
 let acceleration=top*(throttle===0?.84:throttle*boatSpeed<0?1.38:throttle<0?.43:.54)
 boatSpeed+=clamp(target-boatSpeed,-acceleration*dt,acceleration*dt)
 let distance=boatSpeed*dt
 let steps=max(1,Math.ceil(abs(distance)/1.5))
 for(let j=0;j<steps&&distance!==0;j++){
 let u=bx+cos(heading)*distance/steps,v=by+sin(heading)*distance/steps
 if(depth(u,v)<=.22||nearRock(u,v)||pierDistance(u,v)<8){
 boatSpeed=0
 break
 }
 bx=u;by=v
 }
 moving=abs(boatSpeed)>.01
}
let angler=0,mode='title',paused=false,started=false,soundOff=false,bx=702,by=388,angle=-2.75,aim=354,power=0,flight=0,tackle=0,time=0,clock=600,well=[],caught,notice='',until=0
let z,x,y,vy,vx,waterDepth,shoal,cover,area,hooked,tension,speed,twitch=0,lock=0,elapsed=0,keys={},mouse=false,audio,lastSound=0
const speciesFine=5000
let keepRisk=false
function offTarget(f){
 let event=activeEvent()
 return !!event&&!event.targetSpecies.includes(f.i)
}
function cullIndex(){
 let index=well.findIndex(offTarget)
 return index<0?well.length-1:index
}
const total=()=>well.filter(f=>!offTarget(f)).reduce((a,b)=>a+b.lb,0).toFixed(2)
function land(){
 clearInput();tell('')
 if(offTarget(hooked)){
 keepRisk=false
 caught=hooked;mode='release';save();return
 }
 landedCount++
 if(hooked.mark)hooked.mark.landed=true
 caught=hooked
 if(well.length>=5){
 if(!well.some(offTarget)&&caught.lb<=well[4].lb){
 let msg=caught.lb===well[4].lb?'Same weight as your smallest livewell fish':'Smaller than your smallest livewell fish'
 back('');tell(msg+' - released automatically!',3.3)
 effect('splash');save()
 return
 }
 mode='cull'
 }else{
 well.push(caught)
 well.sort((a,b)=>b.lb-a.lb)
 mode='catch'
 }
 save();effect('caught')
}

// Use a separate career slot so the old unrestricted prototype save stays intact.
// Reuse the original key for slot one so existing careers stay in place.
const careerKeys=['pinewater-v3','pinewater-v3-slot2','pinewater-v3-slot3']
let activeSlot=0
function starterGear(){
 return {days:[],pinewaterWin:false,reedwaterWin:false,graniteWin:false,frostfallWin:false,lake:0,entry:null,cash:50,day:1,paint:0,sonar:0,sonarOn:true,gps:true,rod:0,reel:0,line:0,motor:0,lure:5,stock:[0,0,0,0,0,1],radio:0,musicVolume:100}
}
let gear=starterGear(),saved=true,results,selection=0,moving=false,lastSave=0
const careers=careerKeys.map(key=>{
 try{
 let data=JSON.parse(localStorage.getItem(key)||'null')
 if(data&&Array.isArray(data.stock)&&data.stock.length===6)return Object.assign(starterGear(),data)
 }catch{saved=false}
 return null
})
function save(){
 if(started){
 // Resume on the boat after a reload. Keep the clock, bag and depleted fishing spots.
 let taken=[]
 if(surveyDay===gear.day)population.forEach((f,i)=>{if(f.landed)taken.push(i)})
 gear.trip={clock,bx,by,heading,angler,atDock:['dock','shop'].includes(mode),landedCount,taken,
 well:well.map(({i,lb})=>({i,lb})),release:mode==='release',pending:['release','cull'].includes(mode)?{i:caught.i,lb:caught.lb,markIndex:population.indexOf(caught.mark)}:null}
 }else delete gear.trip
 lastSave=time
 careers[activeSlot]=gear
 try{localStorage.setItem(careerKeys[activeSlot],JSON.stringify(gear));saved=true}catch{saved=false}
}
window.addEventListener('pagehide',()=>{if(started)save()})
const motorSpeeds=[.92*62*.67,64,98,142],pumpPower=[1,1.2,1.4,1.65],strength=[1,1.18,1.42,1.75]
const reelRate=[1,1.12,1.26,1.4],dragSeconds=[0,1,2,3.5],popBoost=[1,1.12,1.25,1.4]
const reelReach=tier=>round([22,34,47,60][tier]*(angler===1?12:10))/10
const hookTime=tier=>[.76,.93,1.12,1.32][tier]*(angler===0?1.25:1)
const lineStrength=tier=>strength[tier]*(angler===4?1.2:1)
const fightRate=()=>reelRate[gear.reel]*(angler===4?1.15:1)
const maxCast=()=>reelReach(gear.reel)*units,limit=()=>lineStrength(gear.line),windowSize=()=>hookTime(gear.rod)
function finder(){return gear.sonarOn?gear.sonar:0}
const bare=6,owns=i=>i===bare?!gear.stock.some(Boolean):gear.stock[i]>0
function readyLure(){
 let first=gear.stock.findIndex(n=>n>0)
 tackle=gear.lure=owns(gear.lure)?gear.lure:first<0?bare:first
}
readyLure()
function clearInput(){keys={};mouse=false;stopBoat()}
function tell(n,d=1.6){notice=n;until=time+d}
function dock(){
 if(started&&clock<=0)return finish()
 if(!started&&!activeEvent()&&broke())return gameOver()
 mode='dock';dockChoice=0;bx=dxDock;by=dyDock;heading=angle=0;aim=maxCast();clearInput();tell('');follow(0);save()
}
function pluck(notes){
 notes.forEach((hz,j)=>{
 sound(hz,.32,hz,'triangle',.085,j*.105)
 sound(hz*2,.16,hz*2,'square',.012,j*.105)
 })
}
function leave(){
 if(mode!=='dock')return
 if(!activeEvent())return openEvents()
 bx=(pier.right+pier.reach+8)/scaleMap;by=dyDock;heading=angle=0;follow(0);resetSounder();startMotor();mode='map';started=true;clearInput();aim=maxCast();tell('');save()}
function near(){return pierDistance(bx,by)<=pier.reach}
// Keep the 600-unit save format. Only tournament time runs at reduced speed.
const tournamentRate=.75
const overtimeLimit=100/.9
function lateMinutes(){return clamp(floor(-clock*.9+1e-7),0,100)}
function finish(){
 kitPage=-1
 if(!started||mode==='end')return
 let dq=well.some(offTarget),fine=dq?min(gear.cash,speciesFine):0
 let late=lateMinutes()
 advanceField(600)
 let today=dailyCard(late,dq),day=tourDay(),complete=day===4||dq
 let rows=standings(today,dq),me=rows.find(r=>r.player),place=dq?null:rows.indexOf(me)+1
 let {purse,bigPrize}=awards(activeEvent())
 let payable=complete&&!dq&&me.weight>0
 let nextLake=lakes[lakeId+1]
 let unlocked=payable&&place===1&&nextLake&&!lakeOpen(lakeId+1)?nextLake.name:null
 if(unlocked)gear[nextLake.unlock]=true
 let prize=payable?purse[place-1]||0:0
 let big=rows.filter(r=>r.big>0).sort((a,b)=>b.big-a.big||b.weight-a.weight)[0]
 let bonus=payable&&big?.player?bigPrize:0
 results={dq,fine,purse,bigPrize,unlocked,late,complete,score:me.today,place,prize,bonus,day,rows,big,at:time}
 clock=min(0,clock);started=false
 gear.unpaidFine=dq?speciesFine-fine:0
 gear.cash+=prize+bonus-fine
 if(complete){gear.days=[];gear.entry=null}
 else gear.days.push(today)
 gear.day++;mode='end';clearInput();save()
 if(!late&&!dq)pluck(complete?[392,494,587,784,988,1175]:[392,494,587])
 sound(late||dq?180:420,.65,late||dq?65:870,'triangle')
}
function next(keep){
 if(mode==='end')return morning()
 if(mode==='release'){
 keepRisk=false;buttons=[]
 if(!keep){effect('splash');back('Released / '+species[caught.i]);save();return}
 if(well.length>=5)well.splice(cullIndex(),1)
 if(caught.mark)caught.mark.landed=true
 well.push(caught);well.sort((a,b)=>b.lb-a.lb)
 back('Non-target in well! Release before weigh-in to avoid DQ and $'+speciesFine+' fine')
 save();return
 }
 if(mode==='cull'&&keep){well.splice(cullIndex(),1);well.push(caught);well.sort((a,b)=>b.lb-a.lb)}
 back('');save()
}
function target(){
 let r=min(aim,maxCast())*(['charge','cast'].includes(mode)?.16+.84*power:1)
 return [bx+r*cos(angle),by+r*sin(angle)]
}
function dryBank(a,b){return depth(a,b)<=0}
function discardLure(){
 if(tackle===bare)return
 gear.stock[tackle]--
 readyLure()
}
function bankSnag(){
 effect('bank')
 if(tackle===bare){back('Snagged on the bank! Backup hook recovered.');return}
 discardLure();save();back('')
 tell('Snagged on the bank! You lost your lure! / '+(tackle===bare?'Bare hook only / Restock at dock':names[tackle]+' x'+gear.stock[tackle]),3.8)
}
function back(n){mode='map';power=0;clearInput();tell(n)}
function charge(){if(mode==='map'&&clock>0&&!paused){mode='charge';stopBoat();power=0}}
function launch(){if(mode==='charge'&&!paused){if(power<.08)power=.75;mode='cast';flight=0;effect('cast')}}
// Percentage willing to investigate once per cast, in the shop's lure order.
// Popper, crankbait, jig, spinnerbait, shiner minnow, ribbon worm.
const affinity=[
 [100, 10,  0, 55, 35, 80], // Largemouth
 [ 10,100, 70,  0, 45,  0], // Smallmouth
 [  0, 55, 65, 10,  0,100], // Spotted
 [ 60, 30,  0,100, 75, 10], // Pike
 [  0, 60,100, 10, 40, 50], // Walleye
 [ 35,  0, 10, 40,100, 55]  // Crappie
]
const fishNotes=[
 ['Lily pads','Shallow pads and sheltered pockets','Waits just under the surface.','Pop beside the pads, then pause.'],
 ['Rock piles','Gravel bars and rock piles','Holds above the stones.','Dive the crankbait, then pause.'],
 ['Drop-offs','Drop-offs and submerged timber','Follows the slope near the bottom.','Let the worm settle, then twitch.'],
 ['Weed edges','Weed edges and open lanes','Ambushes prey at mid-depth.','Reel steadily past the weeds.'],
 ['Deep channels','Deep channels and steep ledges','Stays close to the lakebed.','Hop the jig along the bottom.'],
 ['Fallen timber','Fallen timber and shallow brush','Suspends beside branches.','Twitch a minnow above the wood.']
]
function favouriteSpecies(lureID){return affinity.findIndex(row=>row[lureID]===100)}
const retrieveSpeed=1.45
const tips=['Flip near pads','Reel to dive / Pause to rise','Sink then flip','Steady reel','Reel and flip','Sink then flip','Bare hook / Flip near fish']
let windIn=0
function returnLure(){
 if(mode!=='retrieve')return
 clearInput();windIn=z;mode='windIn';tell('')
}
let bite=0,still=0,roll=0,lastMove=-10,lastPop=-10,snag=false
// Daily fish positions are shared by the chart, sonar and cast corridor.
// Composition of each patch by species, aligned with the zone IDs in lake.js.
const habitat=[
 [62, 3, 5,12, 0,18], // lily pads
 [12, 3,23, 4, 3,55], // timber
 [ 4,62,14, 3,15, 2], // gravel
 [ 1, 9,15,11,63, 1], // deep channel
 [22, 4, 5,54, 1,14], // weed edge
 [ 3,12,54, 7,21, 3], // drop-off
 [12,18,17,24,13,16]  // open water
]
function resident(region,roll){
 let ticket=roll*100
 for(let i=0;i<species.length;i++){
 ticket-=habitat[region][i]
 if(ticket<0)return i
 }
 return species.length-1
}
function holdingDepth(i,water){
 return clamp([.48,min(2.1,water*.74),water-.42,water*.46,water-.25,min(1.1,water*.42)][i],.16,water-.15)
}
let population=[],surveyDay=0
const fishGrid=new Map()
function localFish(u,v,r){
 survey()
 let marks=[]
 for(let i=floor((u-r)/128);i<=floor((u+r)/128);i++)
 for(let j=floor((v-r)/128);j<=floor((v+r)/128);j++){
 let cell=fishGrid.get(i*100+j)
 if(cell)marks.push(...cell)
 }
 return marks
}
function lakeWeight(id=lakeId){return lakes[id].weight}
function survey(){
 if(surveyDay===gear.day)return population
 surveyDay=gear.day;population=[]
 let state=gear.day*437+lakeId*7823
 function random(){return (state=state*16807%2147483647)/2147483647}
 for(let a=36*zoom;a<1420*zoom;a+=24)for(let b=95*zoom;b<670*zoom;b+=24){
 let u=a+random()*13,v=b+random()*13,d=depth(u,v)
 if(d<.15||secrets.some(s=>hypot(u/zoom-s.x,v/zoom-s.y)<9))continue
 let region=zone(u,v),i=resident(region,random())
 let water=bottomAt(u,v)
 let home=holdingDepth(i,water)
 population.push({u,v,i,region,home,wary:random(),lb:+((.28+random()**2*.72)*[7,5,4,11,6,2][i]*lakeWeight()).toFixed(2)})
 }
 for(let s of secrets)population.push({u:s.x*zoom,v:s.y*zoom,i:s.i,boss:s.name,lb:s.lb,home:holdingDepth(s.i,bottomAt(s.x*zoom,s.y*zoom)),wary:1})
 fishGrid.clear()
 for(let f of population){
 let k=floor(f.u/128)*100+floor(f.v/128)
 if(!fishGrid.has(k))fishGrid.set(k,[])
 fishGrid.get(k).push(f)
 }
 return population
}
function castFish(){
 let choices=[]
 for(let mark of localFish(bx,by,(z+5)*units)){
 if(mark.landed)continue
 let u=(mark.u-bx)/units,v=(mark.v-by)/units
 let along=u*cos(angle)+v*sin(angle),across=v*cos(angle)-u*sin(angle)
 if(along<1||along>z||abs(across)>4)continue
 // Nearby shallow fish scatter when the boat gets too close.
 if(mark.home<1.5&&hypot(u,v)<4.5)continue
 choices.push({mark,along,across})
 }
 return choices.sort((a,b)=>Number(!!b.mark.boss)-Number(!!a.mark.boss)||b.along-a.along).slice(0,5).map(({mark,along,across},j)=>{
 let {i,wary,lb,home}=mark,side=across<0?-1:1
 let o={x:across,z:along}
 return {mark,i,wary,lb,appealRoll:rnd()*100,x:across,y:home,home,z:along,dir:-side,phase:rnd()*tau,interest:0,nips:0,cool:0,anchor:o}
 })
}
function castBottom(along,across=0){
 return bottomAt(bx+units*(along*cos(angle)-across*sin(angle)),by+units*(along*sin(angle)+across*cos(angle)))
}
function castCover(){
 let objects=[]
 for(let f of features){
 let u=(f.u-bx)/units,v=(f.v-by)/units
 let along=u*cos(angle)+v*sin(angle),across=v*cos(angle)-u*sin(angle)
 if(along<0||along>z+10||abs(across)>9)continue
 objects.push({...f,x:across,z:along,y:bottomAt(f.u,f.v)})
 }
 // Sparse plants and rubble follow the local substrate along the whole retrieve.
 for(let j=0;j<z+13;j+=1.4){
 let side=rnd()<.5?-1:1,a=side*(1.35+5*rnd()),d=castBottom(j,a)
 if(d>5&&rnd()<.65)continue
 objects.push({x:a,z:j,y:d,s:.18+rnd()*(lakeId===1?.61:.35),kind:d<[2.5,4.5,1.28,.45,.95][lakeId]?0:2,phase:time+j})
 }
 return objects
}
function splash(){
 let [a,b]=target()
 if(dryBank(a,b))return bankSnag()
 area=zone(a,b);z=hypot(a-bx,b-by)/units
 if(z<3.9999)return back('Aim farther from shore')
 effect('splash')
 mode='retrieve';waterDepth=bottomAt(a,b)
 x=vy=vx=speed=elapsed=twitch=lock=roll=still=bite=0;y=tackle<=1?0:.07;cameraDepth=0;cameraBed=waterDepth;snag=false;lastMove=lastPop=-10;hooked=null
 cover=castCover()
 shoal=castFish()
 let trophy=shoal.find(f=>f.mark.boss)
 if(trophy)return tell(trophy.mark.boss+' / '+species[trophy.i]+' / '+tips[tackle],3)
 tell(zones[area]+' / '+waterDepth.toFixed(1)+'m / '+tips[tackle],2)
}
function strike(f){
 mode='bite';hooked=f;bite=windowSize()
 effect('bite')
}
function setHook(){
 if(mode!=='bite')return
 beginFight()
 effect('set')
}
function flipRod(){
 if(lock>0||mode!=='retrieve')return
 twitch=.44;lock=.52;lastPop=elapsed
 vy=tackle===0?0:tackle===2||tackle===5?-4.8:-3
 effect(tackle===0?'pop':'flick')
 // A single pulse can draw one nearby bass out of cover.
 let f=selectFollower(true)
 if(f&&f.i<=2){
 f.alert=2.15*popBoost[gear.rod]*(angler===3?1.3:1);f.interest=max(.25,f.interest)
 f.dir=Math.sign(x-f.x)||f.dir
 }
}
function inStrikeZone(f,excited){
 let delta=abs(f.home-y)
 if(tackle===0)return f.home<4.2||excited
 if(tackle===1)return y>=min(.8,waterDepth*.42)&&delta<(excited?3.6:2.4)
 if(tackle===2||tackle===5){
 let bottomFish=f.home>waterDepth*.65||f.home>2.8||f.mark?.region===1||f.mark?.region===2
 return delta<1.45||bottomFish&&waterDepth-y<1.55
 }
 return delta<1.35
}
function selectFollower(pulse=false){
 let best=null,bestScore=Infinity
 for(let f of shoal){
 if(f.passed||f.z>z||f.cool>0)continue
 // Repeated twitches keep the same roll, even at different frame rates.
 let appeal=tackle===bare?100:affinity[f.i][tackle]
 if(!appeal||f.appealRoll>=appeal)continue
 let excited=f.alert>0||(pulse&&f.i<=2)
 let range=excited?(tackle===0?6.2:5.3)*popBoost[gear.rod]*(angler===3?1.25:1):4.4
 let distance=hypot(f.x-x,f.y-y,f.z-z)
 if(distance>range||(!excited&&z-f.z>3.8))continue
 // Prefer a good depth match, then keep a tracking fish from swapping every frame.
 let score=distance+(100-appeal)*.022+(inStrikeZone(f,excited)?0:3)-(f.tracking?1.25:0)-(f.alert>0?1:0)
 if(score<bestScore){best=f;bestScore=score}
 }
 return best
}
function lureStep(dt,reel){
 let floorY=waterDepth-.09
 if(tackle===0){y=vy=0;return}
 if(tackle===1){
 // Float when stopped, dive under lip pressure at a steady retrieve.
 let goal=reel?min(1.86,waterDepth*.63)*min(1,speed/1.2):0
 vy=smooth(vy,clamp((goal-y)*2.9,-1.55,2.35),7,dt)
 }else{
 let acc=[0,0,5.6,(waterDepth*.46-y)*speed*1.35+1.9,(1-y)*speed*1.5+.16,2.6,2][tackle]
 let drag=[0,0,6,2,1,4,5][tackle]
 vy+=(acc-speed*.29*drag-3*vy)*dt
 }
 y=clamp(y+vy*dt,0,floorY)
 if(y===0||y===floorY)vy=0
 if(!reel&&tackle===1&&y<.012){y=0;vy=0}
}
function hunt(dt,reel){
 still=reel?0:still+dt
 if(speed>1&&reel)lastMove=elapsed
 roll=reel&&speed>=.92&&speed<=retrieveSpeed*reelRate[gear.reel]+.05?roll+dt:0
 let pop=elapsed-lastPop,rest=elapsed-lastMove
 // A well-timed flip can tempt an interested fish even if the reel stays held.
 let flip=pop>.12&&pop<1.65
 let pause=rest>.12&&rest<2.05&&still>.1
 let cadence=[flip||pop<2&&still>.15,pause||flip,flip,roll>.85||flip,flip||pause,flip,flip][tackle]
 let focus='',follower=selectFollower()
 for(let f of shoal){
 f.tracking=f===follower
 // Once crossed, a fish cannot reacquire the lure on this cast.
 if(f.passed||f.z>z){
 if(!f.passed&&notice.startsWith("Following"))until=0
 f.passed=true;f.interest=0
 swimTo(f,dt,f.x+.55*f.dir,f.home,f.z+.22,.55)
 continue
 }
 f.alert=f.tracking?max(0,(f.alert||0)-dt):0
 f.cool=max(0,f.cool-dt)
 let excited=f.alert>0
 if(!f.tracking||elapsed<(excited?.12:.55)){
 patrol(f,dt)
 f.interest=max(0,f.interest-dt);continue
 }
 let dx=x-f.x,d=hypot(dx,y-f.y,z-f.z)
 let bottom=tackle===2||tackle===5,depthOK=inStrikeZone(f,excited)
 let eager=depthOK&&(cadence||excited)&&!snag
 // Hold a little inshore of the bait until the fish commits.
 let gap=eager?.29:1.08,side=dx>0?-1:1
 let dart=d>1.8&&sin(elapsed*3+f.phase)>.35
 let pace=excited?5.6:eager?4.9:dart?3.8:2.35
 let offset=eager?.12:.71
 if(abs(dx)<.5)side=-f.dir
 let targetDepth=bottom&&!depthOK?f.home:y+(eager?0:.15)
 swimTo(f,dt,x+side*offset,targetDepth,z-gap,pace)
 if(f.z>z){f.passed=true;continue}

 focus=
 bottom&&!depthOK&&f.home>y+1.4?'Following / Let it sink deeper':
 tackle===1&&!depthOK?'Following / Reel to dive':
 excited&&depthOK?'Closing in!':'Following / '+tips[tackle]
 if(d<1.55)f.interest+=dt
 if(d<.76&&eager&&f.interest>.43){
 let boost=gear.paint===(waterDepth>4?1:2)?.16:0
 if(tackle===bare?rnd()<.045:excited?rnd()<min(.94,.78+.035*gear.rod+boost*.5):f.wary>.32-boost&&rnd()<.55+boost+min(.24,f.nips*.12))return strike(f)
 f.nips++;f.cool=f.nips>=2?60:1.65;f.interest=0;tell('Light nip / try again',1);sound(370,.06,210)
 }else if(f.interest>4.4&&!eager){f.cool=2.4;f.interest=0;tell('Turned away',.75)}
 }
 if(focus&&time>until)tell(focus,.18)
}
function clockText(){
 if(!started&&mode!=='end')return '5:00 AM'
 let m=360+floor((600-clock)*.9+1e-7),h=floor(m/60)
 return (h%12||12)+':'+String(m%60).padStart(2,'0')+(h>=12?' PM':' AM')
}
function update(dt){
 if(paused)return
 time+=dt
 if(started){
 let tick=dt*tournamentRate
 advanceField(min(600,600-clock+tick))
 if(clock>finalHour&&clock-tick<=finalHour){pluck([659,494,659]);tell('Final hour / Weigh in by 3 PM',5)}
 let before=clock
 clock=max(-overtimeLimit,clock-tick)
 if(lateMinutes()===100)return finish()
 if(before>0&&clock<=1e-7){
 clock=min(0,clock)
 if(['dock','shop'].includes(mode))return finish()
 // Lines out at three. Only navigation and weighing in remain.
 kitPage=-1;castSource='';buttons=[];back('');save()
 }else if(time-lastSave>=5)save()
 }
 if(mode==='map'||mode==='charge')follow(dt)
 if(kitPage>=0){if(mode==='map')tickSonar(dt);return}
 let lateral=Number(held('right'))-Number(held('left'))
 let vertical=Number(held('down'))-Number(held('up'))
 if(mode==='map'){
 navigate(dt,lateral,-vertical)
 tickSonar(dt)
 return
 }
 if(mode==='charge'){
 tickSonar(dt)
 if(lateral||vertical){angle=stickHeading(lateral,vertical);aim=maxCast()}
 power=min(1,power+dt*1.12);return
 }
 if(mode==='cast'){flight+=dt;if(flight>=.62)splash();return}
 if(['windIn','bite','retrieve','fight'].includes(mode)){
 cameraDepth=smooth(cameraDepth,max(0,y),10,dt)
 cameraBed=smooth(cameraBed,waterDepth,8,dt)
 }
 if(mode==='windIn'){
 let step=dt*windIn/.52
 y*=max(0,1-step/max(z,.01));z=max(0,z-step)
 waterDepth=castBottom(z,x)
 if(time>lastSound){lastSound=time+.06;effect('click')}
 if(z<=.01)back('Lure returned')
 return
 }
 if(mode==='bite'){
 bite-=dt
 if(bite<=0){mode='retrieve';hooked.cool=5;hooked.interest=0;hooked=null;tell('Spit the lure / '+hint('use')+' on bite',1.75)}
 return
 }
 if(!['retrieve','fight'].includes(mode))return
 elapsed+=dt;twitch=max(0,twitch-dt);lock=max(0,lock-dt)
 let reel=mouse||held('reel')
 if(mode==='fight')return fightStep(dt,lateral,held('down'),reel)
 vx+=(lateral*3.7-vx)*dt*8;x=clamp(x+vx*dt,-4,4)
 speed+=((reel?retrieveSpeed*reelRate[gear.reel]:0)-speed)*dt*8
 if(time>lastSound&&reel){lastSound=time+.09;effect('click')}
 z-=dt*(speed+(twitch>0?.38:0))
 waterDepth=castBottom(max(0,z),x)
 lureStep(dt,reel)
 if(z<.6)return back('Retrieve complete')
 snag=false
 for(let o of cover)if(tackle!==0&&o.kind&&abs(o.z-z)<.33&&abs(o.x-x)<.45*o.s&&o.y-y<(o.log?.63:o.kind===1?2:.9)*o.s){
 if(twitch<=0){snag=true;z=min(z,o.z+.32);tell('Snagged! '+hint('use')+' to flip free',.3)}
 }
 hunt(dt,reel)
}

