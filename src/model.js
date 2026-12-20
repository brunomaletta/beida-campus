import {localInstances} from './instances.js'
import {surface,closest,sceneIndex} from './sight.js'
import {eastLibrary,inPlaza} from './library.js'
import {roofGeometry,tileCourses} from './roofs.js'
import {winterTrees,snowCoating} from './winter.js'
import {boyaGeometry} from './boya.js'
import {gatesModel} from './gates.js'
import * as T from 'three'
import {seeded,clamp,distance,inside,along,nearLine} from './geography.js'
import {makeGround} from './ground.js'

// Subdivide each roof triangle and slope the tiles away from the nearest
// exterior or courtyard wall. This also works on L- and U-shaped halls.
function pitchedRoof(geo,rings,rise){
 const xy=geo.attributes.position,idx=geo.index.array,vertices=[]
 function emit([x,z]){
   let dist=Infinity
   for(const ring of rings)for(let i=0;i<ring.length;i++)
    dist=Math.min(dist,nearLine(x,z,ring[i],ring[(i+1)%ring.length]))
   vertices.push(x,z,-dist)
 }
 function divide(a,b,c,n){
   if(n===0){emit(a);emit(b);emit(c);return}
   const mid=(p,q)=>[(p[0]+q[0])*.5,(p[1]+q[1])*.5]
   const u=mid(a,b),v=mid(b,c),w=mid(c,a)
   divide(a,u,w,n-1);divide(b,v,u,n-1);divide(c,w,v,n-1);divide(u,v,w,n-1)
 }
 const p=i=>[xy.getX(i),xy.getY(i)]
 for(let i=0;i<idx.length;i+=3)divide(p(idx[i]),p(idx[i+1]),p(idx[i+2]),3)
 let peak=0
 for(let i=2;i<vertices.length;i+=3)peak=Math.max(peak,-vertices[i])
 for(let i=2;i<vertices.length;i+=3)vertices[i]=rise*vertices[i]/(peak||1)
 const result=new T.BufferGeometry()
 result.setAttribute('position',new T.Float32BufferAttribute(vertices,3));result.computeVertexNormals()
 geo.dispose()
 return result
}

