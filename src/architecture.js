import {compound} from './compounds.js'
// Dimensions in metres. A building outline may describe only the podium.
// Keep the base, wall and peak heights separate for stepped roofs.
function section(raw,defaults){
 const roof=raw.roof||defaults.roof
 const sloped=roof&&roof!=='flat'
 const levels=raw.levels||defaults.levels
 const min=raw.minHeight||0
 const rise=sloped?(raw.rise||Math.min(4,raw.height?raw.height*.22:levels*1.6+1)):0
 const height=raw.height||Math.max(min+rise+1,levels*defaults.story+rise+(sloped?0:.65))
 return {...raw,roof,levels,height,min,rise,peak:height,wall:height-rise}
}
export function architecture(b,defaults){
 const base=section(b,defaults)
 const group=compound(base)
 if(group)return {...group,highest:group.solids[0],base,parts:[]}
 const parts=(b.parts||[]).map(p=>section({facade:b.facade,curved:b.curved,...p},{...defaults,levels:p.levels||(
   p.height?Math.max(1,Math.round((p.height-(p.rise||0)-(p.minHeight||0))/defaults.story)):defaults.levels)}))
 const basePolys=b.rest||[{poly:b.poly,courts:b.courts}]
 const solids=[...basePolys,...b.annex.map(poly=>({poly}))].map(r=>({...base,...r,courts:r.courts||[]}))
 solids.push(...parts)
 const highest=solids.reduce((best,p)=>p.height>best.height?p:best)
 return {solids,parts,highest,base}
}

// A large outline can include a taller wing mapped separately. On a shared
// exterior edge, fit the lower facade below the start of the higher one.
// Values are wall tops relative to each building's own foundation.
export function facadeLimits(buildings){
 const limits=new Map(),covered=new Map(),sections=[]
 for(const b of buildings)for(const v of b.solids){
   if(!b.boya&&!v.open&&v.wall>v.min+.01)sections.push({v,datum:b.datum,top:b.datum+v.wall})
 }
 sections.sort((a,b)=>b.top-a.top)
 for(const {v,datum,top} of sections){
   for(const ring of [v.poly,...v.courts||[]]){
     // Normalize winding so courtyard walls match even in reverse order.
     // Neighbouring buildings on opposite sides of a wall stay independent.
     const area=ring.reduce((s,[x,z],i)=>s+x*ring[(i+1)%ring.length][1]-z*ring[(i+1)%ring.length][0],0)
     const forward=(area>0)===(ring===v.poly)
     for(let i=0;i<ring.length;i++){
       const a=ring[i],b=ring[(i+1)%ring.length]
       const key=forward?a+':'+b:b+':'+a
       const ceiling=covered.get(key)??Infinity
       if(ceiling<top){
         if(!limits.has(ring))limits.set(ring,[])
         limits.get(ring)[i]=Math.max(v.min,ceiling-datum)
       }
       covered.set(key,Math.min(ceiling,v.min?datum+v.min:-Infinity))
     }
   }
 }
 return limits
}

// The mapped long axis determines the ridge direction for rectangular roofs.
export function roofFrame(poly){
 let best
 for(let k=0;k<poly.length;k++){
  const [x,z]=poly[k],[u,v]=poly[(k+1)%poly.length]
  if(Math.hypot(x-u,z-v)<.05)continue
  const a=Math.atan2(v-z,u-x),c=Math.cos(a),s=Math.sin(a)
  const U=poly.map(([x,z])=>x*c+z*s),V=poly.map(([x,z])=>z*c-x*s)
  const a0=Math.min(...U),a1=Math.max(...U),b0=Math.min(...V),b1=Math.max(...V)
  const w=a1-a0,h=b1-b0,area=w*h
  if(best&&best.area<=area)continue
  const mx=(a0+a1)/2,mz=(b0+b1)/2
  best={x:mx*c-mz*s,z:mx*s+mz*c,a:w>=h?a:a+Math.PI/2,w:Math.max(w,h),d:Math.min(w,h),area}
 }
 return best
}

// Only use shared vertices on straight walls where the approach comes from
// outside. A footpath endpoint is evidence for a door, not an access rule.
export function pathDoors(roads){
 const nodes=new Map()
 for(const {path,width} of roads){
   if(width>4||path.length<2)continue
   for(const [a,b] of [[path[0],path[1]],[path.at(-1),path.at(-2)]]){
     const key=a.join(',')
     if(!nodes.has(key))nodes.set(key,[])
     nodes.get(key).push(b)
   }
 }
 return poly=>{
   const doors=[]
   for(let i=0;i<poly.length;i++){
     const [x,z]=poly[i],paths=nodes.get(poly[i].join(','))
     if(!paths)continue
     const [a,b]=poly.at(i-1),[u,v]=poly[(i+1)%poly.length]
     const left=Math.hypot(x-a,z-b),right=Math.hypot(u-x,v-z)
     const span=Math.min(left,right)
     if(span<1.42||((x-a)*(u-x)+(z-b)*(v-z))/(left*right)<.995)continue
     const angle=Math.atan2(v-b,u-a),nx=Math.sin(angle),nz=-Math.cos(angle)
     if(!paths.some(([p,q])=>(p-x)*nx+(q-z)*nz>.65*Math.hypot(p-x,q-z)))continue
     doors.push({x,z,nx,nz,angle,width:Math.min(3.4,span*1.5),span})
   }
   return doors.sort((a,b)=>b.span-a.span)
 }
}

// Open-sided structures share the positions of the rendered columns with
// the walking model. A pavilion has four posts and a shelter has several bays.
export function supportsFor(p){
 const f=roofFrame(p.poly),c=Math.cos(f.a),s=Math.sin(f.a)
 const pavilion=p.roof==='tiered'
 const n=pavilion?1:Math.ceil(f.w/5.8),inset=pavilion?.8:.42
 const posts=[]
 for(let i=0;i<=n;i++)for(const sign of [-1,1]){
   const u=(i/n-.5)*(f.w-2*inset),v=sign*(f.d*.5-inset)
   posts.push({x:f.x+c*u-s*v,z:f.z+s*u+c*v,a:f.a,r:pavilion?.26:.1})
 }
 return posts
}
