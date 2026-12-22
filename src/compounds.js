// Vertex groups in the local OSM outlines. These are modeled wings, not
// independently surveyed building parts. Edges follow the existing footprint.
const courts=new Map([
 [272364819,[9,0,2,4,6,8]], [272364820,[8,0,1,3,5,7]],
 [272364821,[9,0,1,3,5,7]], [272364822,[0,1,2,4,6,8]],
 [272364823,[1,2,3,5,7,0]], [272364824,[1,2,3,5,7,0]]
])

// Project a junction back to a straight exterior wall.
function project([x,z],[a,b],[u,v]){
 const dx=u-a,dz=v-b,q=((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)
 return [a+dx*q,b+dz*q]
}
function courtyard(base,indices){
 const p=base.poly,[i,j,k,l,m,n]=indices
 const a=project(p[l],p[j],p[k]),b=project(p[m],p[n],p[i])
 const side={...base,levels:1,wall:4.25,rise:3.15,height:7.4,peak:7.4}
 const solids=[
   {...base,poly:[p[i],p[j],a,b]},
   {...side,poly:[a,p[k],p[k+1],p[l]]},
   {...side,poly:[p[m],p[(n+p.length-1)%p.length],p[n],b]}
 ]
 // The low wall spans the open end of the court. The entry faces the lawn.
 const [x,z]=p[k+1],[u,v]=p[(n+p.length-1)%p.length]
 const angle=Math.atan2(v-z,u-x),c=Math.cos(angle),s=Math.sin(angle)
 // Line up the gate and hall with the footpath endpoint on the inner wall.
 const [dx,dz]=p[l+1]
 const offset=(dx-x)*c+(dz-z)*s
 const cx=x+c*offset,cz=z+s*offset,span=Math.hypot(u-x,v-z)
 const sides=[offset,span-offset]
 const pos=(w,r)=>[cx+c*w+s*r,cz+s*w-c*r]
 const local=(x,z)=>[(x-cx)*c+(z-cz)*s,(x-cx)*s-(z-cz)*c]
 return {solids,entry:{angle,sides,pos,local,door:local(dx,dz)[1]}}
}

export function compound(base){
 const p=base.poly,indices=courts.get(base.id)
 if(indices)return courtyard(base,indices)
 const at=(indexes,settings={})=>({...base,...settings,poly:indexes.map(i=>p[i])})
 if(base.id===240832216){
   // Beigong's central block already has its own outline (1086578218).
   // Use the outer record for its two flanking roofs only.
   return {solids:[at([0,1,2,11]),at([5,6,7,8])]}
 }
 if(base.id===240832226){
   const rise=6,wall=base.wall-2.3
   const side={roof:'hipped',rise,wall,height:wall+rise,peak:wall+rise}
   return {solids:[at([2,3,8,9]),at([4,5,6,7],side),at([10,11,0,1],side)]}
 }
 if(base.id===445012604){
   const a=project(p[2],p[7],p[8]),b=project(p[4],p[7],p[8])
   return {solids:[
     {...base,poly:[p[2],p[4],b,a]},
     {...base,poly:[p[0],p[1],a,p[8]]},
     {...base,poly:[p[5],p[6],p[7],b]}
   ]}
 }
 if(base.id===272362583){
   return {solids:[
     at([0,1,2,13]),at([3,5,10,12],{roof:'gabled',rise:2.8,height:base.wall+2.8,peak:base.wall+2.8}),
     at([6,7,8,9],{rise:5.4,height:base.wall+5.4,peak:base.wall+5.4})
   ]}
 }
}

// Each position has a single cross section. Only the open passage has
// both an underside and a landing surface. Allow headroom below the beam.
const passage={top:4.1,clearance:2.52},post={top:4.1},wall={top:1.83}
export function entryProfile(entry,x,z){
 const [a,b]=entry.local(x,z),u=Math.abs(a),r=Math.abs(b)
 if(u>entry.sides[a>0?1:0]+.18||r>1.34)return null
 if(u>2.38)return r<.44?wall:null
 if(u>1.45&&r<(u<2.08?.61:.44))return post
 return passage
}
