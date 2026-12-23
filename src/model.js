import {facadeLimits,roofFrame} from './architecture.js'
import {localInstances} from './instances.js'
import {roofSurface,sceneIndex} from './sight.js'
import {eastLibrary,inPlaza} from './library.js'
import {roofGeometry,flatRoof} from './roofs.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ceramicTiles,terraceMap,skylight} from './roof-materials.js'
import {winterTrees,snowCoating} from './winter.js'
import {boyaGeometry} from './boya.js'
import {gatesModel} from './gates.js'
import * as T from 'three'
import {seeded,distance,inside,along} from './geography.js'
import {makeGround} from './ground.js'

function facade(style,hue){
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true})
 c.width=1024;c.height=512
 const lights=c.cloneNode(),mask=lights.getContext('2d',{willReadFrequently:true}),lit=seeded(7838+style*203)
 mask.fillStyle='#000';mask.fillRect(0,0,1024,512)
 // Keep every frame and grille opaque when the room lights are on.
 function trim(x,y,w,h){
   g.fillRect(x,y,w,h)
   mask.fillRect(x,y,w,h)
 }
 const [stone,band,frame,glass]=[
  ['#e3d7bd','#f6eed7','#e1dbc6','#416177'],
  ['#c47b5e','#f4dec0','#fff5de','#37566a'],
  ['#baafa2','#d8d1bf','#803e32','#3d596d'],
  ['#ae6b54','#c8916e','#faf0d7','#344e5b'],
  ['#eee4d4','#f7f0dc','#f9f4e3','#578397'],
  ['#999894','#c6bca7','#732d22','#354e58'],
  ['#e9e4d6','#cec8b8','#883a2a','#324b52'],
  ['#ced8d6','#e7edec','#e2edeb','#799ba1'],
  ['#d7cfbf','#e7e2d9','#f4f0e5','#45616c'],
  ['#c2b4a6','#d9ccae','#d8ac63','#41566c'],
  ['#e5decd','#dbd1bb','#792a21','#445563']
 ][style]
 g.fillStyle=hue||stone;g.fillRect(0,0,1024,512)
 const rand=seeded(344)
 if(style===5){
   for(let y=0;y<512;y+=6)for(let x=-9*(y%12===0);x<1024;x+=18){
     g.fillStyle=rand()<.5?'#433a321a':'#fffce912'
     g.fillRect(x,y,17,5)
   }
 }
 for(let j=0;j<2;j++){
  let y=j*256
  g.fillStyle=band;g.fillRect(0,y,1024,style===0?31:16)
  g.fillStyle='#44271342';g.fillRect(0,y+12,1024,9)
  for(let i=0;i<8;i++){
   let x=i*128,w=style===10?106:style===7?124:style===4?112:style===0?100:80
   x+=(128-w)/2
   let h=style===7?244:style===4?190:style>=5?171:143,v=y+(style===7?5:style===4?32:style>=5?39:56)
   g.fillStyle='#4e443d75';g.fillRect(x-5,v-4,w+10,h+12)
   g.fillStyle=frame;g.fillRect(x-2,v-2,w+4,h+6)
   let b=g.createLinearGradient(0,v,0,v+h)
   b.addColorStop(0,'#273947');b.addColorStop(.2,glass)
   b.addColorStop(1,rand()<.3?'#567586':'#819fa4')
   g.fillStyle=b;g.fillRect(x+2,v+4,w-4,h-2)
   if(style!==7&&rand()<.52){
    g.fillStyle=rand()<.5?'#e9d0b39c':'#c4c3b7a1'
    g.fillRect(x+3,v+4,w-6,rand()*h*.68)
   }
   if(lit()<.42){
     const gradient=mask.createLinearGradient(0,v,0,v+h)
     gradient.addColorStop(0,lit()<.5?'#ffefe2':'#ffe9bf')
     gradient.addColorStop(1,lit()<.5?'#84654a':'#bfad96')
     mask.fillStyle=gradient;mask.fillRect(x+2,v+4,w-4,h-2)
     mask.fillStyle='#000'
   }
   g.fillStyle=frame;trim(x,v+h*.29,w,4);trim(x+w/2-1,v,3,h)
   g.fillStyle=band;g.fillRect(x-5,v+h+3,w+10,6)
   if(style===10){
     g.fillStyle='#70291e'
     for(let k=1;k<8;k++)trim(x+w*k/8-1,v,2.3,h)
     for(let k=1;k<9;k++)trim(x,v+h*k/9,w,2.6)
     trim(x-5,v+h-18,w+10,21)
     trim(x-5,v-7,w+10,8)
     trim(x-5,v,5,h);trim(x+w,v,5,h)
   }
   if(style===5||style===6){
     g.fillStyle=frame
     for(const r of [.25,.75])trim(x+w*r-1.5,v,3,h)
     trim(x,v+h*.77,w,3)
   }
   if(style===1||style===3){
     g.fillStyle='#79554c';g.fillRect(x-6,v+h+10,w+12,5)
     for(let k=0;k<w;k+=9)trim(x+k,v+h-10,2,22)
     trim(x-4,v+h-11,w+8,3)
   }
  }
 }
 const texture=canvas=>{
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
   return tex
 }
 return {map:texture(c),emissiveMap:texture(lights)}
}
function batch(scene,geo,mat,shadows=true){
 const rows=[]
 const add=(x,y,z,w,h,l,color,angle=0,tilt=0)=>{
  rows.push([x,y,z,w,h,l,color,angle,tilt])
 }
 const done=paletteKeys=>{
   const tmp=new T.Object3D(),color=new T.Color()
   const group=localInstances(scene,geo,mat,rows,r=>[r[0],r[2]],(mesh,i,row,index)=>{
     const [x,y,z,w,h,l,tint,a,b]=row
     tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.set(0,-a,b,'YXZ')
     tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,color.set(tint))
     if(paletteKeys)(mesh.userData.palette??=[]).push(paletteKeys[index])
   },shadows)
   rows.length=0
   return group
 }
 return {add,done}
}
function paintLabel(scene,name,x,y,z,width,angle,background='#973d2b',ink='#fff1cb'){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=80
 const g=canvas.getContext('2d',{willReadFrequently:true})
 g.fillStyle=background;g.fillRect(0,0,512,80)
 g.font='bold 42px sans-serif';g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
 g.fillText(name,256,41,476)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const sign=new T.Mesh(new T.PlaneGeometry(width,width*.156),new T.MeshLambertMaterial({map:tex}))
 sign.position.set(x,y,z);sign.rotation.y=-angle;scene.add(sign)
}

