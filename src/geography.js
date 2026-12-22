import {entryProfile} from './compounds.js'
import {exterior} from './yanyuan-buildings.js'
import {comparison} from './comparison.js'
import {records,courtyards} from './records.js'
import {plazaHeight,plazaPoint} from './library.js'
import {architecture,pathDoors,supportsFor} from './architecture.js'
import {gates} from './entrances.js'
import yanyuan from './yan.json'
import mainNature from './yan-nature.json'
import modern from './new.json'
import historic from './old.json'
import newer from './new-nature.json'
import older from './old-nature.json'

export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function seeded(s){return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)}
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function inside(x,z,poly){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [u,v]=poly[i], [a,b]=poly[j]
    if((v>z)!=(b>z) && x<(a-u)*(z-v)/(b-v)+u)hit=!hit
  }
  return hit
}
export function nearLine(x,z,[a,b],[c,d]){
  const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
  return Math.hypot(x-a-t*dx,z-b-t*dz)
}
export function along(x,z,path,rad,closed=false){
  for(let i=closed?0:1;i<path.length;i++)if(nearLine(x,z,path[(i+path.length-1)%path.length],path[i])<rad)return true
  return false
}
const newFloors=[6,6,6,6,6,6,6,6,6,6,6,6,6,3,2,4,2,6,6,6,6,3,6,6,6,6,6,2,5,4,4,4,3,5,5,4,4,2,3,3,4,4,4,4,5,4,4,3,5,2,5,5,4,3]
const oldFloors=[4,4,4,4,2,4,4,2,3,2,2,4,2,2,1,1,1,2,5,4,2,2,3,1,1]
export function geography(campus){
 const isMain=campus==='yanyuan',isOld=campus==='200',isNew=campus==='new'
 const d=isMain?yanyuan:isOld?historic:modern,nature=isMain?mainNature:isOld?older:newer
 const h=nature.h
 function ground(x,z){
   const i=clamp(x/30+40,0,79.999),j=clamp(z/30+40,0,79.999)
   const k=Math.floor(j)*81+Math.floor(i),u=i%1,v=j%1
   return ((h[k]*(1-u)+h[k+1]*u)*(1-v)+(h[k+81]*(1-u)+h[k+82]*u)*v)*.1
 }
 const findDoors=pathDoors(d.roads)
 const buildings=d.buildings.map((b,i)=>{
   const estimate=b.height?Math.max(1,Math.round(b.height/3.8)):b.roof||b.center[1]<-40?1:b.kind==='apartments'?6:3
   const record=records[b.id]
   const courtyard=courtyards.has(b.id)
   const review=isMain?exterior(b.id):null
   const spec={...b,...(courtyard?{roof:'gabled',wallColor:'grey'}:record),...review}
   const floors=spec.levels||(courtyard?1:isMain?estimate:(isOld?oldFloors:newFloors)[i])
   const dorm=review?.dorm||(b.name.startsWith('Residence')&&(!record||isOld)&&!courtyard)||b.kind==='dormitory'||(isNew&&i>=1&&i<=12)
   const high=isNew&&[27,49,53].includes(i)
   const pitched=spec.roof&&spec.roof!=='flat'||b.parts?.some(p=>p.roof&&p.rise)
   const story=b.id===1013065599?4.8:high?5.6:dorm?3.18:isOld?3.65:isMain&&pitched?3.5:4.05
   const xinyanLibrary=isNew&&b.id===1013065606
   const yanyuanLibrary=isMain&&b.id===3249649
   const {solids,parts,highest,base,entry}=architecture(spec,{levels:floors,story})
   const rings=[b.poly,...b.annex], pts=rings.flat()
   const radius=Math.max(...pts.map(p=>distance(p,b.center)))
   const datum=Math.max(...pts.map(p=>ground(...p)))
   const height=highest.height,top=datum+height
   const knownHeight=highest.id===b.id?(review?.height?0:spec.height):b.parts.find(p=>p.id===highest.id)?.height
   const aboveGround=Math.max(spec.levels||0,...(b.parts||[]).map(p=>p.levels))
   const stories=aboveGround||floors
   const source=record?.source||(review?.reported?'Height reported via PKU-3D':b.id===33457546?'Roof structure report':record?.height?'PKU project notice':b.id===240825562?'PKU heritage record':knownHeight?'Mapped height':'Estimated height')
   function supportAt(x,z){
    if(b.id===240825562||(!parts.length&&!base.rise))return height
    let peak=0
    for(const volume of solids){
     if(inside(x,z,volume.poly)&&!volume.courts?.some(r=>inside(x,z,r)))peak=Math.max(peak,volume.surface?.(x,z)??volume.height)
    }
    // Outside the wall, the collision margin belongs to the adjacent
    // wing. Using the main hall's wall here traps walkers on lower roofs.
    if(!peak&&entry)for(const v of solids){
      if(along(x,z,v.poly,.56,true))peak=Math.max(peak,v.surface?.(x,z)??v.wall)
    }
    return peak||base.wall
   }
   const doors=findDoors(b.poly)
   const yaw=doors.length?Math.atan2(-doors[0].nx,doors[0].nz):0
   const fallback='Building '+(i+1)
   const name=review?.label?review.label+' · '+(i+1):spec.name||fallback
   const alias=name!==b.name?[b.name,fallback].filter(Boolean).join(' '):''
   return {...b,entry,alias,zh:spec.zh,posts:base.open?supportsFor(base):null,doors,yaw,key:'b'+i,number:i,name,floors:stories,levelSource:aboveGround>0&&!record?.complex&&!record?.inferred&&!review?.levels,height,reviewed:!!(review&&(review.roof||review.height||review.levels||review.facade||review.curved)),measured:!!knownHeight&&!record?.inferred,source,solids,parts,base,datum,supportAt,xinyanLibrary,yanyuanLibrary,rings,top,radius,dorm,icon:dorm?'bed':b.name==='Library'?'book':b.name.includes('Dining')?'food':'building'}
 })
 const sports=(key,name,zh,x,z,icon,radius)=>({key,name,zh,center:[x,z],top:ground(x,z)+1,icon,radius})
 const entrances=gates(campus,ground)
 // No. 200 has only north and south gates. Preserve its central walk start.
 const east=entrances.find(g=>g.key==='east-gate')
 const start=east?[...east.pos(0,east.approach),east.yaw,-.075]:[142,53,1.73,-.035]
 if(isNew){
   const dining=buildings.find(b=>b.id===1013065599)
   dining.walk=[31,-241,.14]
 }
 if(isMain){
   for(const b of buildings)if(b.entry){
     b.yaw=b.entry.angle+Math.PI
     b.walk=[...b.entry.pos(0,5),-.1]
     b.focus=b.entry.pos(0,-22)
   }
   for(const b of [...buildings,...entrances])b.comparisons=comparison(b)
   for(const id of [240832216,1086578218]){
     const block=buildings.find(b=>b.id===id)
     block.yaw=Math.PI/2
     block.complex=240832216
   }
   buildings.find(b=>b.id===33457546).yaw=-Math.PI/2
   const tower=buildings.find(b=>b.id===240825562)
   tower.alias='Boya Pagoda 博雅塔'
   tower.boya=true
   tower.walk=[109,-99.3,-.335]
   tower.yaw=1.45
   const library=buildings.find(b=>b.id===3249649)
   library.walk=[...plazaPoint(0,71),-.228]
   library.alias='Peking University Library 北大图书馆 图书馆东楼'
   library.focus=[38.1,123.76]
   library.yaw=-Math.PI/2-Math.PI/72
 }
 const places=[...buildings,...entrances,...(isMain?[
  {...sports('weiming','Weiming Lake','未名湖',33,-197,'water',136),walk:[35.32,-114.99,-.045]},
  sports('jingyuan','Jingyuan Lawn','静园草坪',-164,145,'leaf',68),
  sports('alumni','Alumni Bridge','校友桥',-425.6,-178.1,'bridge',13),
  sports('track','May Fourth Field','五四体育场',266,597,'ball',97),
  sports('langrun','Langrun Garden','朗润园',-47,-545,'leaf',93),
  sports('yannan','Yannan Garden','燕南园',-107,343,'leaf',68)
 ]:isOld?[
  sports('track','Athletics Field','田径场',-81,79,'ball',80),
  sports('courts','Basketball Courts','篮球场',51,-71,'ball',54),
  sports('pool','Swimming Pool','游泳池',67,-200,'water',27),
  sports('garden','Campus Garden','绿地',-27,-217,'leaf',35)
 ]:[
  sports('lake','Jing Lake','静湖',4,209,'water',88),
  sports('lawn','Central Lawn','中心草坪',105,-2,'leaf',62),
  sports('bridge','Zhixing Bridge','知行桥',-238,-204,'bridge',23),
  sports('field','Athletics Field','运动场',512,422,'ball',62),
  sports('courts','Sports Courts','运动场地',467,228,'ball',70)
 ])]
 const landmarks=(isMain?['weiming','b22','b208','west-gate','jingyuan','b28','b3','b234','b57','alumni','b24','b0','b9','b60','b85','b75','b233','track','langrun','yannan','b20','b21','b223','b80','b86','b26','b5','b224']:isOld?['b5','track','b6','courts','b9','b0','pool','b11','b19','b22','b20','garden']:['b28','lake','b34','b27','b53','b48','bridge','b21','b52','b51','b0','field','courts','b49','lawn','b32','b8','b18','b42']).map(id=>places.find(p=>p.key===id))
 landmarks.push(...entrances.filter(g=>!landmarks.includes(g)))
 const waters=d.surfaces.filter(s=>['water','swimming_pool'].includes(s.kind))
 const bridges=d.roads.filter(r=>r.bridge)
 let frozen=false
 const courts=buildings.filter(b=>b.entry)
 const open=buildings.filter(b=>b.posts)
 function ceiling(x,z){
   for(const b of courts){
     const gap=entryProfile(b.entry,x,z)?.clearance
     if(gap)return b.datum-ground(x,z)+gap
   }
   for(const b of open)if(inside(x,z,b.poly))return b.datum-ground(x,z)+b.base.wall-.56
   return Infinity
 }
 function support(x,z,feet=0){
   if(!inside(x,z,d.edge)&&!entrances.some(g=>g.corridor(x,z)))return Infinity
   for(const g of entrances){
    const h=g.support(x,z)
    if(h)return h
   }
   if(waters.some(s=>(!frozen||s.kind!=='water')&&inside(x,z,s.poly[0])&&!s.poly.slice(1).some(p=>inside(x,z,p)))&&!bridges.some(r=>along(x,z,r.path,r.width/2)))return Infinity
   let floor=isMain?plazaHeight(x,z):0
   for(const b of buildings){
    if(Math.abs(b.center[0]-x)>b.radius+1||Math.abs(b.center[1]-z)>b.radius+1)continue
    if(b.entry){
      const section=entryProfile(b.entry,x,z)
      if(section){
        const offset=b.datum-ground(x,z)
        if(!section.clearance||feet>=offset+section.clearance)
          floor=Math.max(floor,offset+section.top)
      }
    }
    if(b.posts&&feet<b.datum-ground(x,z)+b.base.wall-.56){
      if(b.posts.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.32))floor=Math.max(floor,b.top-ground(x,z))
      continue
    }
    if(b.courts?.some(r=>inside(x,z,r)&&!along(x,z,r,.56,true)))continue
    if(b.rings.some(r=>inside(x,z,r)||along(x,z,r,.56,true)))floor=Math.max(floor,b.datum+b.supportAt(x,z)-ground(x,z)+.25)
   }
   return floor
 }
 function blocked(x,z,y=0){
   const h=support(x,z,y)
   return !Number.isFinite(h)?y<.25||Math.max(Math.abs(x),Math.abs(z))>(isOld?661:857):h>y
 }
 function clear(x,z,y=0){
   if(!blocked(x,z,y))return [x,z]
   for(let r=2;r<1600;r+=3){
     for(let i=0;i<32;i++){
       const a=x+r*Math.sin(i*Math.PI/16),b=z+r*Math.cos(i*Math.PI/16)
       if(!blocked(a,b,y))return [a,b]
     }
   }
   return isMain?[-165,145]:isOld?[0,0]:[105,-5]
 }
 for(const b of buildings){
   if(b.walk||!b.doors.length)continue
   for(const {x,z,nx,nz} of b.doors){
     // Stop before a wall, tree, lake or the edge of the campus.
     let step=2
     for(;step<=Math.min(37,b.height*1.6+8);step++){
       const a=x+nx*step,c=z+nz*step
       if(blocked(a,c)||nature.trees.some(([u,v])=>Math.abs(a-u)<1.4&&Math.abs(c-v)<1.4))break
     }
     if(step<12)continue
     b.walk=[x+nx*(step-1),z+nz*(step-1),-.22]
     b.focus=[x,z]
     b.yaw=Math.atan2(-nx,nz)
     break
   }
 }
 return {...d,buildings,entrances,campus,isOld,isMain,isNew,ground,nature,places,landmarks,support,ceiling,blocked,clear,waters,bridges,
   freeze(value){frozen=value},
   name:isMain?'Yanyuan':isOld?'Changping No. 200':'Xinyanyuan',zh:isMain?'燕园校区':isOld?'昌平校区 · 200号':'新燕园校区',
   home:isMain?[-52,-58,-.48,.75,730]:isOld?[6,20,.28,.76,525]:[55,-25,-.39,.72,600],
   start,
   size:isOld?1350:1750}
}
