// All geometry is in local metres. Only the small locator uses a raster cache.
import {path} from './ground.js'

export function mapFrame(edge){
 const xs=edge.map(p=>p[0]),zs=edge.map(p=>p[1])
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
 return {x:(l+r)/2,z:(t+b)/2,width:r-l,height:b-t}
}
export function mapScale(frame,w,h){
 const padding=Math.min(h*.42,w<761?250:246)
 return Math.min((w-Math.min(72,w*.16))/frame.width,(h-padding)/frame.height)
}
export function scaleBar(scale,width){
 const max=Math.min(116,width*.22)/scale
 const unit=10**Math.floor(Math.log10(max))
 return unit*(max>=5*unit?5:max>=2*unit?2:1)
}
function shape(rings){
 const p=new Path2D()
 for(const ring of rings)path(p,ring)
 return p
}
function trees(d){
 // Divide the canopy into 100 m tiles to keep close pans inexpensive.
 const tiles=new Map()
 for(const [x,z,h] of d.nature.trees){
  const i=Math.floor(x/100),j=Math.floor(z/100),key=i+','+j
  if(!tiles.has(key))tiles.set(key,{x:i*100+50,z:j*100+50,groups:[new Path2D(),new Path2D(),new Path2D()]})
  const p=tiles.get(key).groups[h<8?0:h<13?1:2],r=Math.min(5,Math.max(1.6,h*.34))
  p.moveTo(x+r,z);p.arc(x,z,r,0,Math.PI*2)
 }
 return [...tiles.values()]
}
function streets(d){
 const lines=new Map(),names=[]
 for(const {path:pts,width,bridge,name} of d.roads){
  const k=width+(bridge?'b':'')
  if(!lines.has(k))lines.set(k,{route:new Path2D(),width,bridge})
  path(lines.get(k).route,pts,false)
  if(!name||width<5)continue
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[u,v]=pts[i],length=Math.hypot(u-x,v-z)
   if(length<12)continue
   const angle=Math.atan2(v-z,u-x)
   names.push({name,width,length,x:(x+u)/2,z:(z+v)/2,angle:Math.abs(angle)>Math.PI/2?angle-Math.PI:angle})
  }
 }
 names.sort((a,b)=>b.width-a.width||b.length-a.length)
 return {lines:[...lines.values()].sort((a,b)=>a.width-b.width),names}
}
const greenery={forest:'#bad7b2',garden:'#bcdaa9',grass:'#c9e2b0',parking:'#d8d8cd'}
const sport={running:'#dc967b',track:'#dc967b',soccer:'#8fc18c',swimming_pool:'#77c6de',tennis:'#78b3ab',basketball:'#d49a79',badminton:'#74b2a4'}
function fieldLines(g,{kind,poly:[p]},s){
 if(p.length!==4||s<.3)return
 const [a,b,c]=p,w=Math.hypot(b[0]-a[0],b[1]-a[1]),h=Math.hypot(c[0]-b[0],c[1]-b[1])
 g.save()
 g.transform((b[0]-a[0])/w,(b[1]-a[1])/w,(p[3][0]-a[0])/h,(p[3][1]-a[1])/h,...a)
 if(w>h){g.translate(w,0);g.rotate(Math.PI/2)}
 const W=Math.min(w,h),H=Math.max(w,h)
 g.lineWidth=Math.max(.24,.64/s);g.strokeStyle='#fffff2c9'
 if(kind==='swimming_pool'){
  for(let i=1;i<8;i++){g.beginPath();g.moveTo(W*i/8,1);g.lineTo(W*i/8,H-1);g.stroke()}
 }else if(kind==='soccer'||kind==='basketball'||kind==='tennis'||kind==='badminton'){
  const soccer=kind==='soccer',cols=soccer?1:Math.max(1,Math.round(W/17)),rows=soccer?1:Math.max(1,Math.round(H/30))
  const x=W/cols,y=H/rows
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   g.save();g.translate(i*x,j*y)
   g.strokeRect(1,1,x-2,y-2)
   g.beginPath();g.moveTo(1,y/2);g.lineTo(x-1,y/2);g.stroke()
   if(soccer||kind==='basketball'){
    g.beginPath();g.arc(x/2,y/2,x*.125,0,Math.PI*2);g.stroke()
    for(const end of [1,y-1-y*.16])g.strokeRect(.22*x,end,x*.56,y*.16)
   }else g.strokeRect(.18*x,.24*y,.64*x,.52*y)
   g.restore()
  }
 }
 g.restore()
}
export function campusMap(d){
 const frame=mapFrame(d.edge),boundary=shape([d.edge]),{lines,names}=streets(d)
 const surfaces=d.surfaces.map(a=>({...a,area:shape(a.poly)}))
 const blocks=d.buildings.map(b=>({b,
   outlines:b.rings.map((p,i)=>shape(i?[p]:[p,...b.courts||[]])),
   sections:b.parts.map(q=>shape([q.poly,...q.courts||[]]))
 }))
 const canopy=trees(d)
 function draw(g,cx,cz,s,w,h,picked){
  const px=1/s,visible=(x,z,r)=>Math.abs(x-cx)<w*px/2+r&&Math.abs(z-cz)<h*px/2+r
  function fill(p,color){g.fillStyle=color;g.fill(p,'evenodd')}
  function stroke(p,color,width){g.lineWidth=width;g.strokeStyle=color;g.stroke(p)}
  g.save();g.fillStyle='#f1efe7';g.fillRect(0,0,w,h)
  g.translate(w/2,h/2);g.scale(s,s);g.translate(-cx,-cz)
  g.lineJoin=g.lineCap='round'
  fill(boundary,'#dfead3')
  stroke(boundary,'#c5cfb8',Math.max(2,2*px))
  for(const {area,kind} of surfaces)if(greenery[kind])fill(area,greenery[kind])
  g.save();g.clip(boundary)
  for(const tile of canopy)if(visible(tile.x,tile.z,56)){
   tile.groups.forEach((p,i)=>{
    g.fillStyle=['#aed19b99','#91bf93a8','#75ad89a3'][i];g.fill(p)
    if(s>2)stroke(p,'#65947047',.28)
   })
  }
  g.restore()
  for(const a of surfaces){
   const {area,kind}=a
   if(greenery[kind])continue
   if(kind==='water'){
    fill(area,'#8ecddd')
    g.save();g.clip(area,'evenodd')
    for(const radius of [14,7,3])stroke(area,'#d0f6ef5e',radius)
    g.restore();stroke(area,'#64a9b3',Math.max(.6,.85*px))
   }else{
    if(kind==='running'&&a.poly.length===1)continue
    fill(area,sport[kind]||'#8db9a6')
    stroke(area,'#fffdf3',Math.max(.65,px))
    g.save();g.clip(area,'evenodd');fieldLines(g,a,s);g.restore()
   }
  }
  for(const bridge of [false,true]){
   const roads=lines.filter(l=>!!l.bridge===bridge)
   const width=r=>Math.max(r.width,(r.width>=5?2:1)*px)
   for(const r of roads)stroke(r.route,bridge?'#a18b70':r.width>=5?'#c4c5b7':'#cdd7be',width(r)+Math.max(1,1.45*px))
   for(const r of roads)stroke(r.route,bridge?'#ffe9c9':r.width>=5?'#fffefa':'#fff9ed',width(r))
   if(s>1.35){
    g.setLineDash([3.5,4])
    for(const r of roads)if(r.width>=7)stroke(r.route,'#d8cfc2',Math.max(.24,.75*px))
    g.setLineDash([])
   }
  }
  const inView=blocks.filter(({b})=>visible(...b.center,b.radius+12))
  for(const {b,outlines} of inView){
   const a=Math.min(6,b.height*.17)+px
   g.save();g.translate(a*.62,a)
   for(const p of outlines)fill(p,'#57473a40')
   g.restore()
  }
  for(const {b,outlines,sections} of inView){
   const on=picked===b
   const roof=on?'#be4942':b.dorm?'#ddc6b0':b.icon==='book'?'#e8a284':'#edbda0'
   for(const p of outlines){
    fill(p,roof)
    if(s>.85){
     g.save();g.clip(p,'evenodd')
     stroke(p,'#fff8e89c',Math.max(1.45,2.5*px))
     for(const q of sections){fill(q,'#fffbec40');stroke(q,'#a16d588c',Math.max(.35,px))}
     g.restore()
    }
    stroke(p,on?'#922927':b.dorm?'#b69f88':'#bb846c',on?2*px:Math.max(.38,.95*px))
   }
  }
  for(const gate of d.entrances){
   g.save();g.translate(...gate.center);g.rotate(gate.yaw)
   g.fillStyle='#9e3b31'
   for(const sign of [-1,1]){
    g.fillRect(sign*gate.span-3,-4,6,8)
    g.fillRect(sign*(gate.span+gate.side/2)-gate.side/2,-1.5,gate.side,3)
   }
   g.restore()
  }
  g.restore()
 }
 // Render the locator once. The full map always draws at the current scale.
 const mini=document.createElement('canvas')
 mini.width=mini.height=1600
 draw(mini.getContext('2d',{willReadFrequently:true}),0,0,mini.width/d.size,mini.width,mini.height)
 return {frame,mini,draw,names}
}

