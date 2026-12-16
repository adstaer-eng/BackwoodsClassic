const finalHour=600/9
// Roster order doubles as the saved angler ID. Keep the first three skill sets stable.
const players=[
 {name:'Virgil Pyle',role:'Creek veteran',skill:'Old iron nerves',color:'#ffb45b',
  story:["Virgil hasn't missed a bite since 1968.","That was the day he got married.","He still checks the wedding video to","see which way the bobber went."],
  perks:['25% longer hook window','35% less jump stress']},
 {name:'Bo Ruckus',role:'Power caster',skill:'County fair cannon',color:'#ff895f',
  story:['Bo won the county skillet toss six','summers straight. He lost his title','when Trixie proved the skillet was','still attached to a fishing rod.'],
  perks:['20% longer casts','25% more lift on fish 4 lb and up']},
 {name:'Trixie Watts',role:'Trailer park tech',skill:'Satellite hairdo',color:'#ff96c7',
  story:['Trixie wired a fish finder into her','beehive. She can spot bass at 40 feet','and gets free cable if she stands','on the cooler facing Nashville.'],
  perks:['20% off fish finders','15% faster boat turning']},
 {name:'Ruby Pickett',role:'Topwater ace',skill:'Front porch rhythm',color:'#ff9eaf',
  story:['Ruby plays washboard at the dance hall.','One night she tapped out a two-step','on the dock and three bass jumped','straight into the tip bucket.'],
  perks:['25% wider bass twitch range','30% longer bass interest on twitches']},
 {name:'Roscoe Riggs',role:'Rodeo showboat',skill:'Winch wrist',color:'#ffce61',
  story:['Roscoe enters every weigh-in to his','own theme song. His last bass rode in','on a tiny parade float. The judges','made him take the wheels off.'],
  perks:['20% stronger line','15% faster reeling during fights']}
]
const fieldNames=['Bubba Clay','Loretta Boone','Clyde Tucker','Jolene Cobb','Waylon Pruitt','Otis McGraw','Bonnie Jean Bell','Jethro Yates','Dale Holler','Rusty Boone','Wanda Mae Duke','Billy Ray Tate','Cletus Fry','Skeeter Hayes']
const basePurse=[500,325,225,150,100,80,65,50,40,30,20,10]
let field=[],board=false,titleRow=0,pickIndex=0
function resetField(){
 field=fieldNames.map((name,i)=>{
 let tier=i<3?2:i<10?1:0
 return {name,tier,bag:[],count:0,next:18+((gear.day*53+i*137)%79),seed:(gear.day*5471+i*91939)%2147483646+1}
 })
}
// Individual event clocks make the same day's field independent of frame rate.
function advanceField(seconds){
 for(let r of field){
 const rand=()=> (r.seed=r.seed*16807%2147483647)/2147483647
 while(r.next<=seconds){
 let lb=+(.62+.29*r.tier+rand()**2*(3.2+.72*r.tier)+(rand()<.034?2.7:0)).toFixed(2)
 let event=activeEvent()
 if(event&&event.targetSpecies.length===1){
 let limitLb=[7,5,4,11,6,2][event.targetSpecies[0]]
 lb=+min(limitLb,lb*limitLb/7).toFixed(2)
 }
 lb=+(lb*lakeWeight()).toFixed(2)
 r.count++
 r.bag.push(lb);r.bag.sort((a,b)=>b-a);r.bag.length=min(r.bag.length,5)
 r.next+=(76+rand()*116)*(1-.19*r.tier)
 }
 }
}
const tourDay=()=>gear.days.length+1
// Slot zero belongs to the player. Other slots keep roster order across days.
// Store integer hundredths of a pound so the displayed daily weights add exactly.
function dailyCard(late=lateMinutes(),dq=false){
 let eligible=well.filter(f=>!offTarget(f))
 let card=[{points:dq?0:round(round(+total()*100)*(100-late)/100),big:dq||late===100?0:eligible[0]?.lb||0,count:landedCount,kept:eligible.length}]
 for(let r of field)card.push({points:r.bag.reduce((s,n)=>s+round(n*100),0),big:r.bag[0]||0,count:r.count,kept:r.bag.length})
 return {card,late}
}
function standings(today=dailyCard(),dq=false){
 let rows=today.card.map((f,i)=>{
 let past=0,big=f.big,count=f.count
 for(let d of gear.days){
 let prev=d.card[i]
 past+=prev.points;big=max(big,prev.big);count+=prev.count
 }
 let player=i===0,r=field[i-1]
 return {name:player?players[angler].name:r.name,tier:player?'You':['Rookie','Pro','Veteran'][r.tier],
 player,dq:player&&dq,count,kept:f.kept,past:past/100,today:f.points/100,
 weight:player&&dq?0:(past+f.points)/100,big:player&&dq?0:big}
 })
 return rows.sort((a,b)=>Number(a.dq)-Number(b.dq)||b.weight-a.weight||b.big-a.big)
}
let landedCount=0
let freshStart=false,deleting=false,deleteSlot=-1,confirmDelete=false,deleteError=false
function pickScreen(fresh=false){
 freshStart=fresh;mode='pick';pickIndex=fresh?0:angler;clearInput();pluck([330,392,494])
}
function selectPlayer(j){
 if(freshStart){
 gear=starterGear();readyLure();surveyDay=0;resetSounder();freshStart=false
 }
 switchLake(gear.lake);clock=600;well=[];started=false
 angler=j;gear.registeredAngler=j;morning();pluck([392,494,587,784])
}
function loadGame(){
 if(!careers[activeSlot])return
 gear=careers[activeSlot]
 if(gear.radio===1)gear.radio=0
 surveyDay=0;resetSounder();readyLure()
 switchLake(gear.lake)
 let trip=gear.trip
 if(!trip&&broke()&&!activeEvent())return gameOver()
 // Pre-selection careers already on the lake resume in the free bass opener.
 if(trip&&!activeEvent()){
 gear.entry=0
 trip.well=trip.well.filter(f=>f.i<3);trip.landedCount=trip.well.length
 if(trip.pending&&trip.pending.i>=3)trip.release=true
 else if(trip.pending&&trip.well.length<5){
 trip.well.push(trip.pending);trip.well.sort((a,b)=>b.lb-a.lb)
 trip.landedCount++;trip.pending=null
 }
 }
 if(!trip)return selectPlayer(gear.registeredAngler??0)
 clearInput();readyLure();resetSounder()
 ;({clock,bx,by,heading,angler,landedCount,well}=trip)
 angle=heading;aim=maxCast();started=true;lastSave=time
 resetField();advanceField(min(600,600-clock))
 let fishList=survey()
 for(let j of trip.taken)if(fishList[j])fishList[j].landed=true
 follow(0);tell('')
 if(trip.pending){caught=trip.pending;caught.mark=fishList[caught.markIndex];keepRisk=false;mode=trip.release?'release':'cull'}
 else if(trip.atDock)dock()
 else{mode='map';tell('Tournament resumed')}
}
function chooseCareer(i){
 titleRow=i
 if(deleting){
 if(careers[i]){deleteSlot=i;confirmDelete=false;buttons=[]}
 return
 }
 activeSlot=i;buttons=[];deleteError=false
 if(careers[i])loadGame()
 else pickScreen(true)
}
function toggleDelete(){
 deleting=!deleting;deleteError=false;buttons=[]
 titleRow=deleting?careers.findIndex(Boolean):0
 if(titleRow<0)titleRow=4
}
function answerDelete(yes){
 if(deleteSlot<0)return
 if(yes){
 try{
 localStorage.removeItem(careerKeys[deleteSlot])
 careers[deleteSlot]=null
 }catch{deleteError=true}
 }
 deleting=false;deleteSlot=-1;confirmDelete=false;buttons=[]
}
function titleControl(){paused=true;openSettings()}
function titleAction(id){
 if(mode==='title'){
 let direction=['left','up'].includes(id)?-1:['right','down'].includes(id)?1:0
 if(deleteSlot>=0){
 if(direction)confirmDelete=!confirmDelete
 if(id==='pause'||id==='back')answerDelete(false)
 if(id==='use')answerDelete(confirmDelete)
 return
 }
 if(deleting&&(id==='back'||id==='pause'))return toggleDelete()
 if(direction){
 do{titleRow=(titleRow+direction+5)%5}while(deleting&&titleRow!==4&&!careers[titleRow])
 }
 if(id==='pause')titleControl()
 if(id==='use'){
 if(titleRow<3)chooseCareer(titleRow)
 else if(titleRow===3)titleControl()
 else toggleDelete()
 }
 }else{
 if(id==='left'||id==='up')cycleAngler(-1)
 if(id==='right'||id==='down')cycleAngler(1)
 if(id==='use')selectPlayer(pickIndex)
 if(id==='back'||id==='pause')mode='title'
 }
}
function brass(x,y){
 disc(x,y,4,4,ink);disc(x,y,3,3,'#b7712d');disc(x-1,y-1,2,2,gold);line(x-1,y+1,x+1,y-1,rust)
}
function sunset(){
 for(let j=0;j<12;j++)rect(0,j*17,640,18,['#263044','#3c425d','#675576','#965668','#b96658','#de7852','#ec9157','#f4a255','#ffb25f','#ffc65a','#ffda79','#ffe288'][j])
 disc(462,157,53,53,'#ffe692');disc(462,157,49,49,'#fff7b7')
 for(let j=0;j<32;j++)rect((j*147+time*2)%740-80,45+j*31%125,23+j%5*14,1+j%3,'#fff4b344')
 for(let j=0;j<3;j++)for(let i=0;i<640;i++){
 let h=172+15*j+13*sin(i/54+j*4)+5*cos(i/19)-abs(i-375)*.09
 let col=['#99605b','#564853','#253d42'][j]
 rect(i,h,1,220-h,col)
 if(i%5===0){
 let w=3+abs(6*sin(i*i))*((i<135||i>540)?2.2:.6)
 for(let k=0;k<w*3;k+=2)rect(i-k/4,h-3*w+k,k*.5+1,3,col)
 }
 }
 for(let j=0;j<9;j++)rect(0,208+j*18,640,18,['#e98b56','#c46d51','#984f47','#713f48','#513749','#363447','#25313b','#1c2934','#15232f'][j])
 for(let j=0;j<480;j++){
 let v=j*71%150,u=(j*193+sin(time*1.2+j)*5)%650
 rect(u,209+v,2+j%17,1+j%2,abs(u-457)<(18+v*.64)*(1+sin(j)*.6)?gold:j%2?'#fca65b66':'#17293977')
 }
 for(let side of [0,1])for(let j=0;j<20;j++){
 let a=side?636-j*5:j*5
 let v=219+sin(j)*5
 for(let k=0;k<3;k++){
 let h=25+(20-j)*3+sin(j*17)*15
 for(let t=0;t<h;t+=2)rect(a-t*.22,v-h*(1+k*.38)+t,t*.44+1,2,'#132e32')
 }
 rect(a-4,v,10,8,'#132e32')
 }
}
function cycleAngler(delta){
 pickIndex=(pickIndex+delta+players.length)%players.length
 sound(320+pickIndex*45,.08,195,'triangle',.05)
}
function chooseScreen(){
 const p=players[pickIndex]
 wood(0,0,640,360);panel(6,6,628,348)
 mid('Choose your angler',320,20,white,2)
 for(let side of [-1,1]){
 let a=320+side*128
 starMark(c,a,26,8,gold)
 for(let j=0;j<3;j++)line(a+side*14,23+j*3,a+side*(58-8*j),23+j*3,j===1?white:'#df5351')
 }
 wood(22,48,282,286)
 c.drawImage(anglerScenery,28,54)
 c.drawImage(anglerSprites[pickIndex],28,54,270,276)
 for(let a of [29,296])for(let b of [55,326])brass(a,b)
 panel(315,48,303,247)
 text(p.role,332,64,p.color)
 text('0'+(pickIndex+1)+' / 05',557,64,tan)
 text(p.name,331,83,ink,3);text(p.name,331,81,white,3)
 rect(331,112,269,1,'#779581')
 p.story.forEach((row,j)=>text(row,332,125+j*14,white))
 bevel(329,188,275,91,ui.row,ui.edge,ui.shade)
 starMark(c,345,205,8,p.color);text(p.skill,358,199,p.color,2)
 p.perks.forEach((note,j)=>{
 let y=230+22*j
 rect(341,y+2,7,3,mint);rect(343,y,3,7,mint);text(note,356,y,white)
 })
 button('Back',315,304,85,30,()=>mode='title')
 button('Select angler',408,304,210,30,()=>selectPlayer(pickIndex),true)
 for(let d of [-1,1]){
 let a=163+d*130
 keyFace(a-16,169,32,45)
 for(let j=-10;j<=10;j++)rect(a+d*(4-abs(j)),191+j,4,1,ui.white)
 buttons.push([a-16,169,32,45,()=>cycleAngler(d)])
 }
}
let resignPrompt=false,boardChoice=0
function showBoard(){
 board=true;resignPrompt=false;boardChoice=0;clearInput()
}
function closeBoard(){
 board=resignPrompt=false;boardChoice=0;clearInput();buttons=[]
}
function askResign(){
 if(!board||!activeEvent())return
 resignPrompt=true;boardChoice=0;buttons=[]
}
function resign(){
 if(!resignPrompt||!board||!activeEvent())return
 if(started)gear.day++
 gear.entry=null;gear.days=[];morning()
}
function boardAction(id){
 if(id==='pause'||id==='back'){
 if(resignPrompt){resignPrompt=false;boardChoice=0}
 else closeBoard()
 }else if(['left','right','up','down'].includes(id)&&activeEvent())boardChoice=1-boardChoice
 else if(id==='use'){
 if(resignPrompt)return boardChoice?resign():boardAction('back')
 return boardChoice?askResign():closeBoard()
 }
}
function scoreboard(final){
 buttons=[]
 let {purse,bigPrize}=final?results:awards(activeEvent())
 let rows=final?results.rows:standings(),age=final?time-results.at:10
 wood(0,0,640,360)
 panel(7,6,626,348)
 mid(final?(results.complete?'Final weigh-in':'Daily weigh-in'):'Live leaderboard',320,14,ui.white,2)
 text('Day '+(final?results.day:tourDay())+' of 4',23,18,tan);text(clockText(),557,18,tan)
 let labels=['Rank','Angler','Caught','Past lb','Today lb','Total lb','Big lb','Prize']
 let cols=[24,69,197,262,335,410,489,561]
 rect(18,37,604,16,ui.blue)
 labels.forEach((s,i)=>text(s,cols[i],42,white))
 rows.forEach((r,i)=>{
 let y=54+15*i
 if(age<(14-i)*.085)return
 rect(18,y,604,14,r.player?ui.red:i%2?ui.row:ui.navy)
 let award=final&&results.complete&&i<purse.length&&r.weight>0
 let vals=[r.dq?'DQ':i+1,r.name,r.count,r.past.toFixed(2),r.today.toFixed(2),r.weight.toFixed(2),r.big.toFixed(2),award?'$'+purse[i]:'-']
 vals.forEach((s,j)=>text(s,cols[j],y+4,r.player?ui.white:i===0||j===7&&i<purse.length?gold:j===5?mint:white))
 })
 if(final){
 if(age<1.3){mid('Bringing the bags to the scales...',320,302,tan);return}
 let {place,late,bonus,prize,big}=results
 if(!results.complete){
 let me=rows.find(r=>r.player)
 mid('Today '+me.today.toFixed(2)+' lb / Total '+me.weight.toFixed(2)+' lb',245,289,gold,2)
 mid(late?late+' min late / '+late+'% deducted from today':dateLabel(gear.day)+' / Day '+(results.day+1)+' of 4 / 5:00 AM',245,313,white)
 mid('Prizes paid at the final weigh-in on Day 4',245,331,mint)
 button('To cabin',480,295,133,35,()=>next(true),true)
 return
 }
 if(results.dq){
 mid('Disqualified',224,286,red,2)
 mid('Non-target species / No prizes / $'+speciesFine+' fine',224,308,white)
 mid(gear.unpaidFine?'Game Over / $'+gear.unpaidFine+' short of the fine':'Paid $'+results.fine+' / Cash remaining $'+gear.cash,224,325,gear.unpaidFine?red:gold)
 }else{
 mid('Place '+place+' / $'+prize+' + $'+bonus+' bonus',246,286,gold,2)
 mid(late?late+'% deducted today / '+(results.unlocked?results.unlocked+' unlocked':'Late return'):results.unlocked?'Lake '+(lakeId+2)+' unlocked / '+results.unlocked:'Champion / '+rows[0].name+' / '+rows[0].weight.toFixed(2)+' lb',243,309,white)
 mid(big?'Big fish / '+big.name+' / '+big.big.toFixed(2)+' lb / $'+bigPrize:'No big fish',224,325,mint)
 }
 button(broke()?'Continue':'To cabin',480,295,133,35,()=>next(true),true)
 // Brass cup with side handles and walnut plinth.
 for(let sign of [-1,1]){
 disc(443+sign*12,302,8,8,gold);disc(443+sign*12,302,5,5,ui.navy)
 }
 for(let j=0;j<24;j++){
 let w=round(13*Math.sqrt(1-(j/24)**2))
 rect(443-w,292+j,2*w,1,'#c77a28');rect(443-w,292+j,w*1.5,1,gold);rect(443-w+3,292+j,2,1,white)
 }
 rect(440,315,6,8,gold);bevel(430,322,26,9,rust,gold,ink)
 for(let j=0;j<50&&age<6;j++)rect(j%2?10+j%5:625-j%5,(j*67+age*66)%340+8,3,3,[red,gold,mint][j%3])
 }else{
 let me=rows.find(r=>r.player)
 mid('Your total / '+me.weight.toFixed(2)+' lb',171,295,gold,2)
 let warning=well.some(offTarget)
 mid(warning?'Non-target in well / DQ and $'+speciesFine+' fine':clock<=0?'Late / '+lateMinutes()+'% deducted today':'Daily best five / Payout after Day 4',171,321,warning?red:tan)
 button('Back',326,298,93,32,closeBoard,boardChoice===0)
 if(activeEvent())button('Resign Tournament',426,298,184,32,askResign,boardChoice===1)
 if(resignPrompt){
 rect(0,0,640,360,'#09121dcc');buttons=[]
 wood(110,105,420,149);panel(116,111,408,137)
 mid('Resign Tournament?',320,127,red,2)
 mid('All four days and your entry fee will be forfeited.',320,158,white)
 mid('Your gear and remaining cash stay with you.',320,176,tan)
 button('Cancel',135,198,175,33,()=>boardAction('back'),!boardChoice)
 button('Confirm Resignation',320,198,185,33,resign,!!boardChoice)
 }
 }
}

