import {roofGeometry,flatRoof} from './src/roofs.js'
import {facadeLimits,roofFrame} from './src/architecture.js'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import {beijing,clockText,sunAt} from './src/clock.js'

for(const [utc,local,season] of [
 ['2026-02-28T15:59Z','23:59','Winter'],
 ['2026-02-28T16:00Z','00:00','Spring'],
 ['2026-05-31T16:03Z','00:03','Summer'],
 ['2026-08-31T16:35Z','00:35','Autumn'],
 ['2026-11-30T16:00Z','00:00','Winter'],
 ['2026-12-31T16:08Z','00:08','Winter'],
 ['2028-02-29T12:38Z','20:38','Winter']
]){
 const now=beijing(new Date(utc))
 assert.equal(clockText(now.hour),local)
 assert.equal(now.season,season)
}
const winter=beijing(new Date('2026-12-21T04:00Z')),summer=beijing(new Date('2026-06-21T04:00Z'))
const at=(date,hour)=>sunAt([116.304,39.9917],date.angle,hour)
assert.ok(at(winter,17.5).up<0 && at(summer,17.5).up>0)
assert.ok(at(winter,12).dawn>7 && at(summer,12).dawn<5)
assert.ok(at(winter,9).east>0 && at(winter,16).east<0)
assert.ok(at(summer,12).up>at(winter,12).up)
console.log('Beijing time, midnight, sunlight and season changes passed')


