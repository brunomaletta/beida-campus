import * as T from 'three'

// Keep instances with nearby origins together so Three can skip whole cells
// outside the camera frustum. Shared materials and geometries are retained.
export function localInstances(scene,geometry,material,rows,position,write,shadows=false){
 const cells=new Map()
 rows.forEach((row,index)=>{
   const [x,z]=position(row)
   const key=Math.floor(x/300)+','+Math.floor(z/300)
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(index)
 })
 const group=new T.Group()
 for(const indices of cells.values()){
   const mesh=new T.InstancedMesh(geometry,material,indices.length)
   mesh.castShadow=shadows;mesh.receiveShadow=true
   indices.forEach((index,i)=>write(mesh,i,rows[index],index))
   mesh.computeBoundingSphere()
   group.add(mesh)
 }
 scene.add(group)
 return group
}