let guideOpen=false,guideRow=0
function openGuide(){
 guideOpen=true;clearInput()
 guideRow=tackle===bare?0:favouriteSpecies(tackle)
}
function closeGuide(){guideOpen=false;clearInput()}
function guideInput(id){
 if(['use','pause','back'].includes(id))return closeGuide()
 if(['up','left','down','right'].includes(id)){
 guideRow=(guideRow+(['up','left'].includes(id)?5:1))%6
 }
}
function fishGuide(){
 buttons=[]
 wood(0,0,640,360)
 panel(7,7,626,346)
 mid('Tour Fish Guide',320,17,ui.white,2)
 mid('Chance to take interest per cast / Depth and retrieve still matter',320,40,white)
 text('Species',34,78,tan)
 for(let k=0;k<6;k++){
 let u=216+k*73
 lure(k,u,65,1,0)
 mid(['Popper','Crankbait','Jig','Spinnerbait','Minnow','Worm'][k],u,79,k===tackle?gold:tan)
 }
 for(let i=0;i<6;i++){
 let v=93+i*22,active=i===guideRow
 rect(18,v,604,21,active?ui.blue:i%2?ui.row:ui.navy)
 if(active)rect(18,v,3,21,ui.light)
 fish(i,42,v+10,.95,1,0)
 text(species[i],66,v+7,active?gold:white)
 for(let k=0;k<6;k++){
 let u=216+k*73,p=affinity[i][k]
 if(p===100)bevel(u-28,v+2,56,17,gold,white,rust)
 else if(k===tackle)rect(u-24,v+18,48,1,'#d8af5f')
 mid(p+'%',u,v+7,p===100?ink:p===0?red:p>=60?mint:p<30?tan:white)
 }
 buttons.push([18,v,604,21,()=>{guideRow=i}])
 }
 let i=guideRow,k=affinity[i].indexOf(100),notes=fishNotes[i]
 bevel(18,231,604,89,ui.row,ui.edge,ui.shade)
 bevel(24,237,147,77,ui.blue,ui.shade,ui.edge)
 swimmingFish(i,98,275,i===3?49:61,1,{beat:2.1,sway:.4})
 text(species[i],182,244,gold)
 text(notes[1],182,261,white)
 text(notes[2],182,277,mint)
 text(notes[3],182,293,white)
 bevel(417,237,198,77,ui.navy,ui.edge,ui.shade)
 mid('Favourite lure',516,246,tan)
 lure(k,516,274,1.7,0)
 mid(shelves[0][k][0],516,298,gold)
 text('Select a fish or use Up / Down to read its field notes',26,333,tan)
 button('Back',510,324,110,23,closeGuide,true)
}
