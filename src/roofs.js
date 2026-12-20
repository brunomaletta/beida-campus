import * as T from 'three'
import {roofFrame} from './architecture.js'

// Section coordinates follow the longest footprint edge. Separate roof profiles
// preserve full-height gable ends, hips, pavilion points, and flared eaves.
export function roofGeometry(p,y,detail=false){
 const f=roofFrame(p.poly)
 if(p.roof==='arena')return gymRoof(f,y,p.rise)
 const {x,z,w,d,a,area}=f,c=Math.cos(a),s=Math.sin(a)
 const polyArea=Math.abs(T.ShapeUtils.area(p.poly.map(v=>new T.Vector2(...v))))
 if(p.roof==='dome'){
   const dome=new T.SphereGeometry(1,40,16,0,Math.PI*2,0,Math.PI/2)
   const color=new T.Color(0x829daa),vertices=dome.attributes.position.count
   const colors=new T.BufferAttribute(new Float32Array(vertices*3),3)
   for(let i=0;i<vertices;i++)colors.setXYZ(i,color.r,color.g,color.b)
   dome.setAttribute('color',colors)
   return dome.scale(w/2,p.rise,d/2).rotateY(-a).translate(x,y,z)
 }
 if(!detail&&(polyArea<area*.90||p.courts?.length))return
 const gable=p.roof==='gabled',pavilion=p.roof==='pyramidal'
 const swept=detail||p.roof==='hipped-and-gabled'
 const over=detail?(pavilion?1.6:2.8):Math.min(1.05,d*.09)
 const rx=w/2+over,rz=d/2+over
 const ridge=pavilion?.015:gable?rx:Math.max(.05,rx-rz*(swept?.82:1))
 const lift=swept?Math.min(detail?2.4:1.1,p.rise*.22):0
 const colRoof=new T.Color(detail?0x757a80:p.roofColor&&p.roofColor!=='grey'?p.roofColor:0x555c61)
 const colRidge=new T.Color(detail?0x77756e:0x777672)
 const colTrim=new T.Color(detail?0xd5b580:0x6e6152)
 const points=[],colors=[],uv=[]
 function xyz(u,h,v){
  return [x+u*c-v*s,y+h,z+v*c+u*s]
 }
 function tri(A,B,C,color){
  points.push(...A,...B,...C)
  if(detail)uv.push(0,0,0,0,0,0)
  for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
 }
 function quad(A,B,C,D,color){
  tri(A,B,C,color);tri(A,C,D,color)
 }
 const runs=detail?14:6
 // The ridge ends steepen above the lower hips on traditional roofs.
 function point(side,q,t,offset=0){
   const shrink=swept&&!pavilion?Math.min(1,t*1.75):t
   const u=rx-(rx-ridge)*shrink,v=rz*(1-t)
   const h=p.rise*(p.roof==='mansard'?1-(1-t)**2:t**(swept?1.55:1))
     +lift*Math.abs(q)**7*(1-t)**3+offset
   return side%2===0?xyz(u*q,h,side===0?v:-v):xyz(side===1?u:-u,h,v*q)
 }
 for(let side=0;side<4;side++){
   const count=detail?16:12
   const ribs=Math.round((side%2?rz:rx)*2/.39)
   for(let i=0;i<count;i++){
     const q=i/count*2-1,next=(i+1)/count*2-1
     const fascia=detail?.39:.19
     quad(point(side,q,0),point(side,next,0),point(side,next,0,-fascia),point(side,q,0,-fascia),colTrim)
     for(let j=0;j<runs;j++){
       const t=j/runs,v=(j+1)/runs
       const finish=gable&&side%2?colTrim:colRoof
       quad(point(side,q,t),point(side,next,t),point(side,next,v),point(side,q,v),finish)
       if(detail){
         // The ribs follow the roof curves. Mip filtering keeps them
         // stable as the camera pulls back, without a mesh per tile.
         const l=i*ribs/count,r=(i+1)*ribs/count
         const k=uv.length-12
         uv[k]=uv[k+6]=uv[k+10]=l
         uv[k+2]=uv[k+4]=uv[k+8]=r
       }
     }
     if(swept){
       tri(point(side,q,0,-fascia),point(side,next,0,-fascia),xyz(0,-fascia,0),colTrim)
     }
   }
 }
 const thickness=detail?.39:.17
 for(const sign of [-1,1]){
   const v=sign*thickness,h=p.rise
   quad(xyz(-ridge,h-.14,v),xyz(ridge,h-.14,v),xyz(ridge,h+.22,v),xyz(-ridge,h+.22,v),colRidge)
 }
 quad(xyz(-ridge,p.rise+.22,-thickness),xyz(ridge,p.rise+.22,-thickness),xyz(ridge,p.rise+.22,thickness),xyz(-ridge,p.rise+.22,thickness),colRidge)
 if(detail&&!pavilion){
   for(const sign of [-1,1]){
     const tail=[[0,0],[.33,.92],[.15,1.65],[-.54,2.11],[-1.65,2.01],[-2.12,1.55],[-1.29,1.41],[-.98,.8],[-1,0]]
     for(let i=1;i<tail.length;i++){
       const A=tail[i-1],B=tail[i]
       const v=(p,dir)=>xyz(sign*(ridge+p[0]),p[1]+pHeight,dir*.46)
       const pHeight=p.rise-.1
       quad(v(A,1),v(B,1),v(B,-1),v(A,-1),colRoof)
       for(const dir of [-1,1])tri(v([-.65,.82],dir),v(A,dir),v(B,dir),colRoof)
     }
   }
 }
 // Include ridge ornaments in the documented overall height.
 const tip=detail&&!pavilion?2.01:.22
 for(let i=1;i<points.length;i+=3)if(points[i]>y)points[i]=y+(points[i]-y)*p.rise/(p.rise+tip)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 if(detail)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 return geo
}

