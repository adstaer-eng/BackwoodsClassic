// Underwater fish use cached poses. The map and inventory
// keep their pixel sprites. All coordinates below are local to the fish spine.
function oval(g,x,y,w,h,color,r=0){
 g.beginPath();g.ellipse(x,y,w,h,r,0,tau);g.fillStyle=color;g.fill()
}
function wash(g,a,b,u,v,colors){
 let grad=g.createLinearGradient(a,b,u,v)
 colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color))
 return grad
}
function curve(g,coords,color,width=0){
 g.beginPath();g.moveTo(coords[0],coords[1])
 for(let i=2;i<coords.length;i+=6)g.bezierCurveTo(...coords.slice(i,i+6))
 if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 else{g.closePath();g.fillStyle=color;g.fill()}
}
const speciesTones=[
 ['#162e21','#445326','#929040','#d4b663','#fff3ca'],
 ['#30281b','#67532f','#a97438','#d9a25d','#ffe7bd'],
 ['#1e3d35','#44613f','#9a9a48','#d0bd77','#fff2ca'],
 ['#123c36','#3e5d38','#829249','#b4b974','#e8eed0'],
 ['#223633','#4d5937','#a5914c','#e1bc75','#fff8da'],
 ['#1d3331','#495d54','#8f9b79','#c5c49d','#efefdc']
]
// Each species has a small sheet of hand-shaped polygon poses. Build it once,
// then swim with a single blit. Only bites and fights need a live lower jaw.
const swimFrames=16,poseW=240,poseH=128
function makeSwimmer(i){
 const g=surface(poseW*4,poseH*4)
 const [shadow,back,olive,goldSide,belly]=speciesTones[i]
 for(let frame=0;frame<swimFrames;frame++){
 let beat=frame*tau/swimFrames
 g.save();g.translate((frame%4)*poseW+120,floor(frame/4)*poseH+64)
 function facet(color,...points){
 g.beginPath()
 for(let j=0;j<points.length;j+=2){
 let u=points[j],v=points[j+1],t=clamp((38-u)/145,0,1)
 v+=15*t*t*sin(beat-t*3.8)
 if(j)g.lineTo(u,v);else g.moveTo(u,v)
 }
 g.closePath();g.fillStyle=color;g.fill()
 }
 let tail=-111+6*abs(cos(beat)),fan=sin(beat)*4
 // Forked tail, spiny dorsal ridge and paired ventral fins.
 facet(shadow+'df',-63,-6,tail+5,-29,tail,-28,tail+5,0,tail,30,tail+9,28,-63,7)
 facet(olive+'aa',-68,-4,tail+3,-25,tail+8,-3)
 facet(olive+'99',-68,3,tail+8,2,tail+4,26)
 for(let j=-4;j<=4;j++)facet('#f3d47c7f',-67,j,tail+6,j*6,tail+6,j*6+1.4)
 facet(back+'de',-60,-9,-51,-31,-41,-40,-28,-40,-9,-26,-13,-15)
 facet(shadow+'dd',-13,-20,-16,-38,-9,-33,-8,-44,0,-36,2,-49,9,-40,13,-49,19,-37,24,-45,29,-33,34,-38,41,-22)
 for(let j=0;j<12;j++){
 let u=-48+j*7.3
 facet('#f4dc8895',u,-14,u-5,-27-9*abs(sin(j*.78)),u+2,-16)
 }
 facet(back+'df',-52,10,-56,33,-44,36,-22,21,0,13)
 facet(olive+'bb',-49,14,-53,31,-39,28,-28,18)
 facet(back+'dc',15,23,5,42,22,39,37,24)
 facet('#efc57499',20,25,11,39,29,28)
 // Dorsal plane, bronze shoulders, flank, pale countershading.
 let contour=[-75,-7,-52,-12,-25,-24,7,-31,39,-30,65,-23,85,-13,100,-7,101,-3,91,9,76,20,54,27,27,31,0,29,-29,20,-52,12,-75,7]
 facet(shadow,...contour)
 g.save();g.clip()
 facet(back,-75,-5,-39,-16,6,-29,42,-27,80,-16,105,5,19,27,-75,6)
 facet(olive,-75,-3,-24,-16,19,-19,47,-16,84,-11,110,6,40,36,-72,7)
 facet(goldSide,-75,3,-37,0,12,-5,53,-2,99,-6,100,33,2,35,-58,13)
 facet(belly,-67,6,-10,14,34,14,64,11,106,0,77,31,12,35,-36,21)
 facet('#ffedac66',-48,-10,-9,-22,30,-23,-3,-17)
 facet('#fbe59652',-19,-12,16,-18,36,-7,-5,-4)
 facet('#372d2744',-43,9,6,12,28,29,-34,20)
 // Species-specific bars, pike spots, crappie speckles and bass lateral bands.
 for(let k=0;k<19;k++){
 let u=-71+k*6,v=sin(k*2.2)*1.6
 if(i===3||i===5){
 for(let q=-2;q<=2;q++)if(sin(q*71+k)>.02){
 let h=v+q*7
 facet(i===3?'#f3de85be':'#0d2926ba',u,h,u+4,h-2,u+6,h,u+2,h+2)
 }
 }else if(i===1||i===4){
 if(k%2===0)facet('#43231f72',u,-21,u+7,-19,u+2,7+6*v,u-1,1)
 }else{
 if(k%5!==2)facet('#182f1feb',u-2,v,u+1,v-4,u+7,v-3,u+9,v+2,u+3,v+4)
 if(k%2)facet('#19301c72',u,-18,u+6,-15,u+4,-6,u-1,-9)
 if(i===2||k%3===0)facet('#354324ab',u,7+v,u+4,6+v,u+5,10+v,u+1,10+v)
 }
 if(k%3)facet('#fff3b894',u,12+v,u+5,10+v,u+2,13+v)
 }
 g.restore()
 // Cheek plates, gill slit, pectoral fin and a bright iris.
 facet('#672d20',49,-21,34,-5,32,12,46,23,56,18)
 facet(shadow,53,-21,38,-5,36,12,52,24,73,18,90,3,76,-14)
 facet(olive,54,-20,41,-4,40,9,52,22,85,8,99,-5,79,-13)
 facet(goldSide,40,3,58,-4,77,6,51,21)
 facet(belly,43,11,66,9,82,4,72,18,53,23)
 facet('#fff1a6ae',56,-17,47,-4,44,8,42,-3)
 facet(shadow+'d9',41,8,21,6,-4,17+fan,2,26+fan,24,22,39,15)
 facet(olive+'ba',37,10,16,10,1,20+fan,13,22+fan)
 for(let j=0;j<4;j++)facet('#ffe29c85',36,11,2+j*2,15+fan+j*3,9+j*2,15+fan+j*3)
 facet('#32241c',60,6,101,-6,99,1,82,7)
 facet(belly,61,7,102,1,101,6,76,17)
 facet('#f7d883',64,4,99,-7,102,-5,83,1)
 oval(g,69,-10,8.6,8.1,'#1c2a20')
 oval(g,69,-10,7,6.6,'#edb444')
 oval(g,70,-10,5,5.4,'#101d1b')
 oval(g,72,-13,2,1.8,'#fffce3')
 oval(g,89,-9,1.6,1,'#1a2417')
 g.restore()
 }
 return g.canvas
}
const swimmers=speciesTones.map((_,i)=>makeSwimmer(i))
function swimmingFish(i,a,b,size,dir,pose,haze=0,gape=0){
 let beat=pose.beat??time*4
 let frame=round(beat*swimFrames/tau)&15
 let sx=size*(i===3?1.28:1)*(.48+.52*abs(pose.heading??dir))
 c.save();c.translate(a,b);c.rotate(((pose.pitch||0)+.02*sin(beat)*(pose.sway??1))*dir)
 c.scale(dir*sx/100,size*[1,.98,.96,.69,.94,1.24][i]/100)
 c.imageSmoothingEnabled=true
 c.globalAlpha*=1-.86*haze
 c.drawImage(swimmers[i],frame%4*poseW,floor(frame/4)*poseH,poseW,poseH,-120,-64,poseW,poseH)
 if(gape>.02){
 let jaw=5+gape*21
 curve(c,[100,-5,87,-3,74,5,59,5,72,13,94,jaw+4,103,jaw,106,jaw-5,101,0,100,-5],'#351b1b')
 curve(c,[102,jaw,87,jaw-1,71,9,58,5,69,19,91,jaw+12,103,jaw+3],speciesTones[i][4])
 curve(c,[101,jaw,84,jaw-1,69,7,59,5],'#ffdda2',2)
 curve(c,[39,-5,34-gape*12,2,37-gape*8,16,47,19],'#753528',2+gape*3)
 }
 c.restore()
 return sx
}

