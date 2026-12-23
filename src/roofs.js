import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {compoundRoof} from './roof-planes.js'
import {roofFrame} from './architecture.js'

// Section coordinates follow the longest footprint edge. Separate roof profiles
// preserve full-height gable ends, hips, pavilion points, and flared eaves.
export function roofGeometry(p,y,detail=false){
 const f=roofFrame(p.poly)
 if(p.roof==='arena')return gymRoof(f,y,p.rise)
 if(p.roof==='pyramidal'&&p.poly.length===8&&!detail)return octagonalRoof(f,y,p)
 if(p.id===13259482)return twinRoof(f,y,p)
 if(p.roof==='tiered')return pavilionRoof(f,y,p.rise)
 if(['canopy','arch','glass'].includes(p.roof)||(p.curved&&p.roof==='gabled')){
   const coverage=Math.abs(T.ShapeUtils.area(p.poly.map(v=>new T.Vector2(...v))))/f.area
   if(coverage>.89&&!p.courts?.length)return spanRoof(f,y,p)
 }
 const {x,z,w,d,a,area}=f
 const polyArea=Math.abs(T.ShapeUtils.area(p.poly.map(v=>new T.Vector2(...v))))
 if(p.roof==='dome'){
   const dome=new T.SphereGeometry(1,40,16,0,Math.PI*2,0,Math.PI/2)
   const color=new T.Color(0xffffff),vertices=dome.attributes.position.count
   const colors=new T.BufferAttribute(new Float32Array(vertices*3),3)
   for(let i=0;i<vertices;i++)colors.setXYZ(i,color.r,color.g,color.b)
   dome.setAttribute('color',colors)
   return dome.scale(w/2,p.rise,d/2).rotateY(-a).translate(x,y,z)
 }
 if(!detail&&(polyArea<area*.90||p.courts?.length))return compoundRoof(p,y)
 return tiledRoof(f,y,p,detail)
}

