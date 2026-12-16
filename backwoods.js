// Original tournament insignia, drawn once at native pixel resolution.
function bannerArt(){
 let g=surface(640,360)
 let bg=g.createLinearGradient(0,0,0,320)
 ;['#03091c','#0b1b40','#244377','#e36757','#361d38','#071328'].forEach((c,i)=>bg.addColorStop([0,.4,.61,.68,.81,1][i],c))
 g.fillStyle=bg;g.fillRect(0,0,640,360)
 for(let j=0;j<240;j++){
 g.fillStyle=j%3?'#ffdcb079':'#88d3ff85'
 g.fillRect((j*179)%640,(j*j*73+j*47)%222,1+j%2,1)
 }
 for(let j=0;j<3;j++)for(let u=0;u<640;u++){
 let h=round(209+j*12+8*sin(u/47+j*2)+5*cos(u/23)-abs(u-320)*.048)
 g.fillStyle=['#91405b','#442741','#101934'][j];g.fillRect(u,h,1,245-h)
 if(j===2&&u%4===0){
 let size=4+round(abs(sin(u*51))*14)
 for(let k=0;k<size;k++)g.fillRect(u-floor(k*.28),h-size+k,1+2*floor(k*.28),1)
 }
 }
 g.fillStyle='#060f23';g.fillRect(0,245,640,115)
 for(let j=0;j<720;j++){
 let v=j*37%63
 g.fillStyle=j%4?'#4678a866':'#ff9a7766'
 g.fillRect(j*181%640,245+v,2+j%18,1)
 }
 for(let side of [1,-1]){
 g.save();g.translate(side>0?0:640,0);g.scale(side,1)
 for(let j=0;j<8;j++){
 g.fillStyle=j%2?'#1e91fd21':'#ed3a5524'
 g.beginPath();g.moveTo(232,273);g.lineTo(-20,4+j*25);g.lineTo(-20,29+j*25);g.fill()
 }
 for(let j=0;j<4;j++)starMark(g,18+j*28,42+j*8,5+j,'#a4c5e7')
 g.restore()
 }
 g.drawImage(titleShield,0,0)
 return g.canvas
}
function makeShield(){
 let g=surface(640,160)
 const path=(d,fill,stroke,w)=>{
 let shape=new Path2D(d)
 if(w){g.lineJoin='round';g.lineWidth=w;g.strokeStyle=stroke;g.stroke(shape)}
 g.fillStyle=fill;g.fill(shape)
 }
 let shield='M108 32 Q320 -15 532 32 L520 53 L518 91 Q518 105 501 109 L320 150 L139 109 Q122 105 122 91 L120 53 Z'
 g.save();g.translate(0,4);path(shield,'#071129','#030917',9);g.restore()
 path(shield,'#061934','#92acc9',7);path(shield,'#0b315c','#fff4d7',4)
 path('M126 76 H514 V93 Q514 101 499 105 L320 145 L141 105 Q126 101 126 93Z','#a9162c')
 path('M126 76 H514 V92 L320 121 L126 92Z','#d93035')
 g.fillStyle='#f9e8cb';g.fillRect(122,73,396,3)
 // Condensed squared-off lettering with a slight arch.
 let letters={
 B:'M1 10V0H5L6 1V4L5 5H1M5 5L6 6V9L5 10H1',
 A:'M1 11V1L2 0H5L6 1V11M1 6H6',
 C:'M6 3V1L5 0H2L1 1V9L2 10H5L6 9V7',
 K:'M1 -1V11M6 0L1 6M3 4L6 10',
 W:'M0 0L1 10H2L3.5 5L5 10H6L7 0',
 O:'M2 0H5L6 1V9L5 10H2L1 9V1Z',
 D:'M1 0H4L6 2V8L4 10H1Z',
 S:'M6 3V1L5 0H2L1 1V4L6 6V9L5 10H2L1 9V7',
 L:'M1 -1V10H7',I:'M1 0H6M3.5 0V10M1 10H6'
 }
 function word(str,y,w,h,arch){
 ;[...str].forEach((ch,i)=>{
 let q=i-(str.length-1)/2
 g.save();g.translate(320+q*w,y+arch*q*q)
 g.scale(w/9,(h-arch*q*q)/10);g.translate(-3.5,0)
 let p=new Path2D(letters[ch]);g.lineJoin='miter'
 for(let [offset,col,width] of [[.65,'#07132d',2.65],[.3,'#a9c7db',2.02],[0,'#fffbe9',1.92]]){
 g.save();g.translate(0,offset);g.lineWidth=width;g.strokeStyle=col;g.stroke(p);g.restore()
 }
 g.restore()
 })
 }
 word('BACKWOODS',19,41,44,.84);word('CLASSIC',84,25,21,0)
 for(let side of [-1,1])for(let j=0;j<3;j++)starMark(g,320+side*(105+24*j),95-j*1.7,9-j,'#fff1cd')
 starMark(g,320,126,15,'#0a2040');starMark(g,320,125,12,'#ffcf63')
 for(let i=0;i<2500;i++){
 let a=i*193%370+135,b=(i*i*71+i*31)%82+26
 g.fillStyle=i%3?'#000f2c17':'#ffebd316';g.fillRect(a,b,1+i%3,1)
 }
 return g.canvas
}
const titleShield=makeShield(),badgeScene=bannerArt()

