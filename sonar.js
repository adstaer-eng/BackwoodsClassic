// The right edge is the newest ping. Old columns stay tied to the sampled position.
const historyWidth=132, pingRate=24
let returns=[],pingTime=0,sideLeft=false
function resetSounder(){
 returns=[];pingTime=1/pingRate;sideLeft=false
}
function soundAt(u,v){
 let bed=bottomAt(u,v),beam=(finder()===2?3.6:2)*(1.65+bed*.23)
 let objects=[null,null,null],fishEchoes=[]
 for(let f of features){
 if(abs(f.u-u)>beam||abs(f.v-v)>beam||hypot(f.u-u,f.v-v)>beam)continue
 let height=f.s*(f.log?.58:[.42,1.67,.82][f.kind])
 objects[f.kind]=max(objects[f.kind]||0,min(bed-.12,height))
 }
 for(let mark of localFish(u,v,beam)){
 if(mark.landed||abs(mark.u-u)>beam||abs(mark.v-v)>beam)continue
 let distance=hypot(mark.u-u,mark.v-v)
 if(distance>beam||mark.home>=bed)continue
 fishEchoes.push({id:mark,depth:mark.home,lb:mark.lb,offset:distance/beam})
 }
 return {bed,objects,fishEchoes}
}
function tickSonar(dt){
 if(!finder())return
 pingTime+=dt
 while(pingTime>=1/pingRate){
 pingTime-=1/pingRate
 returns.push(soundAt(bx,by))
 if(returns.length>historyWidth)returns.shift()
 }
}
function drawSonar(){
 let pro=finder()===2
 let a=466,b=43,left=a+8,top=b+23,base=top+72
 bevel(a,b,166,116,'#253942','#99aba4','#15272d')
 bevel(a+4,b+4,158,108,'#071d33','#13252b','#415558')
 let newest=returns.at(-1)||soundAt(bx,by)
 text(pro?'Pro Dual Beam':'Basic Sonar',left,b+10,pro?mint:gold)
 text(newest.bed.toFixed(1)+'m',a+119,b+10,white)
 for(let m=0;m<=12;m+=3){
 let v=top+m*6
 for(let k=0;k<132;k+=4)rect(left+k,v,2,1,'#1a4053')
 text(m,left+136,v-3,'#a2c7cc')
 }
 // Structure echoes sit above the local bottom. Clay red timber, yellow rock.
 let start=left+historyWidth-returns.length
 for(let j=0;j<returns.length;j++){
 let sample=returns[j],u=start+j,v=top+round(sample.bed*6)
 rect(u,v,1,base-v+1,'#622e38')
 rect(u,v,1,min(5,base-v+1),'#cd542e')
 rect(u,v,1,2,gold)
 if(j%3===0&&v+8<base)rect(u,v+7+j%4,1,2,'#9b4140')
 sample.objects.forEach((height,k)=>{
 if(!height)return
 let h=max(1,round(height*6))
 rect(u,v-h,1,h,pro?['#4ba373','#eb6734','#f4b343'][k]:'#d87537')
 rect(u,v-h,1,1,pro?[mint,red,white][k]:gold)
 })
 }
 // A short return is a blip. The closest ping in a pass anchors the arch at fish depth.
 let peaks=new Map(),marks=[]
 for(let j=0;j<returns.length;j++){
 for(let f of returns[j].fishEchoes){
 let peak=peaks.get(f.id)
 if(!peak||j-peak.last>8){
 peak={j,last:j,f};marks.push(peak);peaks.set(f.id,peak)
 }
 if(f.offset<peak.f.offset){peak.f=f;peak.j=j}
 peak.last=j
 }
 }
 // Place each silhouette at its closest return, with no letter labels.
 let drawn=[]
 for(let {j,f} of marks.sort((a,b)=>b.f.lb-a.f.lb)){
 let size=pro?(f.lb>=5?2:f.lb>=2?1:0):(f.lb>=5?1:0)
 let rows=echoArt[size],w=rows[0].length,h=rows.length
 let u=clamp(start+j-floor(w/2),left,left+historyWidth-w)
 let v=clamp(top+round(f.depth*6)-floor(h/2),top,base-h+1)
 if(drawn.some(p=>u<p.x+p.w&&p.x<u+w&&v<p.y+p.h&&p.y<v+h))continue
 drawn.push({x:u,y:v,w,h})
 if(pro){
 for(let q=-4;q<=4;q++)fleck(u+floor(w/2)+q,v-2+round(q*q/6),1,.5,'#77d7c4')
 }
 let tint=size===2?gold:pro?'#a9fff0':mint
 for(let j=0;j<h;j++)for(let k=0;k<w;k++)if(rows[j][k]==='#')rect(u+k-1,v+j-1,3,3,'#06172a')
 sprite(rows,u,v,{'#':tint})
 }
 rect(left+131,top,1,73,'#b3f6ff88')
 let label=newest.objects[1]?'Wood':newest.objects[2]?'Rock':newest.objects[0]?'Pads':'Bed'
 if(!pro&&label!=='Bed')label='Cover'
 text(label,left,b+101,tan)
 let f=newest.fishEchoes[0]
 text(f?'Fish '+f.depth.toFixed(1)+'m':'Range 12m',left+68,b+101,f?mint:white)
}

const echoArt=[
 ['...##..','#.####.','#######','#.####.','...##..'],
 ['.....##....','#..######..','##########.','.#######.##','##########.','#..######..','.....##....'],
 ['.......###......','......####......','##..#########...','###.##########..','.############.#.','..##############','.##############.','###.##########..','##...#######....','........##......']
]