// A continuous tile field follows the eave, with separate caps for the ridge
// and each inclined hip. Tile coordinates stay parallel even on a taper.
function tiledRoof(f,y,p,detail){
 const gable=p.roof==='gabled',pyramid=p.roof==='pyramidal'
 const mixed=p.roof==='hipped-and-gabled'
 const formal=mixed||detail||p.facade==='colonnade'||p.facade==='gallery'
 const scroll=!pyramid&&!gable&&(mixed||formal)
 const scale=detail?1.42:Math.min(1,f.d/11,p.rise/3.4)
 const over=detail?(pyramid?1.6:2.75):Math.min(formal?1.55:1.08,f.d*.12)
 const rx=f.w*.5+(gable?.25*scale:over),rz=f.d*.5+over
 const end=mixed?.54:1
 const ridge=pyramid?0:gable?rx:Math.max(.06,rx-rz*(mixed?.62:.95))
 const lift=gable?0:Math.min(over*(formal?.74:.39),p.rise*(formal?.17:.09))
 const ornate=scroll?scale*(detail?1.14:.7):0
 const crown=.34*scale
 const rise=p.rise-crown-ornate
 const bend=detail?1.46:formal?1.38:1.18
 const {point:P,quad,triangle,finish}=roofMesh(f,y,true,true)
 const tile=new T.Color(detail?0x647582:formal?0x576975:0x626e79)
 const stone=new T.Color(0x899394),cap=new T.Color(0x778588),dark=new T.Color(0x3e484f)
 const fascia=new T.Color(detail?0xc7a368:formal?0x36665e:0x5c514a)
 const timber=new T.Color(formal?0x71362a:0x514940)
 const wall=new T.Color(p.wallColor&&p.wallColor!=='grey'?p.wallColor:formal?0xe0d8c7:0xa99886)
 const edge=.24*scale
 const curve=t=>rise*t**bend
 const half=t=>rx-(rx-ridge)*Math.min(t/end,1)
 function pt(side,q,t,dy=0){
   const u=half(t),v=rz*(1-t)
   const h=curve(t)+lift*Math.abs(q)**6*(1-t)**3+dy
   return side%2?P(side===1?u:-u,h,v*q):P(u*q,h,side===0?v:-v)
 }
 // Keep the sweep near corners. Straight eaves need only two vertices.
 const cuts=!lift?[-1,1]:formal?[-1,-.92,-.8,-.62,0,.62,.8,.92,1]:[-1,-.83,-.53,.53,.83,1]
 const steps=mixed?[0,.15,.32,end,.72,.87,1]:[0,.16,.36,.58,.8,1]
 for(let side=0;side<4;side++){
   const across=side%2
   const axis=across?rz:rx
   // Share corners within each slope for smooth highlights and snow.
   // A new grid at every hip keeps the crease between slopes sharp.
   const grid=cuts.map(q=>steps.map(t=>pt(side,q,t)))
   function uv(q,t){
     const u=(across?rz*(1-t):half(t))*q
     const run=across?rx-half(t):rz*t
     return [(axis+u)/.34,Math.hypot(run,curve(t))/.3]
   }
   for(let i=1;i<cuts.length;i++){
     const a=cuts[i-1],b=cuts[i]
     const A=pt(side,a,0),B=pt(side,b,0),C=pt(side,b,0,-edge),D=pt(side,a,0,-edge)
     if(!across||!gable){
       quad(A,B,C,D,dark)
       quad(D,C,pt(side,b,0,-edge*1.38),pt(side,a,0,-edge*1.38),fascia)
       // Short soffit strips give the front and underside different finishes.
       const inset=1-over/(across?rx:rz)
       const inner=Q=>[f.x+(Q[0]-f.x)*inset,y-edge*1.38,f.z+(Q[2]-f.z)*inset]
       quad(pt(side,a,0,-edge*1.38),pt(side,b,0,-edge*1.38),inner(C),inner(D),timber)
     }
     for(let j=1;j<steps.length;j++){
       const t=steps[j-1],v=steps[j]
       const panel=across&&(gable||mixed&&t>=end)
       const A=grid[i-1][j-1],B=grid[i][j-1],C=grid[i][j],D=grid[i-1][j]
       // Vertical upper gables are plaster, never vertical tile.
       if(panel){
         quad(A,B,C,D,wall)
       }else{
         quad(A,B,C,D,tile,[uv(a,t),uv(b,t),uv(b,v),uv(a,v)])
       }
     }
   }
 }
 // Form a three-sided raised cap along a polyline. One continuous cross
 // section at each sample avoids cracks at the hip / gable junction.
 function beam(points,dx,dz,r,col){
   let last
   for(const [x,h,z] of points){
     const row=[-1,-.57,.57,1].map((q,i)=>[x+dx*r*q,h+(i===0||i===3?-.055:r*.92),z+dz*r*q])
     if(last)for(let i=0;i<3;i++)quad(last[i],last[i+1],row[i+1],row[i],i===1?col:dark)
     last=row
   }
 }
 const c=Math.cos(f.a),s=Math.sin(f.a)
 for(const i of [-1,1])for(const j of [-1,1]){
   const side=j===1?0:2
   const path=steps.map(t=>pt(side,i,t))
   const r=(formal?.205:.138)*scale
   if(!gable)beam(path.slice(0,steps.indexOf(end)+1),c*i*.73+s*j*.73,s*i*.73-c*j*.73,r,cap)
   if(mixed||gable)beam(path.slice(mixed?steps.indexOf(end):0),c,s,r,stone)
 }
 if(!pyramid){
   const bw=.17*scale
   for(const sign of [-1,1]){
     const u=sign*bw
     quad(P(-ridge,rise-.15,u),P(ridge,rise-.15,u),P(ridge,rise+crown*.57,u),P(-ridge,rise+crown*.57,u),dark)
   }
   beam([P(-ridge,rise+crown*.56,0),P(ridge,rise+crown*.56,0)],-s,c,crown*.44/.92,stone)
   if(scroll)for(const sign of [-1,1]){
     const outline=[[-1.1,0],[.06,0],[.27,.52],[.22,.91],[-.15,1],[-.59,.87],[-.82,.63],[-.56,.69],[-.42,.39]]
     const tip=([u,h],dir)=>P(sign*(ridge+ornate*u),rise+crown+h*ornate,dir*bw*1.22)
     for(let i=0;i<outline.length;i++){
       const A=outline[i],B=outline[(i+1)%outline.length]
       quad(tip(A,1),tip(B,1),tip(B,-1),tip(A,-1),cap)
       for(const dir of [-1,1])triangle(tip([-.12,.42],dir),tip(A,dir),tip(B,dir),dark)
     }
   }
 }else{
   const r=crown*.84
   for(let i=0;i<8;i++){
     const ring=k=>P(r*Math.cos(k*Math.PI/4),rise-.22,r*Math.sin(k*Math.PI/4))
     triangle(ring(i),ring(i+1),P(0,p.rise,0),stone)
   }
 }
 return finish()
}

