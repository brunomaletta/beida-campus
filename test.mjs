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


const module = await build({entryPoints:['src/geography.js'],bundle:true,write:false,format:'esm'})
const { geography } = await import('data:text/javascript;base64,'+Buffer.from(module.outputFiles[0].contents).toString('base64'))
for (const old of [false,true]) {
 const d=geography(old)
 assert.equal(d.buildings.length,old?25:54)
 assert.equal(d.buildings.filter(b=>b.levels).length,old?0:15)
 assert.equal(d.blocked(...d.start.slice(0,2)),false)
 assert.equal(d.blocked(9999,9999),true)
 for(const place of d.places) {
   assert.ok(Number.isFinite(place.top),place.name)
   const [x,z]=d.clear(...place.center)
   assert.equal(d.blocked(x,z),false,place.name)
 }
 for(const b of d.buildings) {
   for(const poly of b.rings){
     const [a,z]=poly[0]
     assert.ok(d.blocked(a,z),b.name)
     assert.equal(d.blocked(a,z,100),false,b.name)
   }
 }
 if(!old){
   assert.ok(d.blocked(4,209),'Jing Lake is water')
   assert.ok(!d.blocked(4,209,30),'Can fly above Jing Lake')
   assert.ok(!d.blocked(-238,-204),'Zhixing Bridge can be crossed')
   assert.ok(!d.blocked(-43,192),'Island is land')
   assert.ok(d.blocked(107,-151),'Library blocks walking')
 }else assert.ok(d.blocked(67,-200),'Swimming pool is water')
 console.log('Campus geometry and collision tests passed for '+d.name)
}

import { motion, eye, keyName } from './src/movement.js'
import { PerspectiveCamera, Vector3 } from 'three'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} == ${b}`)
const tick=(p,s,d,t)=>{for(let i=0;i<t;i++)p.update(s,d,1/100,32)}
assert.equal(keyName({code:'KeyD',key:'Process'}),'d')
assert.equal(keyName({code:'KeyD',key:'D'}),'d')
for(const old of [false,true]){
 const d=geography(old)
 const initial=()=>({mode:'explore',x:d.start[0],z:d.start[1],yaw:d.start[2],alt:eye,flying:false})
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
 assert.equal(d.entrances.length,old?2:4)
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