const mapBundle=await build({entryPoints:['src/campus-map.js'],bundle:true,write:false,format:'esm'})
const {mapFrame,mapScale,scaleBar}=await import('data:text/javascript;base64,'+Buffer.from(mapBundle.outputFiles[0].contents).toString('base64'))
const module = await build({entryPoints:['src/geography.js'],bundle:true,write:false,format:'esm'})
const { geography,inside } = await import('data:text/javascript;base64,'+Buffer.from(module.outputFiles[0].contents).toString('base64'))
for (const campus of ['yanyuan','new','200']) {
 const d=geography(campus),old=d.isOld
 const frame=mapFrame(d.edge)
 for(const [w,h] of [[390,844],[1280,720],[1920,1080],[850,390]]){
   const scale=mapScale(frame,w,h)
   assert.ok(scale>0)
   for(const [x,z] of [...d.edge,d.start]){
     assert.ok(Math.abs(x-frame.x)*scale<w/2-12)
     assert.ok(Math.abs(z-frame.z)*scale+(w>760?18:0)<h/2-12)
   }
   for(const zoom of [.65,1,2.6,14]){
     const s=zoom*scale,length=scaleBar(s,w)*s
     assert.ok(length>=Math.min(116,w*.22)/2.51&&length<=Math.min(116,w*.22)+.001)
   }
 }
 assert.equal(d.buildings.length,d.isMain?237:old?25:54)
 assert.equal(d.buildings.filter(b=>b.levels).length,d.isMain?191:old?0:15)
 const building=id=>d.buildings.find(b=>b.id===id)
 const limits=facadeLimits(d.buildings)
 if(d.isMain){
   // Henry House owns both long faces. Keep the flanking walls of the
   // lower outline, but remove its windows and parapets across the house.
   const base=building(1086578220).solids[0],henry=building(1086578221).solids[0]
   assert.deepEqual(base.poly.map((_,i)=>limits.get(base.poly)?.[i]??base.wall),
     [8.75,0,8.75,8.75,8.75,0,8.75,8.75])
   assert.ok(!limits.has(henry.poly))
   const terrace=flatRoof(base,base.wall,0x888888,limits)
   const positions=terrace.attributes.position
   for(let i=0;i<positions.count;i++){
     if(positions.getY(i)>base.wall+.01)assert.ok(positions.getX(i)<79||positions.getX(i)>95)
   }
   terrace.dispose()
   // An elevated wing leaves two floors visible below its 7 m base.
   const school=building(240832232)
   assert.equal(limits.get(school.solids[0].poly)[8],school.parts[0].min)
   // Courtyards were mapped in opposite winding orders on the two outlines.
   for(const ring of building(14962080).solids[0].courts)assert.deepEqual(limits.get(ring),[0,0,0,0])
   // Adjacent halls share a party wall, not a common exterior.
   for(const id of [240825555,240825556])assert.ok(!limits.has(building(id).solids[0].poly))
   assert.deepEqual(facadeLimits([...d.buildings].reverse()),limits)
 }else assert.equal(limits.size,0)
 assert.equal(new Set(d.buildings.map(b=>b.id)).size,d.buildings.length)
 const parts=d.buildings.flatMap(b=>b.parts)
 assert.equal(parts.length,d.isMain?112:0)
 assert.equal(new Set(parts.map(p=>p.id)).size,parts.length)
 assert.equal(d.buildings.filter(b=>b.parts.length).length,d.isMain?34:0)
 assert.equal(d.blocked(...d.start.slice(0,2)),false)
 assert.equal(d.blocked(9999,9999),true)
 for(const place of d.places) {
   assert.ok(Number.isFinite(place.top),place.name)
   if(place.walk)assert.equal(d.blocked(...place.walk.slice(0,2)),false,place.name)
   if(d.isMain&&!d.landmarks.includes(place))continue
   const [x,z]=d.clear(...place.center)
   assert.equal(d.blocked(x,z),false,place.name)
 }
 for(const b of d.buildings) {
   assert.ok(b.floors>=1&&b.height>0&&b.solids.length,b.name)
   assert.equal(b.height,Math.max(...b.solids.map(v=>v.height)))
   for(const {x,z,nx,nz} of b.doors){
     assert.ok(!inside(x+nx,z+nz,b.poly),b.name+' door opens outside')
     assert.ok(inside(x-nx*.25,z-nz*.25,b.poly),b.name+' door touches wall')
   }
   for(const v of b.solids){
     assert.ok(v.wall>=v.min&&v.min>=0&&v.peak>=v.wall,b.name)
     assert.ok(v.levels>0&&Number.isFinite(v.height)&&Number.isFinite(v.rise),b.name)
     for(const ring of [v.poly,...v.courts||[]]){
       assert.ok(ring.length>=3&&ring.flat().every(Number.isFinite),b.name)
     }
     const frame=roofFrame(v.poly)
     assert.ok(frame.w>=frame.d&&frame.d>0,b.name)
     const roof=v.rise?roofGeometry(v,v.wall,b.yanyuanLibrary):flatRoof(v,v.wall,0x888888,limits)
     assert.ok(roof.attributes.position.count>=3,b.name)
     const fields=['position','normal','color']
     if(!v.rise||!['canopy','arch','glass','arena'].includes(v.roof))fields.push('uv')
     for(const key of fields){
       assert.ok(roof.attributes[key].array.every(Number.isFinite),b.name)
       assert.equal(roof.attributes[key].count,roof.attributes.position.count,b.name)
     }
     roof.computeBoundingBox()
     assert.ok(Math.abs(roof.boundingBox.max.y-v.height-(v.rise?0:.35))<.01,b.name)
     roof.dispose()
   }
   for(const poly of b.rings){
     const [a,z]=poly[0]
     if(!b.posts)assert.ok(d.blocked(a,z),b.name)
     else{
       const [x,y]=b.center
       assert.equal(d.blocked(x,y),false,b.name+' has space between the supports')
       for(const post of b.posts)assert.equal(d.blocked(post.x,post.z),true,'Solid column')
       assert.ok(d.ceiling(x,y)>eye,'Enough clearance to walk under roof')
       const player={x,z:y,yaw:0,alt:eye,vy:0,mode:'explore',flying:false}
       const controls=motion()
       controls.down(player,'f',1000)
       controls.down(player,' ',1001)
       for(let i=0;i<30;i++)controls.update(player,d,1/60,32)
       assert.ok(player.alt<=d.ceiling(x,y),'Stay under open roof on ascent')
       controls.release()
       Object.assign(player,{alt:eye+b.height+12,flying:false,vy:0})
       for(let i=0;i<120;i++)controls.update(player,d,1/60,32)
       assert.ok(player.alt>eye+b.height,'Land on roof from above')
     }
     assert.equal(d.blocked(a,z,100),false,b.name)
   }
 }
 assert.ok(d.landmarks.every(Boolean))
 if(!d.isMain)assert.ok(!d.places.some(p=>p.comparisons?.length))
 if(d.isMain){
   assert.equal(d.buildings.filter(b=>b.doors.length).length,54)
   assert.equal(d.buildings.flatMap(b=>b.doors).length,77)
   const paired=d.buildings.filter(b=>b.comparisons.length)
   assert.equal(paired.length,221)
   assert.equal(paired.filter(b=>b.comparisons.length===3).length,4)
   assert.equal(paired.filter(b=>b.comparisons[0].label==='Complex').length,4)
   assert.equal(new Set(paired.flatMap(b=>b.comparisons.map(l=>l.url))).size,225)
   assert.equal(building(3249649).comparisons[0].url,'https://sldyns.github.io/PKU-3D/?view=campus&place=1')
   assert.equal(building(240825562).comparisons[0].url,'https://sldyns.github.io/PKU-3D/?view=campus&place=96')
   assert.equal(building(1569631204).comparisons.length,0)
   assert.equal(building(226704221).floors,2)
   assert.equal(building(226704234).floors,3)
   assert.equal(building(3249764).floors,6)
   assert.equal(building(986745066).floors,1)
   assert.equal(building(986745065).floors,2)
   assert.equal(building(986745065).levelSource,false)
   assert.equal(building(240832238).height,16.8)
   assert.equal(building(240832238).measured,false)
   assert.equal(d.buildings.filter(b=>b.posts).length,6)
   for(let id=12815350;id<=12815355;id++){
     const hall=building(id)
     assert.equal(hall.floors,3)
     assert.equal(hall.height,13)
     assert.equal(hall.base.wall,9.6)
     assert.equal(hall.measured,false)
   }
   const courts=d.buildings.filter(b=>b.entry)
   assert.equal(courts.length,6)
   for(const hall of courts){
     assert.deepEqual(hall.solids.map(s=>s.levels),[2,1,1])
     assert.ok(hall.solids.every(s=>s.roof==='gabled'&&s.facade==='court'))
     const {pos,local}=hall.entry
     assert.ok(d.ceiling(...pos(0,0))>eye)
     for(const w of [-5,-1.7,1.7,5])assert.ok(d.blocked(...pos(w,0)),hall.name+' solid walls and posts')
     const [x,z]=hall.walk
     const walker={mode:'explore',x,z,yaw:hall.yaw,alt:eye,vy:0,flying:false}
     motion().move(walker,d,0,14)
     const [w,r]=local(walker.x,walker.z)
     assert.ok(r< -8.99&&Math.abs(w)<.01,hall.name+' walk straight through gate')
     const door=hall.doors[0]
     assert.ok(Math.abs(local(door.x,door.z)[0])<.01,hall.name+' entry lined up with path')
   }
   // At a low gate, touching the underside must never select the roof
   // as the floor. Check both directions because the ground slopes.
   for(const hall of courts){
     const {pos,local}=hall.entry,[x,z]=pos(0,0)
     const ceiling=d.ceiling(x,z)
     const start=()=>({mode:'explore',x,z,yaw:hall.yaw,alt:eye,vy:0,flying:false,lastFloor:0})
     const advance=(controls,s,n)=>{
       for(let i=0;i<n;i++)controls.update(s,d,1/90,32)
     }
     const s=start(),controls=motion()
     controls.down(s,' ',0);controls.up(' ')
     advance(controls,s,90)
     assert.equal(s.alt,eye,hall.name+' jump returns to the path')
     assert.equal(d.support(x,z,ceiling-eye),0,hall.name+' clear below the beam')
     for(const key of ['w','s']){
       const hover=start(),flight=motion()
       flight.down(hover,' ',0);flight.up(' ')
       advance(flight,hover,12)
       flight.down(hover,' ',140)
       advance(flight,hover,30)
       assert.ok(hover.flying&&hover.alt<=ceiling,hall.name+' hover under the gate')
       flight.down(hover,key,500)
       advance(flight,hover,12)
       const depth=local(hover.x,hover.z)[1]
       assert.ok(depth*(key==='w'?-1:1)>3,hall.name+' fly out with '+key)
       assert.ok(hover.alt>ceiling,'Ascend after clearing the gate')
     }
     const drop={...start(),alt:15}
     advance(controls,drop,135)
     assert.ok(drop.alt>ceiling+eye,hall.name+' land on the roof from above')
     controls.down(drop,'w',2000)
     advance(controls,drop,120)
     assert.ok(local(drop.x,drop.z)[1]< -4&&drop.alt===eye,hall.name+' walk off the roof')
     for(const [i,side] of hall.entry.sides.entries()){
       const [x,z]=pos((i?1:-1)*(side+4),-4)
       const roof=d.support(x,z)
       const walker={...start(),x,z,alt:eye+roof,lastFloor:roof}
       const walk=motion()
       walk.down(walker,'s',0)
       advance(walk,walker,190)
       assert.ok(local(walker.x,walker.z)[1]>3&&walker.alt===eye,hall.name+' leave wing '+i)
     }
   }
   console.log('Jingyuan gate jumps, bidirectional flight and roof landings passed')
   assert.deepEqual(building(240832216).solids.map(v=>v.roof),['hipped','hipped'])
   assert.equal(building(1086578218).base.roof,'hipped-and-gabled')
   assert.equal(building(1086578218).floors,2)
   assert.equal(building(240832226).solids.length,3)
   const library=building(3249649)
   assert.equal(library.parts.length,6)
   assert.equal(library.base.height,20)
   assert.equal(library.height,40)
   assert.ok(library.measured)
   for(const [x,z,peak] of [[20,125,40],[52,175,30],[45,70,30],[-25,150,25],[-55,125,20]]){
     assert.equal(library.supportAt(x,z),peak)
   }
   assert.ok(d.support(62,123)>.65&&d.support(62,123)<.7)
   assert.ok(d.support(39,124)>1.2&&d.support(39,124)<1.3)
   const [x,z]=library.walk
   const approach={mode:'explore',x,z,yaw:library.yaw,alt:eye,vy:0,flying:false}
   motion().move(approach,d,0,69)
   assert.ok(approach.x<41&&approach.alt>eye+1.2,'Walk up the east entrance steps')
   assert.equal(building(240825562).height,37)
   assert.equal(building(445012607).height,22)
   assert.equal(building(1573362349).parts.length,3)
   assert.equal(building(33457546).floors,4)
   assert.ok(Math.abs(building(33457546).base.wall-21.9)<1e-6)
   assert.equal(building(866277604).floors,1)
   assert.equal(building(866277593).floors,2)
   assert.ok(d.blocked(33,-197),'Weiming Lake is water')
   assert.ok(!d.blocked(-425.6,-178.1),'Alumni Bridge can be crossed')
   assert.equal(d.blocked(152,-104),true,'Boya Tower is solid')
   assert.equal(d.blocked(-30,106),false,'Library courtyard is open')
 }else if(!old){
   const cs=building(1013065616)
   assert.equal(cs.height,22.8)
   assert.equal(cs.floors,5)
   assert.ok(cs.measured&&cs.levelSource&&cs.base.piers)
   assert.equal(building(1013065643).height,27.7)
   for(const id of [1013065643,1013065632,1013065656]){
     assert.ok(!building(id).measured&&!building(id).levelSource)
   }
   for(const id of [1013065601,1013065600,1013065598])assert.ok(building(id).base.screens)
   assert.equal(building(1013065606).height,34.7)
   assert.equal(building(1013065606).floors,7)
   assert.equal(building(1013065599).floors,2)
   assert.equal(building(1013065647).height,20.4)
   assert.equal(building(1013065647).floors,5)
   assert.ok(d.blocked(4,209),'Jing Lake is water')
   assert.ok(!d.blocked(4,209,30),'Can fly above Jing Lake')
   assert.ok(!d.blocked(-238,-204),'Zhixing Bridge can be crossed')
   assert.ok(!d.blocked(-43,192),'Island is land')
   assert.ok(d.blocked(107,-151),'Library blocks walking')
 }else{
   const residence=building(629215832)
   assert.equal(residence.height,19.3)
   assert.equal(residence.floors,5)
   assert.ok(residence.dorm&&residence.measured&&residence.levelSource)
   assert.ok(d.blocked(67,-200),'Swimming pool is water')
 }
 d.freeze(true)
 if(old)assert.ok(d.blocked(67,-200),'Pool stays off limits in winter')
 else{
   const [x,z]=d.isMain?[33,-197]:[4,209]
   assert.ok(!d.blocked(x,z),'Lake freezes')
   const walker={mode:'explore',x,z,yaw:0,alt:eye,vy:0,flying:false}
   const controls=motion()
   controls.move(walker,d,0,4)
   assert.ok(Math.abs(walker.z-(z-4))<1e-6)
   d.freeze(false)
   assert.ok(d.blocked(x,z),'Lake thaws')
   controls.update(walker,d,1/60,32)
   assert.ok(!d.blocked(walker.x,walker.z),'Walker returns to land after thaw')
 }
 console.log('Campus geometry and collision tests passed for '+d.name)
}