// Parametric roofs in the footprint's own frame. One mesh per building keeps
// snow, selection and roof landings tied to the rendered triangles.
function roofMesh(f,y,tiled=false,smooth=false){
 const shared=smooth?new Map():null
 const c=Math.cos(f.a),s=Math.sin(f.a),xyz=[],colors=[],uv=[]
 function point(u,h,v){return [f.x+u*c-v*s,y+h,f.z+u*s+v*c]}
 function triangle(a,b,c,tint,ta,tb,tc){
   if(tiled)uv.push(...(ta||[0,0]),...(tb||[0,0]),...(tc||[0,0]))
   for(const q of [a,b,c]){
     if(shared&&ta){
       if(!shared.has(q))shared.set(q,[])
       shared.get(q).push(xyz.length/3)
     }
     xyz.push(...q)
     colors.push(tint.r,tint.g,tint.b)
   }
 }
 function quad(a,b,c,d,tint,coords=[]){
   triangle(a,b,c,tint,coords[0],coords[1],coords[2])
   if(c[0]!==d[0]||c[1]!==d[1]||c[2]!==d[2])triangle(a,c,d,tint,coords[0],coords[2],coords[3])
 }
 function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   if(tiled)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.computeVertexNormals()
   if(shared){
     const normal=g.attributes.normal,n=new T.Vector3(),sum=new T.Vector3()
     for(const indices of shared.values()){
       sum.set(0,0,0)
       for(const k of indices)sum.add(n.fromBufferAttribute(normal,k))
       sum.normalize()
       for(const k of indices)normal.setXYZ(k,sum.x,sum.y,sum.z)
     }
   }
   return g
 }
 return {point,quad,triangle,finish}
}

// Cross sections for a rounded tile ridge, an arched metal canopy or
// the repeated glass spans of a greenhouse. Close only the solid ends.
function spanRoof(f,y,p){
 const {point,quad,finish}=roofMesh(f,y,p.curved)
 const glass=p.roof==='glass',shed=p.roof==='canopy'
 const count=glass?Math.max(1,Math.round(f.d/5)):shed?Math.max(1,Math.round(f.d/6.5)):1
 const half=f.w/2+(glass?0:p.curved?.42:.17),step=(f.d+(p.curved?1.84:0))/count
 const skin=new T.Color(glass?0x83a5ab:shed?0x497a97:p.curved?0x525c62:0x929da0)
 const edge=new T.Color(glass||shed?0xe2e4df:0x777a76)
 const end=new T.Color(glass?0x749ca5:0x928b80)
 for(let i=0;i<count;i++){
   const v=(i-count*.5)*step
   function r(x,t,offset=0){
     const a=Math.abs(2*t-1)
     const h=glass?1-a:p.curved?((1-a*a)/(1+2.4*a*a))**.95:1-a*a
     return point(x,h*p.rise+offset,v+step*t)
   }
   const segments=glass?2:16
   for(let j=0;j<segments;j++){
     const t=j/segments,u=(j+1)/segments
     const uv=(x,t)=>[x/.3,t*(step+p.rise)/.28]
     quad(r(-half,t),r(half,t),r(half,u),r(-half,u),skin,[uv(-half,t),uv(half,t),uv(half,u),uv(-half,u)])
     for(const x of [-half,half]){
       const base=q=>point(x,-.15,v+q*step)
       quad(r(x,t),r(x,u),shed?r(x,u,-.14):base(u),shed?r(x,t,-.14):base(t),shed?edge:end)
       if(p.curved){
         const lip=x+Math.sign(x)*.14
         quad(r(lip,t),r(lip,u),r(lip,u,-.25),r(lip,t,-.25),edge)
         quad(r(x,t),r(x,u),r(lip,u),r(lip,t),edge)
       }
     }
     if(glass||shed){
       const bays=Math.ceil(f.w/(glass?1.7:4.5))
       for(let k=0;k<=bays;k++){
         const x=-half+f.w*k/bays
         quad(r(x-.05,t,.005),r(x+.05,t,.005),r(x+.05,u,.005),r(x-.05,u,.005),edge)
       }
     }
   }
   for(const t of [0,1])quad(r(-half,t),r(half,t),r(half,t,-.19),r(-half,t,-.19),edge)
 }
 return finish()
}

