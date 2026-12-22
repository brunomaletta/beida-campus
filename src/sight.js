import * as T from 'three'

// Static world-space index for roofs, façades, signs and gate pick volumes.
// A query keeps just the nearest hit. It never creates or sorts a list of
// intersections. Roof landings reuse the same subtree as label visibility.
const cache=new WeakMap()
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),point=new T.Vector3()
function branch(left,right){
 const bounds=left.bounds.clone().union(right.bounds)
 return {bounds,left,right}
}
export function surface(mesh){
 if(cache.has(mesh))return cache.get(mesh)
 mesh.updateWorldMatrix(true,false)
 const {attributes,index}=mesh.geometry
 const vertices=mesh.matrixWorld.equals(identity)?attributes.position:attributes.position.clone().applyMatrix4(mesh.matrixWorld)
 const indices=index?.array
 // Procedural roofs are emitted in contiguous strips. Splitting those
 // strips preserves locality without reordering the geometry used by WebGL.
 function split(first,end){
   if(end-first>36){
     const mid=first+3*Math.floor((end-first)/6)
     return branch(split(first,mid),split(mid,end))
   }
   const bounds=new T.Box3()
   for(let i=first;i<end;i++)bounds.expandByPoint(a.fromBufferAttribute(vertices,indices?indices[i]:i))
   return {bounds,first,end,vertices,indices,mesh}
 }
 const root=split(0,index?.count??vertices.count)
 cache.set(mesh,root)
 return root
}
const identity=new T.Matrix4()
export function sceneIndex(meshes){
 function combine(nodes){
   if(nodes.length===1)return nodes[0]
   const box=new T.Box3()
   for(const n of nodes)box.union(n.bounds)
   const axis=box.max.x-box.min.x>box.max.z-box.min.z?'x':'z'
   const center=n=>n.bounds.min[axis]+n.bounds.max[axis]
   nodes.sort((x,y)=>center(x)-center(y))
   const i=nodes.length>>1
   return branch(combine(nodes.slice(0,i)),combine(nodes.slice(i)))
 }
 return meshes.length?combine(meshes.map(surface)):null
}
export function closest(root,ray,limit=Infinity){
 let distance=limit,object=null
 function visit(node){
   const {bounds,left}=node
   if(!ray.intersectBox(bounds,point))return
   if(!bounds.containsPoint(ray.origin)&&ray.origin.distanceToSquared(point)>distance*distance)return
   if(left){visit(left);visit(node.right);return}
   const {vertices,indices,first,end,mesh}=node
   const side=mesh.material.side
   for(let i=first;i<end;i+=3){
     a.fromBufferAttribute(vertices,indices?indices[i]:i)
     b.fromBufferAttribute(vertices,indices?indices[i+1]:i+1)
     c.fromBufferAttribute(vertices,indices?indices[i+2]:i+2)
     const hit=side===T.BackSide?ray.intersectTriangle(c,b,a,true,point):ray.intersectTriangle(a,b,c,side!==T.DoubleSide,point)
     if(!hit)continue
     const d=point.distanceTo(ray.origin)
     if(d<distance){distance=d;object=mesh}
   }
 }
 if(root)visit(root)
 return object?{object,distance}:null
}

// Movement samples each roof before rendering combines the wings. Return
// the roof elevation relative to the building foundation.
export function roofSurface(mesh,volume,b){
 const root=surface(mesh)
 const down=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0))
 let x0,z0,last
 return (x,z)=>{
   if(x===x0&&z===z0)return last
   down.origin.set(x,b.top+2,z)
   const hit=closest(root,down)
   last=hit?down.origin.y-hit.distance-b.datum:volume.wall
   x0=x;z0=z
   return last
 }
}

// Run only on selection or a preset change. In a tight courtyard a low
// elevation can show the back of a neighbour instead of the requested hall.
export function inspectionView(root,place,aspect,yaw,pitch){
 const [x,z]=place.center,alt=place.height*.45
 const dist=Math.max(3.15*place.radius+7,place.height*2.1+place.radius,
   2.75*place.radius/aspect)
 const target=new T.Vector3(x,place.datum+alt,z)
 const ray=new T.Ray()
 while(pitch<.92){
   const run=dist*Math.cos(pitch)
   ray.origin.set(x-run*Math.sin(yaw),target.y+dist*Math.sin(pitch),z+run*Math.cos(yaw))
   ray.direction.subVectors(target,ray.origin).normalize()
   const hit=closest(root,ray,dist)
   const obstacle=hit?.object.userData.place
   if(!hit||obstacle===place||hit.distance>dist-.24*place.radius)break
   if(place.complex&&obstacle?.complex===place.complex)break
   pitch+=.085
 }
 return {x,z,dist,yaw,pitch,alt}
}