import { motion, eye, keyName, campusView } from './src/movement.js'
import { PerspectiveCamera, Vector3 } from 'three'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} == ${b}`)
const tick=(p,s,d,t)=>{for(let i=0;i<t;i++)p.update(s,d,1/100,32)}
assert.equal(keyName({code:'KeyD',key:'Process'}),'d')
assert.equal(keyName({code:'KeyD',key:'D'}),'d')
for(const campus of ['yanyuan','new','200']){
 const d=geography(campus),old=d.isOld
 const overview={mode:'orbit',dist:650,zoom:1}
 const initial=()=>campusView(d,overview)
 assert.equal(initial().mode,'explore')
 assert.equal(initial().flying,false)
 assert.equal(initial().alt,eye)
 assert.deepEqual(initial(),campusView(d,overview,new URLSearchParams('hour=9&season=Spring')))
 for(const q of ['view=orbit','view=map','building='+d.buildings[0].id])
   assert.equal(campusView(d,overview,new URLSearchParams(q)),overview)
 if(!old){
   const gate=d.entrances.find(g=>g.key==='east-gate'),start=initial()
   assert.deepEqual([start.x,start.z],gate.pos(0,gate.approach))
   close(start.yaw,gate.yaw)
   motion().move(start,d,0,gate.approach+12)
   const [x,z]=gate.pos(0,-12)
   close(start.x,x);close(start.z,z)
 }else assert.deepEqual([initial().x,initial().z],[142,53])
 for(const flying of [false,true])for(const yaw of [0,Math.PI/2,-Math.PI/4,Math.PI,4.2,d.start[2]]){
   const player=motion(),s={...initial(),flying,yaw,alt:flying?60:eye},start={...s}
   const cam=new PerspectiveCamera()
   cam.rotation.set(-.33,-yaw,0,'YXZ')
   const screenRight=new Vector3(1,0,0).applyQuaternion(cam.quaternion)
   player.down(s,'d',0);tick(player,s,d,10);player.up('d')
   const delta=new Vector3(s.x-start.x,0,s.z-start.z)
   assert.ok(delta.length()>.4)
   close(delta.normalize().dot(screenRight),1)
   player.down(s,'a',100);tick(player,s,d,10);player.up('a')
   close(s.x,start.x);close(s.z,start.z)
 }
 assert.equal(d.entrances.length,d.isMain?6:old?2:4)
 for(const gate of d.entrances){
   const [x,z]=gate.pos(0,gate.approach)
   const walker={...initial(),x,z,yaw:gate.yaw}
   assert.ok(!d.blocked(x,z),gate.name)
   const controls=motion()
   controls.move(walker,d,0,gate.approach+12)
   const [x1,z1]=gate.pos(0,-12)
   close(walker.x,x1);close(walker.z,z1)
   controls.move(walker,d,0,-gate.approach-12)
   close(walker.x,x);close(walker.z,z)
   for(const sign of [-1,1]){
     assert.ok(d.blocked(...gate.pos(sign*gate.span,0)),gate.name)
     assert.ok(!d.blocked(...gate.pos(sign*(gate.span+gate.side/2),0)),gate.name)
   }
   console.log(d.name,gate.name,'entered and exited on foot')
 }
 for(const flying of [false,true]){
   function travel(key){
     const controls=motion(),s={...initial(),flying,alt:flying?60:eye}
     if(key){controls.down(s,key,0);if(key==='w')controls.up('w')}
     controls.down(s,'w',120)
     tick(controls,s,d,5)
     return Math.hypot(s.x-d.start[0],s.z-d.start[1])
   }
   close(travel('control'),travel())
   close(travel('r'),travel()*(flying?2.1:1.55))
   close(travel('w'),travel('r'))
 }
 const p=motion(),s=initial()
 for(const toggle of ['f',' ']){
   const controls=motion(),drop={...initial(),flying:true,alt:eye+32}
   if(toggle===' '){
     controls.down(drop,' ',10);controls.up(' ')
   }
   controls.down(drop,toggle,170);controls.up(toggle)
   assert.equal(drop.flying,false)
   const normal={...initial(),alt:eye+32}
   const fallTime=state=>{
     let steps=0
     while(state.alt>eye&&steps<300){tick(controls,state,d,1);steps++}
     close(state.alt,eye)
     close(state.vy,0)
     return steps/100
   }
   const fast=fallTime(drop),standard=fallTime(normal)
   assert.ok(fast>standard*.8&&fast<standard*.9)
   // The next jump must follow the ordinary arc on both ascent and descent.
   controls.down(drop,' ',1000);controls.up(' ')
   controls.down(normal,' ',2000);controls.up(' ')
   for(let i=0;i<80;i++){
     tick(controls,drop,d,1);tick(controls,normal,d,1)
     close(drop.alt,normal.alt)
   }
   console.log(d.name,toggle===' '?'double Space':'F','32 m fall in',fast,'s vs',standard,'s')
 }
 p.down(s,' ',1);p.up(' ');tick(p,s,d,14)
 assert.ok(!s.flying&&s.alt>eye+.4)
 p.down(s,' ',159);tick(p,s,d,24);p.up(' ')
 assert.ok(s.flying&&s.alt>eye+5)
 const hovering=s.alt;tick(p,s,d,50);close(hovering,s.alt)
 p.down(s,'shift',980);tick(p,s,d,80)
 assert.ok(!s.flying&&s.sneak);close(s.alt,eye)
 p.up('shift');tick(p,s,d,2);assert.ok(!s.sneak)
 p.down(s,' ',2000);p.up(' ');p.down(s,' ',2180);p.up(' ')
 assert.ok(s.flying)
 p.down(s,' ',3000);p.up(' ');p.down(s,' ',3170);p.up(' ')
 tick(p,s,d,130);assert.ok(!s.flying);close(s.alt,eye)
 const library=d.buildings.find(b=>b.name==='Library')
 const [x,z]=library.poly[0]
 const roof={...initial(),x,z,flying:true,alt:45}
 p.down(roof,'shift',3500);tick(p,roof,d,180)
 assert.ok(!roof.flying);close(roof.alt,eye+d.support(x,z))
 console.log(d.name+' passed camera-relative D/A in 12 views and jump, flight, descent, landing, sneak and rooftop checks')
}

import {boyaGeometry,tiers} from './src/boya.js'
import {sceneIndex,surface,closest,inspectionView,roofSurface} from './src/sight.js'
import {BoxGeometry,DoubleSide,Mesh,MeshBasicMaterial,Raycaster} from 'three'

// The structural envelope stays nearly vertical. The eaves tilt up at
// their ends, and the finial is included in the documented total height.
const campus=geography('yanyuan')
const tower=campus.buildings.find(b=>b.boya)
const library=campus.buildings.find(b=>b.yanyuanLibrary)
const towerMesh=boyaGeometry(tower)
assert.equal(tiers.length,13)
assert.equal(tiers[12].y,32)
assert.ok(tiers.every(t=>t.edge>=tiers[0].edge*.9&&t.wall>=tiers[0].wall*.95))
towerMesh.computeBoundingBox()
close(towerMesh.boundingBox.max.y,tower.datum+37)
for(const key of ['position','normal','color','uv'])assert.ok(towerMesh.attributes[key].array.every(Number.isFinite))
const mat=new MeshBasicMaterial({side:DoubleSide})
const roofs=library.parts.filter(p=>p.rise).map(p=>{
 const mesh=new Mesh(roofGeometry(p,library.datum+p.wall,true),mat)
 p.surface=roofSurface(mesh,p,library)
 return mesh
})

// Use the rendered roofs here. The simpler height fallback in the data-only
// tests cannot catch a failure in the collision ray used by Explore.
{
 const x=20,z=125
 const floor=campus.support(x,z)
 assert.ok(Number.isFinite(floor)&&floor>28&&floor<42)
 assert.equal(campus.support(x,z),floor,'Repeat lookup uses the same height')
 const [a,b]=campus.clear(x,z)
 assert.ok(!campus.blocked(a,b),'Find open ground from the library roof')
 const controls=motion()
 const player={mode:'explore',x:60,z,yaw:-Math.PI/2,alt:55,flying:true,vy:0,lastFloor:0}
 controls.down(player,'w',0)
 tick(controls,player,campus,125)
 controls.up('w')
 close(player.x,x)
 controls.down(player,'f',1300)
 tick(controls,player,campus,200)
 close(player.alt,eye+floor)
 controls.down(player,'w',3500)
 tick(controls,player,campus,15)
 assert.ok(player.x<x-.1,'Keep moving after landing')
 console.log('Explore passed library flight, roof landing and continued movement')
}
const roofTriangles=roofs.reduce((n,{geometry:g})=>n+(g.index?.count??g.attributes.position.count)/3,0)
assert.ok(roofTriangles<=3500)
console.log('Library roof triangles',roofTriangles)

// The projected slopes must cover the footprint exactly once. Check that
// a vertical ray passes through the courtyard and the re-entrant corner.
for(const [poly,courts,area,opening] of [
 [[[0,0],[20,0],[20,6],[8,6],[8,16],[0,16]],[],200,[14,12]],
 [[[0,0],[20,0],[20,16],[0,16]],[[[6,6],[6,10],[14,10],[14,6]]],288,[10,8]]
]){
 const geo=roofGeometry({poly,courts,roof:'hipped',rise:5},10)
 const p=geo.attributes.position
 let sum=0
 for(let i=0;i<p.count;i+=3){
   const [a,b,c]=[0,1,2].map(k=>new Vector3().fromBufferAttribute(p,i+k))
   sum+=Math.abs(b.sub(a).cross(c.sub(a)).y)/2
 }
 assert.ok(Math.abs(sum-area)<.001)
 const mesh=new Mesh(geo,mat),[x,z]=opening
 const ray=new Raycaster(new Vector3(x,24,z),new Vector3(0,-1,0))
 assert.equal(ray.intersectObject(mesh).length,0)
 ray.ray.origin.set(1,24,2)
 assert.ok(ray.intersectObject(mesh).length)
 geo.dispose()
}
const gate=new Mesh(new BoxGeometry(18,7,2),new MeshBasicMaterial())
gate.position.set(84,4,122);gate.rotation.y=1.35
const targets=[...roofs,new Mesh(towerMesh,mat),gate]
const root=sceneIndex(targets)
const cast=new Raycaster()
let hits=0
function compare(origin,target){
 const a=new Vector3(...origin),b=new Vector3(...target)
 cast.set(a,b.sub(a).normalize())
 const old=cast.intersectObjects(targets,false)[0],hit=closest(root,cast.ray)
 assert.equal(hit?.object===old?.object,true,'Nearest building matches Three.js')
 if(!old)return
 hits++
 close(hit.distance,old.distance)
 assert.equal(closest(root,cast.ray,old.distance-.002),null)
 assert.ok(closest(root,cast.ray,old.distance+.002))
}
for(let i=0;i<35;i++){
 compare([5+i,65,90+i*2],[5+i,0,90+i*2])
 compare([111,2+i,122],[0,27,118+i*.4])
 compare([109,-5+i*1.6,-99],[152,2+i,-105])
 compare([152,12,-105],[92,2+i,-105])
}
assert.ok(hits>90)
assert.equal(surface(gate),surface(gate))
console.log('Boya silhouette, library geometry and 140 sightline checks passed')

// A preset should see past nearby roofs without changing the yaw.
const testHall={center:[0,0],datum:0,height:14,radius:26}
const neighbor=new Mesh(new BoxGeometry(44,22,15),mat)
neighbor.position.set(0,11,45)
const neighbors=sceneIndex([neighbor])
const view=inspectionView(neighbors,testHall,1.5,0,.17)
assert.ok(view.pitch>.17&&view.pitch<1)
assert.equal(view.yaw,0)
assert.equal(inspectionView(neighbors,testHall,1.5,Math.PI,.17).pitch,.17)
assert.ok(inspectionView(neighbors,testHall,.45,0,.17).dist>view.dist)
console.log('Building comparisons, underpasses and camera clearance passed')