// The long north and south wings of the Lui Che Woo Building each
// have a hip. The intervening terrace follows the actual courtyard ring.
function twinRoof(f,y,p){
 const {triangle,finish}=roofMesh(f,y,true)
 const flat=new T.Color(0x968f83)
 const ring=points=>points.map(([x,z])=>new T.Vector2(x,z))
 const vertices=[p.poly,...p.courts].flat().map(([x,z])=>[x,y,z])
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(ring(p.poly),p.courts.map(ring)))
   triangle(vertices[i],vertices[j],vertices[k],flat)
 const wings=[[1,2,3,0],[9,6,7,8]].map(indices=>{
   const frame=roofFrame(indices.map(i=>p.poly[i]))
   return tiledRoof(frame,y,{...p,roof:'hipped'},false)
 })
 return mergeGeometries([finish(),...wings])
}

// Preserve each of the island pavilion's eight mapped corners.
function octagonalRoof(f,y,p){
 const {quad,finish}=roofMesh(f,y,true)
 const tiles=new T.Color(0x525d60),trim=new T.Color(0x39655c),hip=new T.Color(0x797b7a)
 for(let i=0;i<8;i++){
   const [x,z]=p.poly[i],[u,v]=p.poly[(i+1)%8]
   function pt(q,t,offset=0){
     const s=1.16*(1-t),h=p.rise*(t**1.6+.21*(1-t)**3*Math.abs(q*2-1)**6)
     return [f.x+s*(x+q*(u-x)-f.x),y+h+offset,f.z+s*(z+q*(v-z)-f.z)]
   }
   for(let j=0;j<12;j++){
     const a=j/12,b=(j+1)/12
     quad(pt(a,0),pt(b,0),pt(b,0,-.22),pt(a,0,-.22),trim)
     quad(pt(a,0,-.22),pt(b,0,-.22),[f.x,y-.22,f.z],[f.x,y-.22,f.z],trim)
     for(let k=0;k<6;k++){
       const t=k/6,w=(k+1)/6
       const uv=(q,t)=>[(q-.5)*(1-t)*Math.hypot(x-u,z-v)*1.16/.26,t*24]
       quad(pt(a,t),pt(b,t),pt(b,w),pt(a,w),j===0||j===11?hip:tiles,[uv(a,t),uv(b,t),uv(b,w),uv(a,w)])
     }
   }
 }
 return finish()
}

