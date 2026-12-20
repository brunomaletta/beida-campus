import {gatesModel} from './gates.js'
import * as T from 'three'
import {seeded,clamp,distance,inside,along} from './geography.js'
import {makeGround} from './ground.js'

function facade(style){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=1024;c.height=512
 const lights=c.cloneNode(),mask=lights.getContext('2d'),lit=seeded(7838+style*203)
 mask.fillStyle='#000';mask.fillRect(0,0,1024,512)
 const [stone,band,frame,glass]=[
  ['#e3d7bd','#f6eed7','#e1dbc6','#416177'],
  ['#c47b5e','#f4dec0','#fff5de','#37566a'],
  ['#baafa2','#d8d1bf','#803e32','#3d596d'],
  ['#ae6b54','#c8916e','#faf0d7','#344e5b'],
  ['#eee4d4','#f7f0dc','#f9f4e3','#578397']
 ][style]
 g.fillStyle=stone;g.fillRect(0,0,1024,512)
 const rand=seeded(344)
 for(let j=0;j<2;j++){
  let y=j*256
  g.fillStyle=band;g.fillRect(0,y,1024,style===0?31:16)
  g.fillStyle='#44271342';g.fillRect(0,y+12,1024,9)
  for(let i=0;i<8;i++){
   let x=i*128,w=style===4?112:style===0?100:80
   x+=(128-w)/2
   let h=style===4?190:143,v=y+(style===4?32:56)
   g.fillStyle='#4e443d75';g.fillRect(x-5,v-4,w+10,h+12)
   g.fillStyle=frame;g.fillRect(x-2,v-2,w+4,h+6)
   let b=g.createLinearGradient(0,v,0,v+h)
   b.addColorStop(0,'#273947');b.addColorStop(.2,glass)
   b.addColorStop(1,rand()<.3?'#567586':'#819fa4')
   g.fillStyle=b;g.fillRect(x+2,v+4,w-4,h-2)
   if(rand()<.52){
    g.fillStyle=rand()<.5?'#e9d0b39c':'#c4c3b7a1'
    g.fillRect(x+3,v+4,w-6,rand()*h*.68)
   }
   if(lit()<.42){
     const gradient=mask.createLinearGradient(0,v,0,v+h)
     gradient.addColorStop(0,lit()<.5?'#ffefe2':'#ffe9bf')
     gradient.addColorStop(1,lit()<.5?'#84654a':'#bfad96')
     mask.fillStyle=gradient;mask.fillRect(x+2,v+4,w-4,h-2)
     mask.fillStyle='#000';mask.fillRect(x,v+h*.29,w,4);mask.fillRect(x+w/2-1,v,3,h)
   }
   g.fillStyle=frame;g.fillRect(x,v+h*.29,w,4);g.fillRect(x+w/2-1,v,3,h)
   g.fillStyle=band;g.fillRect(x-5,v+h+3,w+10,6)
   if(style===1||style===3){
     g.fillStyle='#79554c';g.fillRect(x-6,v+h+10,w+12,5)
     for(let k=0;k<w;k+=9)g.fillRect(x+k,v+h-10,2,22)
     g.fillRect(x-4,v+h-11,w+8,3)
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
 const done=()=>{
   if(!rows.length)return
   const mesh=new T.InstancedMesh(geo,mat,rows.length),tmp=new T.Object3D()
   rows.forEach(([x,y,z,w,h,l,color,a,b],i)=>{
    tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.set(0,-a,b,'YXZ')
    tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,new T.Color(color))
   })
   mesh.castShadow=shadows;mesh.receiveShadow=true;scene.add(mesh)
   rows.length=0
   return mesh
 }
 return {add,done}
}
function paintLabel(scene,name,x,y,z,width,angle){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=80
 const g=canvas.getContext('2d')
 g.fillStyle='#973d2b';g.fillRect(0,0,512,80)
 g.font='bold 42px sans-serif';g.fillStyle='#fff1cb';g.textAlign='center';g.textBaseline='middle'
 g.fillText(name,256,41,476)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const sign=new T.Mesh(new T.PlaneGeometry(width,width*.156),new T.MeshLambertMaterial({map:tex}))
 sign.position.set(x,y,z);sign.rotation.y=-angle;scene.add(sign)
}

export function model(d,scene){
 const rand=seeded(575)
 const ground=makeGround(d,scene)
 const masonry=new T.MeshLambertMaterial(), foliage=new T.MeshLambertMaterial({flatShading:true}), lamps=new T.MeshLambertMaterial({color:0xffefb4})
 const blocks=batch(scene,new T.BoxGeometry(),masonry), light=batch(scene,new T.BoxGeometry(),lamps,false)
 const box=blocks.add
 const trunks=batch(scene,new T.CylinderGeometry(.6,1,1,5),masonry,false)
 const crowns=batch(scene,new T.IcosahedronGeometry(1,0),foliage)
 const pines=batch(scene,new T.ConeGeometry(1,1,8),foliage)
 const materials=[0,1,2,3,4].map((style)=>new T.MeshLambertMaterial({...facade(style),side:T.DoubleSide}))
 const targets=[]
 gatesModel(d,scene,box,light.add,targets)
 function nearGate(x,z){
   return d.entrances.some(g=>{
    const [l,r]=g.local(x,z)
    return Math.abs(l)<g.width+1&&r>=-8&&r<g.approach+6
   })
 }
 const roofMat=new Map()
 function structure(b,p,annex){
   const idx=b.number, vintage=d.isOld
   const isLib=b.name==='Library',isArch=!vintage&&[27,28,51].includes(idx)
   const style=b.dorm?(vintage?3:idx%3===1?2:1):vintage?(isLib?0:3):isArch?0:[34,33,42,50,44,48].includes(idx)?2:idx%2===0?4:0
   const h=b.top-(annex?b.height*.19:0), floors=b.floors, floor=(b.height-.8)/floors
   const roof=style===3?0x874431:style===1?0x8d5449:style===2?0x59626b:0xaeaaa0
   const wall=[],uv=[],pts=p.map(([x,z])=>new T.Vector2(x,z))
   let longest=0,entry
   for(let i=0;i<p.length;i++){
     const [x,z]=p[i],[u,v]=p[(i+1)%p.length],len=Math.hypot(u-x,v-z)
     if(len<.02)continue
     const a=Math.atan2(v-z,u-x),mx=(u+x)/2,mz=(z+v)/2
     const co=Math.cos(a),si=Math.sin(a),nx=si,nz=-co
     const bottom=Math.min(d.ground(x,z),d.ground(u,v),h-b.height)-.5,tiles=Math.max(1,Math.round(len/(style===4?2.65:3.33)))
     const l=tiles/8,t=(h-bottom)/(floor*2)
     wall.push(x,bottom,z,x,h,z,u,h,v, x,bottom,z,u,h,v,u,bottom,v)
     uv.push(l,1-t,l,1,0,1, l,1-t,0,1,0,1-t)
     box(mx,h-.12,mz,len+.3,.54,.67,0xf4ebd5,a)
     box(mx,h+.28,mz,len+.4,.32,.41,0xe2d7be,a)
     box(mx,(h-b.height+bottom)/2+.44,mz,len+.12,h-b.height-bottom+.93,.41,0xa29887,a)
     if(style===0||style===4||style===2)box(mx,h-floor*.97,mz,len+.2,.33,.58,0xeee6d6,a)
     if(isArch&&len>5){
       for(let j=0;j<len-1;j+=4.3){
         const w=x+j*co+nx*.4,q=z+j*si+nz*.4
         box(w,h-b.height*.5,q,.83,b.height-.28,.97,0xf9f0db,a)
         box(w,h-1.2,q,1.12,.6,1.26,0xe9dfc7,a)
       }
     }
     const score=len*(.72+.26*nz)
     if(score>longest&&len>6){entry={mx,mz,a,nx,nz,len};longest=score}
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(wall,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
   const faces=new T.Mesh(geo,materials[style])
   const capGeo=new T.ShapeGeometry(new T.Shape(pts))
   capGeo.rotateX(Math.PI/2);capGeo.translate(0,h,0)
   if(!roofMat.has(roof))roofMat.set(roof,new T.MeshLambertMaterial({color:roof,side:T.DoubleSide}))
   const cap=new T.Mesh(capGeo,roofMat.get(roof))
   for(const mesh of [faces,cap]){mesh.userData.place=b;targets.push(mesh);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
   // Roof service boxes and mechanical screens are illustrative.
   const bounds=capGeo.boundingBox|| (capGeo.computeBoundingBox(),capGeo.boundingBox)
   for(let j=0;j<14;j++){
     const x=T.MathUtils.lerp(bounds.min.x,bounds.max.x,rand()),z=T.MathUtils.lerp(bounds.min.z,bounds.max.z,rand())
     if(!inside(x,z,p)||along(x,z,p,4,true))continue
     const s=rand()*2+1.8
     box(x,h+.62,z,s*1.5,1.2,s,0xc5c2b7)
     box(x,h+1.28,z,s*1.5+.2,.21,s+.2,0xe0ded3)
     box(x,h+1.45,z,s*.78,.17,s*.65,0x858683)
   }
   if(entry&&!annex&&!isArch){
     const {mx,mz,a,nx,nz,len}=entry,y=d.ground(mx,mz),w=Math.min(11,len*.48)
     const build=(dist,dy,xs,ys,zs,col,shift=0)=>box(mx+nx*dist-nz*shift,y+dy,mz+nz*dist+nx*shift,xs,ys,zs,col,a)
     build(.16,1.65,w,3.35,.56,0x385569)
     build(1.9,3.8,w+1.5,.38,4.5,0xe5d8bc)
     for(let k=-1;k<=1;k++)build(.47,1.66,.17,3.35,.2,0xe5e7df,k*w*.36)
     for(let side of [-1,1])build(3.35,1.85,.34,3.7,.34,0xd9d6cb,side*w*.46)
     if(b.zh)paintLabel(scene,b.zh,mx+nx*4.18,y+3.88,mz+nz*4.18,Math.min(7,w),a+Math.PI)
   }
 }
 d.buildings.forEach(b=>b.rings.forEach((p,i)=>structure(b,p,i)))
 if(!d.isOld){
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
    if(nearGate(px,pz))continue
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
 const winter=[0xa39e8a,0x968f7d,0xbab3a4,0x887c68,0xb1a18e,0xccc4b1,0x907f6d,0xb5ab96,0x89816f,0x897b68]
 const keys=[]
 function tree(x,z,h,far=false){
   if(nearGate(x,z))return
   const y=d.ground(x,z),w=h*(.255+rand()*.142),pine=rand()<.18,k=Math.floor(rand()*10)
   trunks.add(x,y+h*.29,z,h*.026,h*.59,h*.026,0x664d37)
   if(pine){
     pines.add(x,y+h*.61,z,w*.8,h*.85,w*.8,rand()<.5?0x2b5844:0x38674b)
     if(!far)pines.add(x,y+h*.77,z,w*.61,h*.68,w*.61,0x477748)
   }else{
     let n=far?1:3
     for(let i=0;i<n;i++){
       const r=i===0?1:.72,off=i?i===1?.5:-.5:0
       crowns.add(x+off*w,y+h*(i?.59:.718),z+(i?rand()-.5:0)*w,w*r,h*.34*r,w*r,autumn[k],rand()*6,rand()*.4)
       keys.push(k)
     }
   }
 }
 for(const p of d.nature.trees){
   if(!d.isOld && Math.abs(p[0]-107)<11 && p[1]<-93 && p[1]>-139)continue
   tree(...p)
 }
 for(let i=0;i<2600;i++){
   const x=(rand()-.5)*d.size,z=(rand()-.5)*d.size
   if(!inside(x,z,d.edge)&&!d.roads.some(r=>along(x,z,r.path,r.width*.5+2)))tree(x,z,7+rand()*11,true)
 }
 const canopy=crowns.done()
 blocks.done();light.done();trunks.done();pines.done()
 function season(key){
   let colors={spring,summer,autumn,winter}[key]
   const col=new T.Color()
   keys.forEach((k,i)=>canopy.setColorAt(i,col.set(colors[k])))
   canopy.instanceColor.needsUpdate=true
   ground.mat.color.set({spring:0xf0ffe9,summer:0xe5ffe5,autumn:0xfff3dd,winter:0xe0e6fa}[key])
 }
 return {targets,season,materials,lamps,ground:ground.plane}
}
