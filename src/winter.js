import {localInstances} from './instances.js'
import * as T from 'three'

// A single reusable, tapered branch mesh in tree-local units. The same trunk
// and position are retained across seasons.
export function bareCrown(simple=false){
 const vertices=[],colors=[]
 function branch(a,b,r,s){
   const axis=b.clone().sub(a).normalize()
   const u=new T.Vector3(1,0,0).cross(axis).normalize(),v=axis.clone().cross(u)
   function vertex(p,w,i){
     const t=i*2*Math.PI/3
     const q=p.clone().addScaledVector(u,w*Math.cos(t)).addScaledVector(v,w*Math.sin(t))
     vertices.push(q.x,q.y,q.z)
     const snow=q.y>p.y+.001
     colors.push(...(snow?[.73,.77,.81]:[.16,.12,.085]))
   }
   for(let i=0;i<3;i++){
     vertex(a,r,i);vertex(a,r,i+1);vertex(b,s,i)
     vertex(b,s,i);vertex(a,r,i+1);vertex(b,s,i+1)
   }
 }
 const P=(x,y,z)=>new T.Vector3(x,y,z)
 if(simple)branch(P(0,.44,0),P(.015,.95,.01),.014,.003)
 for(let i=0;i<9;i++){
   const t=i*2.4,h=.34+.053*i,w=.247-.012*i
   const start=P(0,h,0),mid=P(w*.55*Math.cos(t),h+.11,w*.55*Math.sin(t))
   if(simple===(i%2===0))branch(start,mid,.011,.0065)
   if(simple)continue
   for(const sign of [-1,1]){
    const a=t+sign*.45
    const tip=P(w*Math.cos(a),h+(sign===1?.23:.18),w*Math.sin(a))
    branch(mid,tip,.0067,.003)
    for(const fork of [-1,1]){
      branch(tip,tip.clone().add(P(.072*Math.cos(a+fork),.072+.026*fork,.072*Math.sin(a+fork))),.003,.0008)
    }
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}

export function snowCoating(mat,winter){
 mat.onBeforeCompile=shader=>{
   shader.uniforms.isWinter=winter
   shader.fragmentShader='uniform float isWinter;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float coverage=smoothstep(.50,.92,abs(inverseTransformDirection(normal,viewMatrix).y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.91,.98),coverage*isWinter);
   `)
 }
 return mat
}

// Keep detailed twigs close to the camera. A simplified forked trunk remains
// visible on distant trees without sending every twig to the GPU.
export function winterTrees(scene){
 const material=new T.MeshLambertMaterial({vertexColors:true})
 const matrices=[],transform=new T.Object3D()
 let close,far,px=Infinity,py=Infinity,pz=Infinity
 function add(x,y,z,w,h){
   transform.position.set(x,y,z)
   transform.scale.set(w,h,w)
   transform.rotation.y=(x+z)*4.3
   transform.updateMatrix()
   matrices.push(transform.matrix.clone())
 }
 function done(){
   close=new T.InstancedMesh(bareCrown(),material,matrices.length)
   close.frustumCulled=false;close.count=0
   far=localInstances(scene,bareCrown(true),material,matrices,
     m=>[m.elements[12],m.elements[14]],(mesh,i,m)=>mesh.setMatrixAt(i,m))
   scene.add(close)
 }
 function visible(value){far.visible=close.visible=value}
 function update({x,y,z}){
   if(!close.visible||Math.hypot(px-x,py-y,pz-z)<20)return
   px=x;py=y;pz=z
   close.count=0
   if(y<180)for(const m of matrices){
     const e=m.elements
     if((x-e[12])**2+(y-e[13])**2+(z-e[14])**2<160**2)close.setMatrixAt(close.count++,m)
   }
   close.instanceMatrix.needsUpdate=true
 }
 return {add,done,visible,update}
}