// An open skirt under a smaller, steep tent roof. Each eave curves up at
// the corners. The lantern wall connects the two tiers without a gap.
function pavilionRoof(f,y,rise){
 const {point,quad,finish}=roofMesh(f,y,true)
 const tile=new T.Color(0x4c585d),trim=new T.Color(0x30695f),ridge=new T.Color(0x888985)
 const red=new T.Color(0x88382b),gold=new T.Color(0xd6ac62)
 for(let side=0;side<4;side++){
   function at(q,scale,h){
     const a=side%2?q:1,b=side%2?1:q,k=side<2?1:-1
     return point(a*k*scale*(f.w*.5+1.15),h*rise,b*k*scale*(f.d*.5+1.15))
   }
   for(let i=0;i<16;i++){
     const a=i/8-1,b=a+.125
     const band=(first,last,color,uv)=>quad(first(a),first(b),last(b),last(a),color,uv)
     band(q=>at(q,.52,.22),q=>at(q,.52,.43),red)
     for(const top of [false,true]){
       const ring=(t,h=0)=>q=>at(q,top?.68-.66*t:1-.51*t,
         (top?.41:0)+(top?.52:.26)*t**1.7+.115*Math.abs(q)**5*(1-t)**3+h)
       band(ring(0,-.046),ring(0),trim)
       band(ring(0,-.046),()=>at(0,0,(top?.41:0)-.046),red)
       const uv=(q,t)=>[q*(side%2?f.w:f.d)*(top?.68-.66*t:1-.51*t)/.51,t*12]
       for(let j=0;j<8;j++){
         const t=j/8,v=(j+1)/8
         band(ring(t),ring(v),i===0||i===15?ridge:tile,[uv(a,t),uv(b,t),uv(b,v),uv(a,v)])
       }
     }
     band(q=>at(q,.023,.92),()=>at(0,0,1),gold)
   }
 }
 return finish()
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

// Build the terrace and its parapet together. The profile needs only its
// visible faces, rather than three overlapping boxes for every wall.
export function flatRoof(p,y,tint,limits){
 const {quad,triangle,finish}=roofMesh({a:0,x:0,z:0},y,true)
 const rings=[p.poly,...p.courts||[]]
 const outlines=rings.map(r=>{
   const pts=r.map(([x,z])=>new T.Vector2(x,z))
   const shared=limits?.get(r)
   if(!shared)return pts
   // End hidden slabs just inside the wall so the edge cannot sparkle
   // through the glass at a shallow angle. Leave the footprint intact.
   const inset=(T.ShapeUtils.area(pts)>0)===(r===p.poly)?.03:-.03
   shared.forEach((_,i)=>{
     const j=(i+1)%r.length,[x,z]=r[i],[u,v]=r[j]
     const normal=new T.Vector2(z-v,u-x).setLength(inset)
     pts[i].add(normal);pts[j].add(normal)
   })
   return pts
 })
 const points=outlines.flat()
 const vertices=points.map(p=>[p.x,y,p.y])
 const uv=points.map(p=>[p.x/10,p.y/10])
 const surface=new T.Color(tint),trim=new T.Color(0xc9c6bc),stone=new T.Color(0xe3dfd4)
 const shadow=new T.Color(0x817c71)
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(outlines[0],outlines.slice(1))){
   triangle(vertices[i],vertices[j],vertices[k],surface,uv[i],uv[j],uv[k])
 }
 const profile=[[-.38,.02],[-.14,.02],[-.14,.28],[.2,.35],[.2,.255],[.14,.255],[.14,-.11],[0,-.11]]
 const colors=[shadow,trim,stone,stone,shadow,trim,shadow]
 for(const r of rings)for(let i=0;i<r.length;i++){
   // The terrace continues inside the taller wing. Its parapet would
   // otherwise project through the windows on the shared exterior.
   if(limits?.get(r)?.[i]!==undefined)continue
   const [x,z]=r[i],[u,v]=r[(i+1)%r.length]
   const l=Math.hypot(u-x,v-z)
   if(l<.02)continue
   const c=(u-x)/l,s=(v-z)/l
   const edge=t=>profile.map(([w,h])=>[x+c*t+s*w,y+h,z+s*t-c*w])
   const a=edge(-.075),b=edge(l+.075)
   for(let j=0;j<colors.length;j++)quad(a[j],b[j],b[j+1],a[j+1],colors[j])
 }
 return finish()
}