export function model(d,scene){
 const rand=seeded(575)
 const ground=makeGround(d,scene)
 const winter={value:0}
 const masonry=snowCoating(new T.MeshLambertMaterial(),winter), foliage=new T.MeshLambertMaterial({flatShading:true}), lamps=new T.MeshLambertMaterial({color:0xffefb4})
 const blocks=batch(scene,new T.BoxGeometry(),masonry), light=batch(scene,new T.BoxGeometry(),lamps,false)
 const box=blocks.add
 const trunks=batch(scene,new T.CylinderGeometry(.6,1,1,5),masonry,false)
 const bare=winterTrees(scene)
 const tips=batch(scene,new T.ConeGeometry(1,1,8),new T.MeshLambertMaterial(),false)
 const crowns=batch(scene,new T.IcosahedronGeometry(1,0),foliage)
 const pines=batch(scene,new T.ConeGeometry(1,1,8),foliage)
 const materials=[],walls=new Map()
 function wallMaterial(style,hue){
   const key=style+':'+(hue||'')
   if(!walls.has(key)){
     const material=new T.MeshLambertMaterial({...facade(style,hue),side:T.DoubleSide})
     materials.push(material);walls.set(key,material)
   }
   return walls.get(key)
 }
 const targets=[]
 gatesModel(d,scene,box,light.add,targets)
 function nearGate(x,z){
   return d.entrances.some(g=>{
    const [l,r]=g.local(x,z)
    return Math.abs(l)<g.width+1&&r>=-8&&r<g.approach+6
   })
 }
 const tileMat=snowCoating(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),winter)
 const courses=d.isMain?snowCoating(ceramicTiles(),winter):null
 const glazing=d.isMain?snowCoating(skylight(),winter):null
 const terrace=snowCoating(new T.MeshLambertMaterial({map:terraceMap(),vertexColors:true,side:T.DoubleSide}),winter)
 // Submit roofs and walls of matching wings in one draw per finish. Keep
 // each roof's own triangles for floor heights and the picking index.
 const batches=new Map(),limits=facadeLimits(d.buildings)
 function addSurface(geo,mat,b){
   const mesh=new T.Mesh(geo,mat)
   mesh.userData.place=b;targets.push(mesh)
   if(!batches.has(b))batches.set(b,new Map())
   const finishes=batches.get(b)
   if(!finishes.has(mat))finishes.set(mat,[])
   finishes.get(mat).push(mesh)
   return mesh
 }
 function structure(b,volume){
   const p=volume.poly,isLib=b.yanyuanLibrary
   const highHall=d.isNew&&[28,51].includes(b.number)
   const arena=volume.roof==='arena'
   const traditional=volume.roof&&!['flat','glass','arch','canopy'].includes(volume.roof)&&!arena
   const hue=volume.wallColor||b.wallColor
   const treatment={brick:5,light:4,apartment:8,warm:9,colonnade:6,gallery:5,glass:7,red:3,court:10}[volume.facade]
   const style=treatment??(arena?4:hue==='grey'?2:hue==='#fff0b8'?0:hue?3:isLib?0:d.isOld?(b.name==='Library'?0:3):
     b.dorm?(d.isNew?0:1):traditional?(b.center[1]<40?3:2):highHall?0:b.kind==='office'?4:0)
   const eaves=b.datum+volume.wall,rise=volume.rise
   const floors=isLib?(volume.min?1:4):volume.levels
   const color=volume.roofColor||b.roofColor
   const roof=color?new T.Color(color).getHex():traditional?0x545b60:d.isOld?0x874431:0xaaa9a1
   if(rise>0){
     const cap=roofGeometry(volume,eaves,isLib)
     const mesh=addSurface(cap,volume.roof==='dome'?glazing:cap.attributes.uv?courses:tileMat,b)
     volume.surface=roofSurface(mesh,volume,b)
   }
   if(volume.open){
     const h=eaves,pavilion=volume.roof==='tiered'
     for(const {x,z,r,a} of b.posts){
       const y=d.ground(x,z),w=2*r
       box(x,(h+y)/2,z,w,h-y,w,pavilion?0x9a3729:0xdcdedb,a)
       box(x,y+.18,z,w+.22,.36,w+.22,0x91887b,a)
       if(pavilion){
         box(x,h-.52,z,.82,.25,.82,0x1e5d58,a)
         box(x,h-.72,z,.62,.14,.62,0xcfaa6f,a)
       }
     }
     const f=roofFrame(p)
     for(const sign of [-1,1]){
       const off=sign*(f.d/2-(pavilion?.8:.42))
       box(f.x-Math.sin(f.a)*off,h-.27,f.z+Math.cos(f.a)*off,f.w,pavilion?.46:.19,.3,pavilion?0x8e362a:0xc8cdcc,f.a)
     }
     return
   }
   if(volume.wall-volume.min<=.01)return
   const wall=[],uv=[]
   const courts=volume.courts||[]
   for(const ring of [p,...courts]){
     const tops=limits.get(ring)
     for(let i=0;i<ring.length;i++){
       const top=tops?.[i]??volume.wall,wallHeight=top-volume.min
       if(wallHeight<=.01)continue
       const h=b.datum+top,floor=Math.max(wallHeight/floors,2.35)
       const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],len=Math.hypot(u-x,v-z)
       if(len<.02)continue
       const a=Math.atan2(v-z,u-x),mx=(u+x)/2,mz=(z+v)/2
       const co=Math.cos(a),si=Math.sin(a),nx=si,nz=-co
       const bottom=volume.min?b.datum+volume.min:Math.min(d.ground(x,z),d.ground(u,v),b.datum)-.5,tiles=Math.max(1,Math.round(len/(style===4?2.65:3.33)))
       const l=tiles/8,t=(h-bottom)/(floor*2)
       wall.push(x,bottom,z,x,h,z,u,h,v, x,bottom,z,u,h,v,u,bottom,v)
       uv.push(l,1-t,l,1,0,1, l,1-t,0,1,0,1-t)
       if(traditional){
         // Keep beams under the tile drip line. A shallow shadow at the
         // lintel and a second timber course keep the eaves legible on foot.
         const lacquer=volume.facade==='gallery'||volume.facade==='colonnade'||b.entry
         const slate=volume.roofColor==='grey'||lacquer
         box(mx,h-.32,mz,len+.17,.4,.46,lacquer?0x7a3024:0x756459,a)
         box(mx,h-.075,mz,len+.24,.19,.69,slate?0x50585d:roof,a)
         if(lacquer&&len>4){
           box(mx,h-.52,mz,len+.17,.11,.58,0x335c54,a)
           box(mx,h-.61,mz,len+.13,.06,.52,0xc9985f,a)
         }
       }else if(rise){
         box(mx,h+.085,mz,len+.16,.39,.29,0xc9c6bc,a)
       }
       if(b.entry){
         box(mx,b.datum+.49,mz,len+.18,.98,.46,0xa19989,a)
         if(len>7){
           for(let j=0;j<=tiles;j+=2){
             const off=len*j/tiles
             box(x+off*co+nx*.1,h-wallHeight*.5,z+off*si+nz*.1,.17,wallHeight,.26,0x762d24,a)
           }
         }
       }
       if(!volume.min&&!b.entry)box(mx,(b.datum+bottom)/2+.4,mz,len+.12,b.datum-bottom+.84,.41,0xa29887,a)
       if(floors>1&&(style===0||style===4||style===2))box(mx,h-floor*.97,mz,len+.2,.33,.58,0xeee6d6,a)
       // The Machikou renovation photos show tall projecting masonry
       // fins on Computer Science and the white lecture hall. Align them
       // with the window bays so they do not cut across the glass.
       if(volume.piers&&len>9){
         const white=volume.facade==='light',tint=white?0xe3e6e6:0xa2a2a5
         for(let j=0;j<=tiles;j++){
           const t=j*len/tiles
           box(x+co*t+nx*.31,h-wallHeight*.5,z+si*t+nz*.31,white?.49:.73,wallHeight,.85,tint,a)
         }
         box(mx+nx*.43,h-.19,mz+nz*.43,len+.92,.62,1.16,0xe5e5e2,a)
       }
       if(volume.screens&&len>20&&Math.abs(nz)>.8){
         for(let j=1;j<tiles;j+=3){
           const t=j*len/tiles,px=x+co*t,pz=z+si*t
           box(px+nx*.15,h-wallHeight*.5,pz+nz*.15,1.58,wallHeight,.53,0x54575e,a)
           for(let k=1;k<floors;k++){
             box(px+nx*.61,h-k*floor+.5,pz+nz*.61,1.85,1.02,1.16,0x424650,a)
             box(px+nx*1.18,h-k*floor+1,pz+nz*1.18,1.9,.075,.13,0x8d9598,a)
           }
         }
       }
       if(volume.facade==='glass'){
         const bays=Math.ceil(len/1.65)
         for(let k=0;k<bays;k++){
           box(x+k*len/bays*co,h-wallHeight/2,z+k*len/bays*si,.09,wallHeight,.14,0xdce6e6,a)
         }
       }
       if((volume.facade==='colonnade'||volume.facade==='gallery')&&len>7){
         const wide=volume.facade==='colonnade',depth=wide?.8:.51
         const count=Math.max(2,Math.round(len/(wide?5.1:4)))
         for(let j=0;j<=count;j++){
           const t=.45+j*(len-.9)/count
           const px=x+co*t+nx*depth,pz=z+si*t+nz*depth
           if(b.doors.some(q=>Math.hypot(q.x-px,q.z-pz)<q.width*.5+.4))continue
           const w=wide?.48:.32
           box(px,h-wallHeight/2,pz,w,wallHeight,w,0x903528,a)
           box(px,h-wallHeight+.33,pz,w+.21,.66,w+.21,0xbeb7a9,a)
           box(px,h-.53,pz,w+.44,.3,w+.48,0x30594f,a)
         }
         box(mx+nx*depth,h-.32,mz+nz*depth,len,.43,.7,0x295b54,a)
         box(mx+nx*depth,h-.49,mz+nz*depth,len,.074,.74,0xd9ad68,a)
       }
       // Deep apartment balcony bands on the long elevations. Use shared
       // boxes for the ledges and white partitions, never one mesh per rail.
       if(volume.balcony&&len>23&&(style===8?nz>.75:Math.abs(nz)>.75)){
         const count=Math.round(len/3.33)
         for(let j=1;j<floors;j++){
           const y=h-j*floor
           box(mx+nx*.64,y,mz+nz*.64,len,.16,1.32,0xe3dfd4,a)
           box(mx+nx*1.24,y+.51,mz+nz*1.24,len,.93,.14,0xb8b8b2,a)
           box(mx+nx*1.24,y+1,mz+nz*1.24,len,.11,.18,0xf6f3e9,a)
         }
         for(let j=0;j<=count;j+=2){
           const t=Math.max(.08,Math.min(len-.08,j*len/count))
           box(x+co*t+nx*.62,h-(wallHeight-floor)/2,z+si*t+nz*.62,.19,wallHeight-floor,1.32,0xe5e1d8,a)
         }
       }
       if(arena&&len>5){
         const count=Math.max(1,Math.round(len/7.7))
         for(let k=0;k<count;k++){
           const t=k*len/count
           box(x+t*co+nx*.64,h-wallHeight*.5,z+t*si+nz*.64,1.22,wallHeight,1.48,0xc1bbb0,a)
         }
         for(const level of [0,1,3]){
           box(mx+nx*.61,h-.75-level*floor,mz+nz*.61,len+1.1,1.55,1.56,0xd2ccbe,a)
         }
       }
       if(highHall&&len>5){
         for(let j=0;j<len-1;j+=4.3){
           const w=x+j*co+nx*.4,q=z+j*si+nz*.4
           box(w,h-wallHeight*.5,q,.83,wallHeight-.28,.97,0xf9f0db,a)
           box(w,h-1.2,q,1.12,.6,1.26,0xe9dfc7,a)
         }
       }
     }
   }
   if(wall.length){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(wall,3))
     geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
     addSurface(geo,wallMaterial(style,hue||(b.dorm&&d.isNew?'#e0ded3':null)),b)
   }
   if(!rise)addSurface(flatRoof(volume,eaves,roof,limits),terrace,b)
 }
 for(const b of d.buildings){
   if(b.boya){addSurface(boyaGeometry(b),courses,b);continue}
   for(const part of b.solids)structure(b,part)
   if(b.entry){
     const {pos,angle,sides,door}=b.entry
     const part=(u,v,r,w,height,depth,color)=>{
       const [x,z]=pos(u,r)
       box(x,b.datum+v,z,w,height,depth,color,angle)
     }
     for(const dir of [-1,1]){
       const len=sides[dir>0?1:0]-1.7,u=dir*(1.7+len*.5)
       part(u,.71,0,len,1.88,.42,0xb7ac98)
       part(u,1.7,0,len,.18,.6,0x555f61)
       part(u,1.83,0,len,.09,.48,0x7b8485)
       for(let j=0;j<=2;j++)part(dir*(1.7+len*j/2),.86,0,.38,2.03,.57,0xddd0b7)
       part(dir*1.71,1.42,0,.42,3.06,.66,0x8b2f23)
       part(dir*1.71,.22,0,.61,.45,.76,0x9e978c)
       part(dir*1.71,2.69,0,.83,.28,.94,0x365f56)
     }
     part(0,2.92,0,4.21,.39,.62,0x802e24)
     part(0,3.05,0,4.21,.15,2.04,0x653325)
     part(0,2.97,0,4.24,.07,1.75,0xc7a261)
     for(let j=-6;j<=6;j++)part(j*.32,2.93,0,.12,.095,1.96,0x752e23)
     const poly=[pos(-2.05,1),pos(2.05,1),pos(2.05,-1),pos(-2.05,-1)]
     addSurface(roofGeometry({poly,roof:'gabled',rise:1.04,facade:'gallery'},b.datum+3.06),courses,b)
     // A glazed timber entrance faces into the court.
     const r=door
     part(0,1.94,r+.24,3.3,4,.53,0x76281f)
     for(const dir of [-1,1]){
       part(dir*.73,2.13,r+.54,1.27,2.17,.08,0x434949)
       for(const q of [-1,0,1])part(dir*.73+q*.32,2.13,r+.6,.049,2.17,.08,0x8d3a29)
       part(dir*.73,2.34,r+.59,1.27,.12,.1,0x8d3a29)
     }
   }
   if(b.posts||b.entry)continue
   for(const door of b.doors){
     if(b.yanyuanLibrary&&inPlaza(door.x,door.z))continue
     doorFrame(box,b,d,door)
   }
   if(b.yanyuanLibrary)eastLibrary(b,scene,box,light.add,targets)
 }
 for(const finishes of batches.values())for(const [material,meshes] of finishes){
   const mesh=meshes.length===1?meshes[0]:new T.Mesh(mergeGeometries(meshes.map(m=>m.geometry)),material)
   mesh.castShadow=mesh.receiveShadow=true
   scene.add(mesh)
 }
 batches.clear()
 if(d.isNew){
   // Computer Science has a pale two-storey stone entrance surround.
   const cs=d.buildings.find(b=>b.id===1013065616)
   for(const side of [-1,1]){
     box(326+side*5.5,cs.datum+4.35,-32.3,1.32,8.7,2.55,0xe5e5e5)
     box(326+side*4.3,cs.datum+4,-32.8,.36,8,1.81,0xc4c7c9)
   }
   box(326,cs.datum+8.56,-32.3,12.32,1.23,2.56,0xf2f1ee)
   box(326,cs.datum+3.84,-32.14,8.4,7.67,.58,0x365363)
   for(let j=-3;j<=3;j++)box(326+1.35*j,cs.datum+3.84,-31.81,.09,7.7,.13,0x929599)
   box(326,cs.datum+3.96,-31.35,9.25,.28,2.5,0xc4c7c9)
   // Xinyuan Dining Hall. PKU describes an atrium with a new skylight.
   // Its exact dimensions and the glass corner spans are estimates.
   const hall=d.buildings.find(b=>b.id===1013065599)
   const base=hall.datum,x=hall.center[0],z=-261.43
   const stone=0xd5d5d2,glass=0x374951
   box(x,hall.top+.16,-291,18,.35,15,0x7695a4)
   for(let j=-4;j<=4;j++)box(x+j*2.2,hall.top+.4,-291,.19,.15,15,0xd3d6d6)
   for(let j=-3;j<=3;j++)box(x,hall.top+.4,-291+j*2.48,18,.17,.19,0xd3d6d6)
   box(x,base+5.06,z,54.4,10.16,.45,stone)
   box(x,base+7.31,z+.28,52,4.04,.29,glass)
   for(let j=-16;j<=16;j++){
     box(x+j*1.59,base+7.36,z+.64,.65,4.25,.98,stone)
     box(x+j*1.59+.79,base+7.36,z+.43,.05,4.05,.14,0x819093)
   }
   box(x,base+2.5,z+.36,52,4.09,.35,glass)
   for(let j=-16;j<=16;j++)box(x+j*1.6,base+2.46,z+.64,.13,4.13,.17,stone)
   for(let j=-4;j<=4;j++)box(x+j*6.4,base+2.4,z+.7,.79,4.78,.93,stone)
   box(x,base+4.73,z+1.6,54.4,.69,3.75,stone)
   box(x,base+4.56,z+3.2,22,.46,6.77,0x757774)
   box(x,base+4.89,z+3.2,22.4,.22,6.94,stone)
   // Glazing wraps around the south corners under a projecting roof.
   for(const sign of [-1,1]){
     const u=x+sign*21.1
     box(u,base+5.12,z+1.21,10.7,9.31,.32,glass)
     box(x+sign*27.55,base+5.12,z-4.65,.4,9.35,11.74,glass)
     for(let k=0;k<8;k++){
       box(u+1.48*(k-3.5),base+5.12,z+1.42,.11,9.3,.16,0x849496)
       box(x+sign*27.79,base+5.12,z-1.56*k,.16,9.3,.11,0x849496)
     }
     box(u,base+9.92,z+1.2,12.6,.81,3.5,stone)
     box(x+sign*27.55,base+9.92,z-4.2,3.5,.81,14.3,stone)
   }
   for(const side of [-1,1]){
     const u=x+side*3.2
     box(u,base+1.6,z+.9,4.9,3.3,.21,0x2e454e)
     for(let j=-2;j<=2;j++)box(u+j*1.2,base+1.6,z+1.06,.09,3.3,.11,0xa9b4b3)
     for(const y of [.1,2.63,3.23])box(u,base+y,z+1.06,4.9,.11,.12,0xb4bdbc)
     for(const j of [-1,1])box(u+j*.14,base+1.31,z+1.22,.045,.91,.07,0xd5dada)
   }
   paintLabel(scene,'馨园食堂  |  Xinyuan Dining Hall',x,base+5.11,z+6.73,8.52,0,'#d6d5d0','#252d36')
   // Portico on the south-facing concave side of the library.
   const y=d.ground(107,-133),h=d.buildings[28].top
   box(107,y+4,-136,24,8,2.6,0x375166)
   for(let j=-5;j<=5;j++)box(107+2*j,y+4,-134.5,.13,8,.3,0xe7ddc2)
   for(let j=1;j<=2;j++)box(107,y+j*3.4,-134.5,24,.23,.4,0xbaad90)
   box(107,y+3.8,-131.9,18,.48,6.2,0xd5be91)
   for(let i=0;i<8;i++){
     let x=94.4+3.6*i
     box(x,(y+h)/2,-131.5,1.05,h-y,1.3,0xfaf0dc)
     box(x,h-1.8,-131.5,1.65,1.35,1.75,0xfbf2e1)
   }
   box(107,h-.1,-133.1,30,1.7,8.7,0xf8ecd3)
   box(107,h+1,-133,30.4,.54,9.1,0xd9d4bc)
   for(let k=0;k<5;k++)box(107,y+.08+k*.13,-126-k,30,.19,1.3,0xc6bba7)
   paintLabel(scene,'北京大学图书馆',107,h-.04,-128.68,11,0)
 }
 // Mapped crossings, lighting, street furniture and roofs over the benches.
 for(const r of d.roads){
  for(let i=1;i<r.path.length;i++){
   const [x,z]=r.path[i-1],[u,v]=r.path[i],a=Math.atan2(v-z,u-x),l=distance([x,z],[u,v])
   const co=Math.cos(a),si=Math.sin(a)
   if(r.bridge){
     for(const sign of [-1,1]){
       let dx=-si*r.width*.49*sign,dz=co*r.width*.49*sign
       for(let t=0;t<l;t+=2.8){
        const px=x+t*co+dx,pz=z+t*si+dz
        box(px,d.ground(px,pz)+.5,pz,.24,1.1,.24,0xebdfc1,a)
       }
       const mx=(u+x)/2+dx,mz=(v+z)/2+dz
       box(mx,d.ground(mx,mz)+1,mz,l,.2,.23,0xdccfb4,a)
     }
   }
   if(r.width<5||r.bridge)continue
   for(let j=9;j<l-4;j+=31){
    const px=x+co*j-si*(r.width/2+.68),pz=z+si*j+co*(r.width/2+.68),y=d.ground(px,pz)
    if(nearGate(px,pz)||d.isMain&&inPlaza(px,pz))continue
    box(px,y+2.65,pz,.15,5.3,.15,0x4a5454,a)
    box(px+si*.55,y+5.35,pz-co*.55,.29,.15,1.32,0x455159,a)
    light.add(px+si*.93,y+5.22,pz-co*.93,.34,.18,.78,0xffe4ad,a)
    if(rand()>.46)continue
    box(px+co*2,y+.5,pz+si*2,2.2,.16,.6,0x965737,a)
    for(let s of [1.2,2.8])box(px+co*s,y+.23,pz+si*s,.09,.45,.56,0x4a4742,a)
    box(px+2*co-si*.27,y+.86,pz+2*si+co*.27,2.2,.38,.1,0xb2734d,a)
   }
  }
 }
 const autumn=[0x788536,0x637942,0x486b3b,0x889544,0xd69433,0xf4bd38,0xc35e26,0xeca439,0xa3a838,0xab502d]
 const summer=[0x4b803e,0x367347,0x57893a,0x588937,0x86a942,0x86a748,0x47753b,0x578536,0x839f3a,0x3f7946]
 const spring=[0x79ad54,0x549047,0x84ac54,0x91b854,0xdccdae,0xe7aaad,0xe8bab1,0xa3bd50,0x81a543,0x65913c]
 const keys=[]
 function tree(x,z,h,far=false){
   if(nearGate(x,z)||d.isMain&&inPlaza(x,z))return
   if(d.isMain&&(Math.hypot(x-152.22,z+104.72)<9.5||
     x>94&&x<151&&Math.abs(z+97.64+(x-95.76)*.125)<4))return
   const y=d.ground(x,z),w=h*(.255+rand()*.142),pine=rand()<.18,k=Math.floor(rand()*10)
   trunks.add(x,y+h*.29,z,h*.026,h*.59,h*.026,0x664d37)
   if(pine){
     tips.add(x,y+h*.88,z,w*.50,h*.50,w*.49,0xe9f3f9)
     tips.add(x,y+h*.72,z,w*.71,h*.42,w*.71,0xe1edf6)
     pines.add(x,y+h*.61,z,w*.8,h*.85,w*.8,rand()<.5?0x2b5844:0x38674b)
     if(!far)pines.add(x,y+h*.77,z,w*.61,h*.68,w*.61,0x477748)
   }else{
     const spread=Math.min(h,w*3.27)
     bare.add(x,y,z,spread,h)
     let n=far?1:3
     for(let i=0;i<n;i++){
       const r=i===0?1:.72,off=i?i===1?.5:-.5:0
       crowns.add(x+off*w,y+h*(i?.59:.718),z+(i?rand()-.5:0)*w,w*r,h*.34*r,w*r,autumn[k],rand()*6,rand()*.4)
       keys.push(k)
     }
   }
 }
 for(const p of d.nature.trees){
   if(d.isNew&&Math.abs(p[0]-37.53)<12&&p[1]<-249&&p[1]>-262)continue
   if(d.isNew && Math.abs(p[0]-107)<11 && p[1]<-93 && p[1]>-139)continue
   tree(...p)
 }
 const roads=d.roads.map(r=>{
   const xs=r.path.map(q=>q[0]),zs=r.path.map(q=>q[1]),w=r.width*.5+2
   return {path:r.path,w,x1:Math.min(...xs)-w,x2:Math.max(...xs)+w,z1:Math.min(...zs)-w,z2:Math.max(...zs)+w}
 })
 for(let i=0;i<2600;i++){
   const x=(rand()-.5)*d.size,z=(rand()-.5)*d.size
   if(!inside(x,z,d.edge)&&!roads.some(r=>x>r.x1&&x<r.x2&&z>r.z1&&z<r.z2&&along(x,z,r.path,r.w)))tree(x,z,7+rand()*11,true)
 }
 const canopy=crowns.done(keys),caps=tips.done()
 bare.done()
 blocks.done();light.done();trunks.done();pines.done()
 let current
 function season(key){
   if(key===current)return
   current=key
   const frozen=key==='winter'
   d.freeze(frozen)
   winter.value=frozen?1:0
   bare.visible(frozen);caps.visible=frozen
   ground.rim.material.color.set(frozen?0xd4dce2:0x9bae7a)
   canopy.visible=!frozen
   ground.winter.value=winter.value
   ground.mat.color.set({spring:0xf0ffe9,summer:0xe5ffe5,autumn:0xfff3dd,winter:0xffffff}[key])
   if(frozen)return
   const colors={spring,summer,autumn}[key]
   const col=new T.Color()
   for(const mesh of canopy.children){
     mesh.userData.palette.forEach((k,i)=>mesh.setColorAt(i,col.set(colors[k])))
     mesh.instanceColor.needsUpdate=true
   }
 }
 return {index:sceneIndex(targets),targets,season,materials,lamps,updateTrees:bare.update,ground:ground.plane}
}

function doorFrame(box,b,d,door){
 const {x,z,angle,nx,nz,width:w}=door,ground=d.ground(x,z)
 const h=Math.min(2.86,b.base.wall*.78)
 function panel(u,y,v,width,height,depth,color){
   box(x+nx*v-nz*u,ground+y,z+nz*v+nx*u,width,height,depth,color,angle)
 }
 const stone=0xbcb6a6,frame=0x41494a
 panel(0,h*.5,.17,w+.4,h+.25,.47,stone)
 panel(0,h*.5,.43,w,h,.11,frame)
 for(const sign of [-1,1]){
   panel(w*.25*sign,h*.49,.5,w*.5-.12,h-.23,.05,0x466171)
   panel(sign*.145,1.14,.58,.046,.68,.075,0xd8c594)
 }
 panel(0,h*.79,.54,w,.09,.08,frame)
 panel(0,h+.18,.42,w+.78,.2,1.02,stone)
 panel(0,.055,.68,w+.61,.11,1.38,stone)
}
