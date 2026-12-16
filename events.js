const lakes=[
 {name:'Pinewater',weight:1,load:1,description:'Pine coves / Rocky points / Deep channels',events:[
  {name:'Bass Open',fee:0,targetSpecies:[0,1,2]},
  {name:'Stone Point Cup',fee:40,targetSpecies:[1]},
  {name:'Deepwater Classic',fee:125,targetSpecies:[4]}
 ]},
 {name:'Reedwater',weight:1.18,load:1.06,unlock:'pinewaterWin',description:'Grassy flats / Sandy beaches / Reed beds',events:[
  {name:'Flats Derby',fee:200,targetSpecies:[0]},
  {name:'Reed Run',fee:350,targetSpecies:[3]},
  {name:'Timber Cup',fee:500,targetSpecies:[5]}
 ]},
 {name:'Granite Reach',weight:1.42,load:1.16,unlock:'reedwaterWin',description:'Granite shoals / Black spruce / Deep glacial basins',events:[
  {name:'Shield Open',fee:750,targetSpecies:[1]},
  {name:'Coldwater Cup',fee:1000,targetSpecies:[4]},
  {name:'North Star Pro',fee:1500,targetSpecies:[3]}
 ]},
 {name:'Frostfall',weight:1.7,load:1.25,unlock:'graniteWin',description:'Snowbound fjords / Ice shelves / Drowned timber',events:[
  {name:'Snowcap Open',fee:2000,targetSpecies:[5]},
  {name:'Icebound Cup',fee:2800,targetSpecies:[4]},
  {name:'Polar Crown',fee:3500,targetSpecies:[3]}
 ]},
 {name:'Ember Caldera',weight:2.05,load:1.35,unlock:'frostfallWin',description:'Final lake / Black basalt / Hot springs / The inner crater',events:[
  {name:'Cinder Cup',fee:4500,targetSpecies:[2]},
  {name:'Ashfall Pro',fee:6000,targetSpecies:[3]},
  {name:'Backwoods Final',fee:8000,targetSpecies:[0,1,2]}
 ]}
]
// The preview, live standings and final settlement use the same ladder.
function awards(event){
 let percent=100+(event?.fee||0)
 return {purse:basePurse.map(amount=>floor(amount*percent/100)),bigPrize:floor(150*percent/100)}
}
function lakeOpen(id){return !!lakes[id]&&(id===0||!!gear[lakes[id].unlock])}
let previewLake=0,eventRow=0,lakeMenu=false,lakeRow=0
function activeEvent(){return lakes[lakeId].events[gear.entry]}
function targetLabel(event){
 return event.targetSpecies.length===3?'Any bass':species[event.targetSpecies[0]]
}
function broke(){return gear.unpaidFine>0||(gear.cash===0&&!gear.stock.some(Boolean))}
function gameOver(){
 mode='gameOver';started=false;clearInput();tell('')
}
let eventOrigin='cabin'
function exitEvents(){
 if(eventOrigin==='cabin'){mode='cabin';clearInput();save()}
 else dock()
}
function openEvents(){
 if(!['dock','cabin'].includes(mode)||activeEvent())return
 if(broke())return gameOver()
 eventOrigin=mode;previewLake=lakeOpen(lakeId)?lakeId:0;eventRow=0;lakeMenu=false;mode='events';clearInput()
}
function toggleLakes(){
 lakeMenu=!lakeMenu;lakeRow=previewLake
}
function chooseLake(id){
 if(!lakeOpen(id))return
 if(previewLake!==id)eventRow=0
 previewLake=id;lakeMenu=false
}
function lakeDropdown(){
 if(lakeMenu)buttons=[]
 button(lakes[previewLake].name,22,44,334,29,toggleLakes,lakeMenu)
 for(let i=0;i<5;i++)rect(335+i,lakeMenu?60-i:56+i,9-i*2,1,ui.white)
 let id=lakeMenu?lakeRow:previewLake
 let locked=lakeOpen(id)?lakes.findIndex((_,i)=>!lakeOpen(i)):id
 let info=locked>0?'Win at '+lakes[locked-1].name+' to unlock '+lakes[locked].name:lakes[id].name+' / '+round(lakeWeight(id)*100)+'% fish size'
 mid(info,492,55,locked>0?tan:mint)
 if(!lakeMenu)return
 rect(0,74,640,286,'#0a1723a8')
 buttons.unshift([0,0,640,360,toggleLakes])
 wood(22,74,334,12+32*lakes.length)
 lakes.forEach((lake,i)=>{
 let open=lakeOpen(i),v=80+i*32
 button(lake.name,28,v,322,30,()=>chooseLake(i),lakeRow===i)
 if(!open){
 let color=ui.white
 bevel(43,v+7,9,9,lakeRow===i?ui.red:ui.navy,color,color);rect(41,v+13,13,10,color);rect(46,v+16,3,4,lakeRow===i?ui.red:ui.navy)
 }
 })
 mid('Up Down choose / '+hint('use')+' select / '+hint('back')+' close',320,334,white)
}
function registerEvent(){
 if(mode!=='events'||lakeMenu||!lakeOpen(previewLake)||activeEvent())return
 let event=lakes[previewLake].events[eventRow]
 if(gear.cash<event.fee)return
 switchLake(previewLake)
 gear.registeredAngler=angler;gear.lake=lakeId;gear.entry=eventRow;gear.cash-=event.fee
 gear.days=[];resetField();cabinChoice=4;exitEvents();pluck([392,494,587])
}
function eventAction(id){
 if(lakeMenu){
 if(id==='back'||id==='pause')return toggleLakes()
 if(['up','down','left','right'].includes(id))lakeRow=(lakeRow+(['up','left'].includes(id)?-1:1)+lakes.length)%lakes.length
 if(id==='use')chooseLake(lakeRow)
 return
 }
 if(id==='back'||id==='pause')return exitEvents()
 if(id==='left'||id==='right')return toggleLakes()
 if(id==='up'||id==='down')eventRow=(eventRow+(id==='up'?2:1))%3
 if(id==='use')registerEvent()
}
function eventScreen(){
 let lake=lakes[previewLake],event=lake.events[eventRow]
 wood(0,0,640,360)
 panel(8,8,624,344)
 mid('Select Tournament',320,19,ui.white,2)
 text(dateLabel(),24,23,tan);text('Cash $'+gear.cash,538,23,mint)
 let {purse,bigPrize}=awards(event)
 mid(lake.description,320,82,ui.silver)
 lake.events.forEach((e,i)=>{
 let v=100+i*53,on=i===eventRow
 keyFace(22,v,334,48,on)
 fish(e.targetSpecies[0],57,v+24,1.85,1,time)
 text(e.name,93,v+10,ui.white)
 text('Target / '+targetLabel(e),93,v+29,ui.silver)
 mid(e.fee?'$'+e.fee:'Free',318,v+20,gear.cash<e.fee?(on?ui.white:red):gold)
 buttons.push([22,v,334,48,()=>eventRow=i])
 })
 wood(366,100,252,154)
 panel(371,105,242,144)
 mid('Prize ladder',492,115,gold)
 purse.forEach((cash,i)=>{
 let u=384+floor(i/6)*115,v=134+i%6*15
 text(i+1,u,v,tan);text('$'+cash,u+44,v,i<5?gold:white)
 })
 mid('Big fish bonus +$'+bigPrize,492,231,mint)
 mid(event.targetSpecies.length===3?'Largemouth / Smallmouth / Spotted Bass':'Only '+targetLabel(event)+' count toward your bag',320,265,white)
 mid('4 days / 6 AM to 3 PM / Best 5 daily / Paid after Day 4',320,279,tan)
 button('Back',22,296,115,29,exitEvents)
 if(gear.cash>=event.fee)button((event.fee?'Pay $'+event.fee+' and enter ':'Enter free / ')+event.name,145,296,473,29,registerEvent,true)
 else{bevel(145,296,473,29,ui.shade,ui.blue,ui.edge);mid('Need $'+(event.fee-gear.cash)+' more to enter',382,307,red)}
 if(!lakeMenu)mid('Left Right lake menu / Up Down event / '+hint('use')+' enter / '+hint('back')+' back',320,334,tan)
 lakeDropdown()
}
function restartRun(){if(mode==='gameOver')pickScreen(true)}
function gameOverScreen(){
 sunset()
 wood(103,95,434,166);panel(110,102,420,152)
 mid('Game Over',320,119,gold,3)
 mid(gear.unpaidFine?'Unpaid fine / $'+gear.unpaidFine+' short':'Out of Cash & Lures',320,158,red,2)
 mid('Start again with $50 and a ribbon worm.',320,185,white)
 button('Start new run',211,205,218,32,restartRun,true)
}