// The Olympic table-tennis hall has two curving metal ridges winding around
// a spherical skylight. The shell is 24 m across and rises 7 m. Use a radial
// grid from the ring to the rectangular eaves, with a pair of sweeping ribs.
function gymRoof(f,y,rise){
 const {x,z,a,w,d}=f,c=Math.cos(a),s=Math.sin(a)
 const positions=[],colors=[]
 const radius=12,cap=7,sphere=(radius*radius+cap*cap)/(2*cap)
 const glass=new T.Color(0x7597a8),trim=new T.Color(0xd5d7d1)
 const metal=new T.Color(0x7e888e),ridge=new T.Color(0xb7bec1)
 function shell(angle,t){
   const u=Math.cos(angle),v=Math.sin(angle)
   const limit=Math.min((w*.5+.75)/Math.abs(u),(d*.5+.75)/Math.abs(v))
   const r=t<=0?radius*(1+t):radius+(limit-radius)*t
   const sweep=Math.cos(angle*2-t*2.65)
   const h=t<=0?rise-sphere+Math.sqrt(sphere*sphere-r*r):
     (rise-cap)*(1-t*t)+3.8*Math.sin(t*Math.PI)*Math.max(0,sweep)**4
   return [x+r*(u*c-v*s),y+h,z+r*(u*s+v*c)]
 }
 const corner=Math.atan2(d+1.5,w+1.5)
 const angles=[corner,Math.PI-corner,Math.PI+corner,2*Math.PI-corner,2*Math.PI+corner]
 function vertex(p,tint){positions.push(...p);colors.push(tint.r,tint.g,tint.b)}
 for(let edge=0;edge<4;edge++)for(let k=0;k<48;k++){
   const angle=q=>angles[edge]+(angles[edge+1]-angles[edge])*q/48
   const l=angle(k),r=angle(k+1)
   for(let j=-20;j<32;j++){
     const t=j/(j<0?20:32),next=(j+1)/(j<0?20:32)
     // Blend across the curved ridges at the vertices, independently of
     // the radial grid that carries the narrow metal seams.
     const band=j<0?(j===-1||k%6===0||j%5===0?trim:glass):k%8===0?ridge:null
     function tint(angle,step){
       if(band)return band
       const wave=Math.max(0,Math.cos(angle*2-step*2.65))
       return metal.clone().lerp(ridge,wave**20)
     }
     const A=shell(l,t),B=shell(l,next),C=shell(r,next),D=shell(r,t)
     const a0=tint(l,t),b0=tint(l,next),c0=tint(r,next),d0=tint(r,t)
     vertex(A,a0);vertex(C,c0);vertex(B,b0)
     if(j!==-20){vertex(A,a0);vertex(D,d0);vertex(C,c0)}
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}

// One repeat represents the lit crest, shadow and pan of a tile course.
export function tileCourses(){
 const data=new Uint8Array(64*4)
 for(let i=0;i<64;i++){
   const t=(i+.5)/64
   const value=107+148*Math.exp(-((Math.min(t,1-t)/.088)**2))-40*Math.exp(-(((t-.14)/.09)**2))
   data.set([value,value,value,255],i*4)
 }
 const map=new T.DataTexture(data,64,1)
 map.wrapS=T.RepeatWrapping
 map.magFilter=T.LinearFilter
 map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true
 map.needsUpdate=true
 return map
}
