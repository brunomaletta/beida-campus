import {gates} from './entrances.js'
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
export function geography(isOld){
 const d=isOld?historic:modern,nature=isOld?older:newer
 const h=nature.h
 function ground(x,z){
   const i=clamp(x/30+40,0,79.999),j=clamp(z/30+40,0,79.999)
   const k=Math.floor(j)*81+Math.floor(i),u=i%1,v=j%1
   return ((h[k]*(1-u)+h[k+1]*u)*(1-v)+(h[k+81]*(1-u)+h[k+82]*u)*v)*.1
 }
 const buildings=d.buildings.map((b,i)=>{
   const floors=b.levels||(isOld?oldFloors:newFloors)[i]
   const dorm=b.name.startsWith('Residence')||b.kind==='dormitory'||(!isOld&&i>=1&&i<=12)
   const high=!isOld&&[27,49,53].includes(i)
   const height=b.height||floors*(high?5.6:dorm?3.18:isOld?3.65:4.05)+.9
   const rings=[b.poly,...b.annex], pts=rings.flat()
   const radius=Math.max(...pts.map(p=>distance(p,b.center)))
   const top=Math.max(...pts.map(p=>ground(...p)))+height
   return {...b,key:'b'+i,number:i,name:b.name||'Building '+(i+1),floors,height,rings,top,radius,dorm,icon:dorm?'bed':b.name==='Library'?'book':b.name.includes('Dining')?'food':'building'}
 })
 const sports=(key,name,zh,x,z,icon,radius)=>({key,name,zh,center:[x,z],top:ground(x,z)+1,icon,radius})
 const entrances=gates(isOld,ground)
 const places=[...buildings,...entrances,...(isOld?[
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
 const landmarks=(isOld?['b5','track','b6','courts','b9','b0','pool','b11','b19','b22','b20','garden']:['b28','lake','b34','b27','b53','b48','bridge','b21','b52','b51','b0','field','courts','b49','lawn','b32','b8','b18','b42']).map(id=>places.find(p=>p.key===id))
 landmarks.push(...entrances)
 const waters=d.surfaces.filter(s=>['water','swimming_pool'].includes(s.kind))
 const bridges=d.roads.filter(r=>r.bridge)
 function support(x,z){
   if(!inside(x,z,d.edge)&&!entrances.some(g=>g.corridor(x,z)))return Infinity
   for(const g of entrances){
    const h=g.support(x,z)
    if(h)return h
   }
   if(waters.some(s=>inside(x,z,s.poly[0])&&!s.poly.slice(1).some(p=>inside(x,z,p)))&&!bridges.some(r=>along(x,z,r.path,r.width/2)))return Infinity
   let floor=0
   for(const b of buildings){
    if(Math.abs(b.center[0]-x)>b.radius+1||Math.abs(b.center[1]-z)>b.radius+1)continue
    if(b.rings.some(r=>inside(x,z,r)||along(x,z,r,.56,true)))floor=Math.max(floor,b.top-ground(x,z)+.5)
   }
   return floor
 }
 function blocked(x,z,y=0){
   const h=support(x,z)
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
   return isOld?[0,0]:[105,-5]
 }
 return {...d,buildings,entrances,isOld,ground,nature,places,landmarks,support,blocked,clear,waters,bridges,
   name:isOld?'Changping No. 200':'New Yanyuan',zh:isOld?'昌平校区 · 200号':'新燕园校区',
   home:isOld?[6,20,.28,.76,525]:[55,-25,-.39,.72,600],
   start:isOld?[142,53,1.73]:[106,-61,0],
   size:isOld?1350:1750}
}
