import {plazaPoint,inPlaza} from './library.js'
import * as T from 'three'
import {seeded,distance,inside} from './geography.js'

export function path(g,pts,closed=true){
  pts.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z))
  if(closed)g.closePath()
}
export function area(g,rings,color,edge,width){
 g.beginPath()
 for(const r of rings)path(g,r)
 if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
 g.fillStyle=color;g.fill('evenodd')
}
export function line(g,pts,w,col){
 g.beginPath();path(g,pts,false);g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
function field(g,s){
 const p=s.poly[0], soccer=s.kind==='soccer', pool=s.kind==='swimming_pool'
 if(p.length!==4)return
 let k=distance(p[0],p[1])<distance(p[1],p[2])?0:1
 let [a,b,c]=[p[k],p[k+1],p[k+2]],w=distance(a,b),h=distance(b,c)
 g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
 if(pool){
   g.fillStyle='#53c4d9';g.fillRect(0,0,w,h)
   for(let i=1;i<8;i++)line(g,[[w*i/8,1],[w*i/8,h-1]],.3,'#e4ffff')
 }else{
   const nx=soccer?1:Math.max(1,Math.round(w/17)),ny=soccer?1:Math.max(1,Math.round(h/30))
   w/=nx;h/=ny
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    g.save();g.translate(i*w,j*h)
    g.fillStyle=soccer?'#66985c':s.kind==='badminton'?'#599887':'#648d89'
    g.fillRect(0,0,w,h)
    if(soccer)for(let n=0;n<10;n+=2){g.fillStyle='#7ba759';g.fillRect(0,h*n/10,w,h/10)}
    else {g.fillStyle=s.kind==='basketball'?'#b87059':'#477c77';g.fillRect(1,1,w-2,h-2)}
    g.lineWidth=soccer?.45:.23;g.strokeStyle='#fff8e2';g.strokeRect(1,1,w-2,h-2)
    g.beginPath();g.moveTo(1,h/2);g.lineTo(w-1,h/2);g.stroke()
    g.beginPath();g.arc(w/2,h/2,w*.125,0,Math.PI*2);g.stroke()
    for(let n=0;n<2;n++){
      g.translate(w,h);g.rotate(Math.PI)
      if(!soccer){g.fillStyle='#e0aa77';g.fillRect(w*.34,1,w*.32,h*.19)}
      g.strokeRect(w*.21,1,w*.58,h*.16)
      if(soccer)g.strokeRect(w*.36,1,w*.28,h*.057)
    }
    g.restore()
   }
 }
 g.restore()
}
export function makeGround(d,scene){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{alpha:false})
 const N=4096,S=d.size,rand=seeded(842)
 canvas.width=canvas.height=N
 g.translate(N/2,N/2);g.scale(N/S,N/S);g.lineCap=g.lineJoin='round'
 g.fillStyle='#a3b47b';g.fillRect(-S/2,-S/2,S,S)
 for(let i=0;i<2200;i++){
   const x=(rand()-.5)*S,z=(rand()-.5)*S
   g.fillStyle=['#9da873','#91a56a','#abaf73','#809a69','#bdba82'][i%5]+'77'
   g.fillRect(x,z,30+rand()*100,14+rand()*55)
 }
 area(g,[d.edge],'#a8bb73','#c0be97',4)
 for(const s of d.surfaces){
   if(s.kind==='garden')area(g,s.poly,'#8ba360')
   if(s.kind==='forest')area(g,s.poly,'#849f61')
   if(s.kind==='grass')area(g,s.poly,'#a7be69')
 }
 for(let i=0;i<43000;i++){
   const x=(rand()-.5)*S,z=(rand()-.5)*S
   g.fillStyle=i%2?'rgba(232,214,128,.085)':'rgba(76,100,54,.062)'
   g.beginPath();g.ellipse(x,z,rand()*19+1,rand()*12+1,rand()*3,0,2*Math.PI);g.fill()
 }
 for(const s of d.surfaces){
   if(s.kind==='water'){
     area(g,s.poly,'#398e99','#d7c69e',4)
     g.save();g.clip('evenodd')
     for(let w=18;w>=2;w-=3){
       g.lineWidth=w;g.strokeStyle='#94dfc425';g.stroke()
     }
     const bounds=s.poly[0]
     const xs=bounds.map(p=>p[0]),zs=bounds.map(p=>p[1])
     const x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,h=Math.max(...zs)-z0
     for(let i=0;i<w*h*.048;i++){
       g.fillStyle=i%3?'#d5fef242':'#296c862b'
       g.fillRect(x0+rand()*w,z0+rand()*h,rand()*6,.5)
     }
     g.restore()
   }else if(s.kind==='track'||s.kind==='running'){
     if(s.kind==='running'&&s.poly.length===1)continue
     const [x,z]=d.isMain?[265,598]:[-82,80]
     area(g,s.poly,'#bf6651','#ddcec1',2)
     for(let i=1;i<6;i++){
       g.save();g.translate(x,z);g.scale(1-i*.029,1-i*.016);g.translate(-x,-z)
       g.beginPath();path(g,s.poly[0]);g.strokeStyle='#edd3b7';g.lineWidth=.28;g.stroke();g.restore()
     }
   }else if(s.kind==='parking')area(g,s.poly,'#afafa2','#ded5bd',3)
   else if(['soccer','pitch','basketball','swimming_pool','badminton'].includes(s.kind))field(g,s)
 }
 for(const b of d.buildings)for(const p of b.rings)area(g,p===b.poly?[p,...b.courts||[]]:[p],'#b9b39f','#d4cbb4',8)
 for(const gate of d.entrances){
   const {pos,outer:w}=gate
   area(g,[[pos(-w,-5),pos(w,-5),pos(w,6),pos(-w,6)]],'#c6bba7','#dad3bf',1.5)
   if(gate.grand)line(g,[pos(0,-75),pos(0,70)],5.6,'#cdbca0')
 }
 // Sidewalks underneath connected asphalt and pedestrian networks.
 for(const r of d.roads)line(g,r.path,r.width+(r.width>=5?3.3:1.15),'#ded6bf')
 for(const r of d.roads)if(r.width<5)line(g,r.path,r.width,r.width===3?'#c28b72':'#d4ac86')
 for(const r of d.roads)if(r.width>=5)line(g,r.path,r.width,'#8c908d')
 g.lineCap='butt'
 for(const r of d.roads)if(r.width>=6){
   g.setLineDash([3,5]);line(g,r.path,.21,'#f9ecc9');g.setLineDash([])
   if(r.width>=7&&distance(r.path[0],r.path[1])>20){
    const [a,b]=r.path;g.save();g.translate(...a);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
    g.fillStyle='#edead9'
    for(let i=-r.width/2+.5;i<r.width/2-.4;i+=1)g.fillRect(6,i,2.5,.48)
    g.restore()
   }
 }
 const approach=d.isMain?[[plazaPoint(-6,31),plazaPoint(6,31),plazaPoint(6,49),plazaPoint(-6,49)]]:null
 if(approach)area(g,approach,'#c8c1af','#ded5c3',.65)
 // Dappled contact shadows on the ground.
 function shade(x,z,r,alpha){
   const gr=g.createRadialGradient(x,z,r*.1,x,z,r)
   gr.addColorStop(0,'rgba(38,48,30,'+alpha+')');gr.addColorStop(1,'rgba(30,42,31,0)')
   g.fillStyle=gr;g.fillRect(x-r,z-r,2*r,2*r)
 }
 for(const [x,z,h] of d.nature.trees)if(!d.isMain||!inPlaza(x,z))shade(x,z,h*.58,.47)
 for(const b of d.buildings)for(const p of b.rings){
    for(let j=0;j<5;j++)area(g,[p],'#a19b89','#493b3620',j*2+1)
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const geo=new T.PlaneGeometry(S,S,168,168);geo.rotateX(-Math.PI/2)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,d.ground(pos.getX(i),pos.getZ(i)))
 geo.computeVertexNormals()
 const grain=new Uint8Array(256*256*4)
 for(let i=0;i<grain.length;i+=4){
   const a=rand()*63+182
   grain.set([a,a,a,255],i)
 }
 const detail=new T.DataTexture(grain,256,256)
 detail.wrapS=detail.wrapT=T.RepeatWrapping;detail.magFilter=T.LinearFilter
 detail.generateMipmaps=true;detail.minFilter=T.LinearMipmapLinearFilter;detail.needsUpdate=true
 // The red channel carries snow cover, green marks ice. Paths and bridges
 // are plowed after every surface, leaving their layout legible in winter.
 const cover=document.createElement('canvas'),m=cover.getContext('2d',{alpha:false})
 cover.width=cover.height=2048;m.translate(1024,1024);m.scale(2048/S,2048/S)
 m.fillStyle='#ff0000';m.fillRect(-S/2,-S/2,S,S)
 for(const s of d.surfaces){
    if(s.kind==='water')area(m,s.poly,'#00ff00')
    else if(!['forest','grass','garden'].includes(s.kind))area(m,s.poly,'#bd0000')
 }
 for(const gate of d.entrances){
   const {pos,outer:w}=gate
   area(m,[[pos(-w,-6),pos(w,-6),pos(w,7),pos(-w,7)]],'#610000')
   if(gate.grand)line(m,[pos(0,-75),pos(0,70)],5.6,'#500000')
 }
 m.lineCap=m.lineJoin='round'
 if(approach)area(m,approach,'#630000')
 for(const r of d.roads)line(m,r.path,r.width+.55,r.width<5?'#640000':'#250000')
 const mask=new T.CanvasTexture(cover)
 const winter={value:0}
 const mat=new T.MeshLambertMaterial({map:tex})
 mat.userData.detail=detail;mat.userData.mask=mask
 mat.onBeforeCompile=shader=>{
   shader.uniforms.grain={value:detail}
   shader.uniforms.snowMask={value:mask}
   shader.uniforms.isWinter=winter
   shader.fragmentShader='uniform sampler2D grain, snowMask; uniform float isWinter;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    if(isWinter>.5){
      vec2 coverage=texture2D(snowMask,vMapUv).rg;
      float shade=dot(diffuseColor.rgb,vec3(.24,.62,.14));
      vec3 snow=vec3(.86,.93,.99)*clamp(.56+shade, .47,1.);
      vec2 iceUv=vMapUv*1700.;
      float frost=texture2D(grain,iceUv*.005).r;
      float scratch=abs(sin(dot(iceUv,vec2(.34,.9))+.8*frost));
      float seam=1.-smoothstep(.012,.045+fwidth(scratch),scratch);
      float detail=1.-smoothstep(.04,.4,length(fwidth(iceUv)));
      vec3 ice=vec3(.38,.66,.85)*(.48+shade*1.34);
      ice+=vec3(.34,.32,.28)*detail*(smoothstep(.83,.95,frost)*.52+seam*smoothstep(.8,.94,frost));
      diffuseColor.rgb=mix(diffuseColor.rgb,snow,coverage.r);
      diffuseColor.rgb=mix(diffuseColor.rgb,ice,coverage.g);
    }
    diffuseColor.rgb*=texture2D(grain,vMapUv*85.).rgb*1.19;
   `)
 }
 const plane=new T.Mesh(geo,mat);plane.receiveShadow=true;scene.add(plane)
 const rim=new T.Mesh(new T.PlaneGeometry(16000,16000).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:0x9bae7a}))
 rim.position.y=-29;scene.add(rim)
 return {plane,mat,winter,rim}
}

export function baseMap(d){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=c.height=1600;g.translate(800,800);g.scale(1600/d.size,1600/d.size)
 g.fillStyle='#e9e8de';g.fillRect(-d.size/2,-d.size/2,d.size,d.size)
 g.lineJoin=g.lineCap='round'
 area(g,[d.edge],'#e1e8d4','#b7bba8',2)
 const colors={forest:'#b8d3b1',water:'#86c9de',grass:'#cae1a5',parking:'#d6d5cd',soccer:'#9cc08c',track:'#df9e87',running:'#df9e87',swimming_pool:'#91cfde',garden:'#adcd9d'}
 for(const s of d.surfaces)area(g,s.poly,colors[s.kind]||'#8bb9a9')
 for(const r of d.roads)line(g,r.path,r.width+1,'#fffefa')
 for(const b of d.buildings)for(const p of b.rings)area(g,p===b.poly?[p,...b.courts||[]]:[p],b.dorm?'#c3afa2':'#bb8e79','#a67d6c',1.4)
 for(const gate of d.entrances){
   const [x,z]=gate.center
   g.save();g.translate(x,z);g.rotate(gate.yaw)
   g.fillStyle='#973e31'
   for(const sign of [-1,1]){
     g.fillRect(sign*gate.span-3,-4,6,8)
     g.fillRect(sign*(gate.span+gate.side/2)-gate.side/2,-1.4,gate.side,2.8)
   }
   g.restore()
 }
 return c
}
