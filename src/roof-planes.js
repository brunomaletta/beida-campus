import * as T from 'three'

// Partition an irregular footprint into plane faces. A roof rises from
// every eave at the same pitch until it meets the next slope. In the local
// frame of a wall, distance to its finite span is the upper envelope of
// four planes. Taking the lower envelope over all walls produces continuous
// hips and valleys, including around holes. No rectangular roof is allowed
// to bridge a courtyard.
const value=([a,b,c],[x,z])=>a*x+b*z+c
function split(poly,p,q){
 const high=[],low=[]
 let a=poly.at(-1),h=value(p,a)-value(q,a)
 for(const b of poly){
   const k=value(p,b)-value(q,b)
   if((k>0)!==(h>0)){
     const t=h/(h-k),m=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
     high.push(m);low.push(m)
   }
   ;(k>0?high:low).push(b)
   a=b;h=k
 }
 return [high,low]
}
function lower(out,cell,planes){
 const {poly,slope}=cell
 // Reject whole cells before subdividing. Only clip the region where the
 // new wall contributes a nearer surface.
 const cutters=[]
 for(const plane of planes){
   let positive=false,negative=false
   for(const point of poly){
     const d=value(slope,point)-value(plane,point)
     if(d>1e-7)positive=true
     if(d< -1e-7)negative=true
   }
   if(!positive){out.push(cell);return}
   if(negative)cutters.push(plane)
 }
 let region=poly
 const fragments=[]
 for(const plane of cutters){
   const [inside,outside]=split(region,slope,plane)
   if(inside.length<3){out.push(cell);return}
   if(outside.length>=3)fragments.push({poly:outside,slope})
   region=inside
 }
 out.push(...fragments)
 for(const plane of planes){
   let face=region
   for(const other of planes){
     if(other===plane)continue
     if(face.every(v=>value(plane,v)>=value(other,v)-1e-7))continue
     face=split(face,plane,other)[0]
     if(face.length<3)break
   }
   if(face.length>=3)out.push({poly:face,slope:plane})
 }
}

export function compoundRoof(p,y){
 const rings=[p.poly,...p.courts||[]]
 const ring=pts=>pts.map(([x,z])=>new T.Vector2(x,z))
 const points=rings.flat()
 let cells=T.ShapeUtils.triangulateShape(ring(p.poly),rings.slice(1).map(ring)).map(tri=>({
   poly:tri.map(i=>points[i]),slope:[0,0,1e5]
 }))
 const walls=[]
 for(const pts of rings)for(let i=0;i<pts.length;i++){
   const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length]
   const l=Math.hypot(u-x,v-z)
   if(l<.01)continue
   const a=(u-x)/l,b=(v-z)/l,c=b*x-a*z,t=a*x+b*z
   walls.push({l,planes:[[-b,a,c],[b,-a,-c],[-a,-b,t],[a,b,-t-l]]})
 }
 for(const wall of walls.sort((a,b)=>b.l-a.l)){
   const next=[]
   for(const cell of cells)lower(next,cell,wall.planes)
   cells=next
 }
 let peak=0
 for(const {poly,slope} of cells)for(const q of poly)peak=Math.max(peak,value(slope,q))
 const pos=[],rgb=[],uv=[],tint=new T.Color(0x596876)
 const pitch=p.rise/Math.max(.01,peak),run=Math.hypot(pitch,1)
 for(const {poly,slope} of cells){
   const [a,b]=slope
   function vertex(q){
     const [x,z]=q,d=Math.max(0,value(slope,q))
     pos.push(x,y+d*pitch,z)
     rgb.push(tint.r,tint.g,tint.b)
     uv.push((b*x-a*z)/.32,d*run/.30)
   }
   for(let i=2;i<poly.length;i++){
     const [a,b]=poly[0],[c,d]=poly[i-1],[e,f]=poly[i]
     if(Math.abs((c-a)*(f-b)-(d-b)*(e-a))<1e-7)continue
     vertex(poly[0]);vertex(poly[i-1]);vertex(poly[i])
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.computeVertexNormals()
 return g
}