function titleScreen(){
 c.drawImage(badgeScene,0,0)
 c.drawImage(anglerSprites[0],119,105,180,184)
 c.save();c.translate(521,105);c.scale(-1,1);c.drawImage(anglerSprites[1],0,0);c.restore()
 for(let side of [-1,1]){
 for(let j=0;j<28;j++){
 let t=(time*.35+j*.173)%1
 rect(320+side*(222+77*t),215-j*31%110-t*23,2,2,j%2?'#91dfff':'#ffd796')
 }
 }
 wood(30,259,580,60)
 careers.forEach((data,i)=>{
 let a=37+i*190,hot=titleRow===i,dim=deleting&&!data
 keyFace(a,265,186,48,hot)
 if(hot&&deleting)rect(a+2,267,182,44,ui.dark)
 if(data){
 let face=data.trip?.angler??data.registeredAngler??0
 bevel(a+6,270,42,38,ui.navy,ui.edge,ui.white)
 c.drawImage(anglerSprites[face],50,2,80,76,a+9,271,36,34)
 text(players[face].name,a+55,272,ui.white)
 text(dateLabel(data.day),a+55,285,ui.silver)
 text('$'+data.cash,a+55,298,ui.white)
 }else{
 let col=dim?ui.edge:ui.white
 rect(a+49,284,3,11,col);rect(a+45,288,11,3,col)
 mid('New Career',a+105,286,col)
 }
 if(!dim)buttons.push([a,265,186,48,()=>chooseCareer(i)])
 })
 if(deleting){
 mid(careers.some(Boolean)?'Choose a career to delete':'No saved careers',250,334,tan)
 button('Cancel',389,324,116,28,toggleDelete,titleRow===4)
 }else{
 button('Controls',190,324,126,28,titleControl,titleRow===3)
 button('Delete Save',324,324,126,28,toggleDelete,titleRow===4)
 if(deleteError)mid('Delete failed',531,335,red)
 }
 if(deleteSlot>=0){
 let data=careers[deleteSlot]
 rect(0,0,640,360,'#0d171cba');buttons=[]
 wood(128,110,384,140);panel(135,117,370,126)
 mid('Delete career '+(deleteSlot+1)+'?',320,131,gold,2)
 mid(players[data.trip?.angler??data.registeredAngler??0].name+' / '+dateLabel(data.day)+' / $'+data.cash,320,160,white)
 mid('This cannot be undone.',320,178,red)
 button('Cancel',150,197,159,32,()=>answerDelete(false),!confirmDelete)
 button('Delete Save',331,197,159,32,()=>answerDelete(true),confirmDelete)
 return
 }
 speaker(597,8)
}