function facade(style,hue){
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
 g.fillStyle=hue||stone;g.fillRect(0,0,1024,512)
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
 const courses=d.isMain?snowCoating(new T.MeshLambertMaterial({map:tileCourses(),vertexColors:true,side:T.DoubleSide}),winter):null
 const roofMat=new Map()
 function addSurface(geo,mat,b){
   const mesh=new T.Mesh(geo,mat)
   mesh.userData.place=b;targets.push(mesh);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
   return mesh
 }
 const down=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0))
 function roofSurface(mesh,volume,b){
   const root=surface(mesh)
   let x0,z0,last
   return (x,z)=>{
     if(x===x0&&z===z0)return last
     x0=x;z0=z
     down.origin.set(x,b.top+2,z)
     const hit=closest(root,down)
     last=hit?down.origin.y-hit.distance-b.datum:volume.wall
     return last
   }
 }
 function structure(b,volume){
   const p=volume.poly,isLib=b.yanyuanLibrary
   const highHall=d.isNew&&[27,28,51].includes(b.number)
   const arena=volume.roof==='arena'
   const traditional=volume.roof&&volume.roof!=='flat'&&!arena
   const hue=volume.wallColor||b.wallColor
   const style=arena?4:hue==='grey'?2:hue==='#fff0b8'?0:hue?3:isLib?0:d.isOld?(b.name==='Library'?0:3):
     b.dorm?(d.isNew?0:1):traditional?(b.center[1]<40?3:2):highHall?0:b.kind==='office'?4:0
   const h=b.datum+volume.wall,rise=volume.rise
   const wallHeight=volume.wall-volume.min
   const floors=isLib?(volume.min?1:4):volume.levels
   const floor=Math.max(wallHeight/floors,2.35)
   const color=volume.roofColor||b.roofColor
   const roof=color?new T.Color(color).getHex():traditional?0x545b60:d.isOld?0x874431:0xaaa9a1
   if(rise>0){
     let cap=roofGeometry(volume,h,isLib),mesh
     if(cap)mesh=addSurface(cap,isLib&&volume.roof!=='dome'?courses:tileMat,b)
     else{
       const plan=new T.Shape(p.map(q=>new T.Vector2(...q)))
       plan.holes=(volume.courts||[]).map(r=>new T.Path(r.map(q=>new T.Vector2(...q))))
       cap=pitchedRoof(new T.ShapeGeometry(plan),[p,...volume.courts||[]],rise)
       cap.rotateX(Math.PI/2);cap.translate(0,h,0)
       if(!roofMat.has(roof))roofMat.set(roof,snowCoating(new T.MeshLambertMaterial({color:roof,side:T.DoubleSide}),winter))
       mesh=addSurface(cap,roofMat.get(roof),b)
     }
     volume.surface=roofSurface(mesh,volume,b)
   }
   if(wallHeight<=.01)return
   const wall=[],uv=[],pts=p.map(([x,z])=>new T.Vector2(x,z))
   const courts=volume.courts||[]
   for(const ring of [p,...courts]){
     for(let i=0;i<ring.length;i++){
       const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],len=Math.hypot(u-x,v-z)
       if(len<.02)continue
       const a=Math.atan2(v-z,u-x),mx=(u+x)/2,mz=(z+v)/2
       const co=Math.cos(a),si=Math.sin(a),nx=si,nz=-co
       const bottom=volume.min?b.datum+volume.min:Math.min(d.ground(x,z),d.ground(u,v),b.datum)-.5,tiles=Math.max(1,Math.round(len/(style===4?2.65:3.33)))
       const l=tiles/8,t=(h-bottom)/(floor*2)
       wall.push(x,bottom,z,x,h,z,u,h,v, x,bottom,z,u,h,v,u,bottom,v)
       uv.push(l,1-t,l,1,0,1, l,1-t,0,1,0,1-t)
       box(mx,h-.12,mz,len+.3,.54,traditional?1.75:.67,traditional?0x732d23:0xf4ebd5,a)
       box(mx,h+.18,mz,len+.4,.32,traditional?2.24:.41,traditional?roof:0xe2d7be,a)
       if(!volume.min)box(mx,(b.datum+bottom)/2+.4,mz,len+.12,b.datum-bottom+.84,.41,0xa29887,a)
       if(floors>1&&(style===0||style===4||style===2))box(mx,h-floor*.97,mz,len+.2,.33,.58,0xeee6d6,a)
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
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(wall,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
   addSurface(geo,wallMaterial(style,hue||(b.dorm&&d.isNew?'#e0ded3':null)),b)
   if(!rise){
     const shape=new T.Shape(pts)
     shape.holes=courts.map(ring=>new T.Path(ring.map(q=>new T.Vector2(...q))))
     const capGeo=new T.ShapeGeometry(shape)
     capGeo.rotateX(Math.PI/2);capGeo.translate(0,h,0)
     if(!roofMat.has(roof))roofMat.set(roof,snowCoating(new T.MeshLambertMaterial({color:roof,side:T.DoubleSide}),winter))
     addSurface(capGeo,roofMat.get(roof),b)
   }
 }
 for(const b of d.buildings){
   if(b.boya){addSurface(boyaGeometry(b),courses,b);continue}
   for(const part of b.solids)structure(b,part)
   for(const door of b.doors){
     if(b.yanyuanLibrary&&inPlaza(door.x,door.z))continue
     doorFrame(box,b,d,door)
   }
   if(b.yanyuanLibrary)eastLibrary(b,scene,box,light.add,targets)
 }
 if(d.isNew){
   // Xinyuan Dining Hall. The campus guide shows stacked dining rooms,
   // pale vertical sunshades above a broad glazed entry and a deep canopy.
   const hall=d.buildings.find(b=>b.id===1013065599)
   const base=hall.datum,x=hall.center[0],z=-261.43
   const stone=0xe1ded7,glass=0x374951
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
   paintLabel(scene,'馨园食堂',x,base+5.45,z+6.73,7.75,0)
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