// Cross sections recede away from the viewer. The bill and cup sit in front.
function frontLure(a,b){
 const g=c,drive=clamp(speed/1.45,0,1),kick=clamp(twitch/.44,0,1),pulse=sin(kick*pi)
 let beat=elapsed*16,shake=sin(beat)*drive,wobble=shake*2+sin(time*3)*.45
 let pitch=clamp(vy*.38+(tackle===1?.52*drive:0),-1,1)-kick*.88
 let i=tackle
 g.save();g.translate(a,b);g.rotate(wobble*.08);g.lineCap='round'
 if(i===bare){
 curve(g,[0,-4,0,9,-8,8,-6,1],'#dae6d9',1.5);oval(g,0,-5,1.6,1.6,'#d5c999');g.restore();return
 }
 let [dark,light,shine]=lureFinishes[gear.paint?5+gear.paint:i]
 let tailY=(i===4?-8:-3)-9*pitch,tailX=-wobble*2
 let width=[7,6,4.7,4,4.2,3.5][i]
 let flutter=sin(beat+1)*(1+3*drive+4*kick)
 if(i===1||i===4){
 let u=tailX+flutter*.62
 curve(g,[u-3,tailY-3,u-1,tailY+2,u+1,tailY+2,u+3,tailY-3],'#d6e3c8',.8)
 oval(g,u,tailY,1.5,1.5,'#b8b7aa')
 }
 if(i===3){
 curve(g,[0,1,6,-7,11,-16,5,-16,0,-16,-5,-14,-9,-12],'#ecf0d4',1)
 oval(g,-9,-11,1.1+3*abs(cos(beat)),6,wash(g,-12,-14,-7,-9,['#ad672d','#fffeda','#dc9b21']),.63)
 }
 if(i===2||i===3||i===0){
 for(let k=-6;k<=6;k++){
 let end=k*(1.1+1.1*pulse)+flutter
 curve(g,[0,0,tailX+k,tailY+2,end,tailY+6+sin(k)*3,end+sin(beat+k),tailY+12+cos(k)*4],k%3?dark:shine,1)
 }
 }
 if(i===5){
 for(let k=30;k>=1;k--){
 let p=k/30,u=sin(beat*.42-p*6)*p*(6+4*drive)+tailX*p
 oval(g,u,(tailY+14)*p,3.9-p*3,2.2,k%3?dark:light)
 }
 }else{
 for(let k=9;k>=0;k--){
 let t=k/9,w=width*(1-.64*t)
 oval(g,tailX*t+flutter*t*t*.36,tailY*t,w,w*1.14,k%2?dark:light)
 }
 }
 if(i!==2&&i!==5){
 curve(g,[0,2,0,12,-4,11,-4,7],'#e7f4e6',.9)
 curve(g,[0,2,0,12,4,11,4,7],'#e7f4e6',.9)
 }
 oval(g,0,0,width+.65,width+1.4,'#182c29')
 oval(g,0,0,width,width+.9,wash(g,-2,-width,1,width,[shine,light,dark]))
 if(i===0){
 oval(g,0,0,5.5,5.9,shine);oval(g,0,.1,4.7,5.1,wash(g,0,-4,0,5,['#451b21',dark,'#fc6746']))
 }else if(i===1){
 curve(g,[-3,2,-12,13+pitch*2,11,13+pitch*2,3,2],'#cefff4ad')
 curve(g,[-3,2,-12,13+pitch*2,11,13+pitch*2,3,2],'#fff9d9',.7)
 }
 if(i!==5)for(let side of [-1,1]){
 let u=side*(width-.6),v=-1+pitch*2
 oval(g,u,v,1.85,2,'#ffc748');oval(g,u,v,1.35,1.55,'#111e1f');oval(g,u+.35,v-.7,.55,.6,'#ffffff')
 }
 oval(g,0,pitch*2,1.25,1.25,'#f2e7b8');oval(g,0,pitch*2,.68,.68,'#334139')
 g.restore()
 let age=elapsed-lastPop
 if(age>=0&&age<.94){
 g.save();g.globalAlpha=1-age/.94
 for(let k=0;k<12;k++){
 let u=(k%2?1:-1)*(5+age*(13+7*(k%5)))
 let v=i===0?min(0,age*(100*age-33-6*k)):-age*(20+k*3)
 oval(g,a+u,b+v,.65+k%3*.35,.8+k%2,'#effff3')
 }
 if(i===0)for(let k=0;k<3;k++){
 let radius=8+age*62-k*9
 if(radius<5)continue
 g.beginPath();g.ellipse(a,b,radius,radius*.125,0,0,tau)
 g.strokeStyle='#f8ffcc';g.lineWidth=1;g.stroke()
 }
 g.restore()
 }
}