// Place labels in screen pixels, independently of the camera and pixel ratio.
// Reserve the position marker and controls before fitting lower-priority names.
export function mapLabels(g,atlas,d,pins,state,s,picked,marker,show,zh,w,h,card){
 const small=w<761,used=[],streetNames=new Set(),candidates=[]
 const screen=([x,z])=>[(x-state.x)*s+w/2,(z-state.z)*s+h/2]
 const reserve=(x,y,width,height)=>used.push({x,y,width,height})
 const fits=(x,y,width,height)=>{
  if(x<width/2+6||x>w-width/2-6||y<height/2+7||y>h-height/2-12)return false
  return !used.some(q=>Math.abs(x-q.x)<(q.width+width)/2+8&&Math.abs(y-q.y)<(q.height+height)/2+7)
 }
 reserve(w/2,0,w,small?233:171)
 reserve(w/2,h,small?w:390,small?220:273)
 reserve(w-32,h-185,104,292)
 reserve(85,h-(small?146:47),180,small?41:94)
 if(card)reserve(card.x+card.width/2,card.y+card.height/2,card.width,card.height)
 if(marker)reserve(...screen([marker.x,marker.z]),30,30)
 const font=small?11:12
 g.font='800 '+font+'px Manrope, sans-serif'
 for(const {el,place:b} of pins){
  const pr=d.landmarks.indexOf(b),selected=b===picked
  const [x,y]=screen(b.center)
  if(x<0||y<0||x>w||y>h||(!selected&&(!show||(pr<0&&(!b.zh||s<.85))))){
   el.hidden=true;continue
  }
  const label=zh&&b.zh?b.zh:b.name,important=selected||b.gate||pr>=0&&pr<6
  const width=Math.ceil(g.measureText(label).width)+(important?32:9)
  if(!selected&&pr<0&&s*b.radius*3<width){el.hidden=true;continue}
  const priority=selected?-10:b.key==='east-gate'?-1:b.gate?2.5:pr<0?100-b.radius*.12:pr
  candidates.push({el,b,x,y,width,important,priority,selected})
 }
 candidates.sort((a,b)=>a.priority-b.priority)
 for(const {el,b,x,y,width,important,selected} of candidates){
  const height=important?26:18
  // Put gate labels outside the boundary when possible, leaving the entrance clear.
  const sign=x>w/2?1:-1
  const offset=width/2+Math.min(45,25+16*s)
  const options=b.gate?[[x+sign*offset,y],[x,y-38],[x,y+38],[x-sign*offset,y]]:[[x,y]]
  const pos=options.find(([u,v])=>fits(u,v,width,height))
  if(!pos){el.hidden=true;continue}
  reserve(...pos,width,height)
  el.style.left=pos[0]+'px';el.style.top=pos[1]+'px'
  el.classList.toggle('active',selected);el.classList.toggle('major',important);el.hidden=false
 }
 if(show&&s>=1.08){
  g.save();g.font='600 '+(s>2?12:11)+'px Manrope, sans-serif'
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=3.2
  g.strokeStyle='#fffef9';g.fillStyle='#6f685d'
  for(const road of atlas.names){
   const {name,length,angle}=road,[x,y]=screen([road.x,road.z])
   if(streetNames.has(name)||x<0||y<0||x>w||y>h||length*s<40)continue
   const width=g.measureText(name).width
   if(length*s<width+18)continue
   const box=[x,y,Math.abs(width*Math.cos(angle))+15,Math.abs(width*Math.sin(angle))+15]
   if(!fits(...box))continue
   reserve(...box);streetNames.add(name)
   g.save();g.translate(x,y);g.rotate(angle)
   g.strokeText(name,0,0);g.fillText(name,0,0);g.restore()
  }
  g.restore()
 }
}
export function mapKey(g,s,w,h){
 const small=w<761,metres=scaleBar(s,w),width=metres*s
 g.save();g.translate(small?18:32,h-(small?142:50))
 g.font='800 11px Manrope, sans-serif';g.textAlign='center'
 g.lineJoin='round'
 const label=metres+' m'
 for(const outline of [true,false]){
  g.strokeStyle=outline?'#fffefa':'#3e514a';g.fillStyle=g.strokeStyle
  const text=(t,x,y)=>outline?g.strokeText(t,x,y):g.fillText(t,x,y)
  g.lineWidth=4
  text('N',7,-16);text(label,28+width/2,-7)
  g.lineWidth=outline?5:1.8
  g.beginPath();g.moveTo(28,-5);g.lineTo(28,0);g.lineTo(28+width,0);g.lineTo(28+width,-5);g.stroke()
  g.beginPath();path(g,[[7,-12],[12,1],[7,-2],[2,1]])
  if(outline)g.stroke();else g.fill()
 }
 g.restore()
}
