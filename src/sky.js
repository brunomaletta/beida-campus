import * as T from 'three'
import {clamp,seeded} from './geography.js'

export function sky(scene,data){
 const sky=new T.Mesh(new T.SphereGeometry(5000,40,20),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   uniforms:{horizon:{value:new T.Color()},top:{value:new T.Color()},sun:{value:new T.Vector3()},power:{value:1}},
   vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
    varying vec3 v;uniform vec3 horizon,top,sun;uniform float power;
    void main(){
     vec3 dir=normalize(v);
     float y=max(0.,dir.y);
     float k=max(0.,dot(dir,sun));
     vec3 col=mix(horizon,top,clamp(pow(y,0.65)*1.33,0.,1.));
     col+=vec3(1.0,.76,.42)*power*(.42*pow(k,12.)+.65*pow(k,270.)+smoothstep(.99977,.99986,k));
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`
 }))
 sky.renderOrder=-10;scene.add(sky)
 // Three angular horizon profiles at progressively greater distance.
 const ridges=data.nature.sky.map((row,i)=>{
   const vertices=[],indices=[]
   for(let j=0;j<=row.length;j++){
     const a=j/row.length*2*Math.PI,r=1800+800*i,x=r*Math.cos(a),z=r*Math.sin(a),k=j*2
     vertices.push(x,-12,z,x,r*row[j%row.length]*.000105,z)
     if(j>0)indices.push(k-2,k-1,k,k,k-1,k+1)
   }
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.setIndex(indices)
   const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({color:0xb2c8c3,side:T.DoubleSide,fog:false}))
   mesh.renderOrder=-8-i;mesh.material.transparent=true;mesh.material.depthWrite=false;scene.add(mesh);return mesh
 })
 const sun=new T.DirectionalLight(),fill=new T.HemisphereLight()
 sun.position.set(-500,530,290)
 sun.castShadow=true;sun.shadow.mapSize.set(3072,3072)
 const radius=data.isOld?530:820
 Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:3500})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00036;sun.shadow.normalBias=.5;sun.shadow.radius=2
 scene.add(sun,fill)
 scene.fog=new T.FogExp2(0xf6eddc,.0007)
 const rand=seeded(456),rain=[]
 for(let j=0;j<1800;j++){
   const x=rand()*90-45,y=rand()*58-29,z=rand()*90-45
   rain.push(x,y,z,x-.06,y-.64,z)
 }
 const stratus=new T.BufferGeometry()
 stratus.setAttribute('position',new T.Float32BufferAttribute(rain,3))
 const drops=new T.LineSegments(stratus,new T.LineBasicMaterial({color:0xe2f1ff,transparent:true,opacity:.37}))
 const flakes=new T.BufferGeometry()
 flakes.setAttribute('position',new T.Float32BufferAttribute(rain.filter((_,i)=>i%6<3),3))
 const flake=document.createElement('canvas')
 flake.width=flake.height=32
 const ctx=flake.getContext('2d'),fade=ctx.createRadialGradient(16,16,0,16,16,16)
 fade.addColorStop(0,'#fff');fade.addColorStop(.45,'#fffffff4');fade.addColorStop(1,'#ffffff00')
 ctx.fillStyle=fade;ctx.fillRect(0,0,32,32)
 const snow=new T.Points(flakes,new T.PointsMaterial({map:new T.CanvasTexture(flake),size:.138,color:0xfafcff,transparent:true,opacity:.9,depthWrite:false}))
 scene.add(drops,snow)
 function set(solar,weather,model){
   const alt=solar.up,sunset=clamp(1-Math.abs(alt)*3.9,0,1)
   const day=clamp((alt+.115)*6.6,0,1),mist=weather!=='clear'
   const horizon=new T.Color(0x1e3454).lerp(new T.Color(mist?0xc7d1d8:0xe3f0f2).lerp(new T.Color(0xffc696),sunset),day)
   const u=sky.material.uniforms
   u.horizon.value.copy(horizon);u.top.value.set(0x08122b).lerp(new T.Color(mist?0x8396ae:0x5dabe1),day)
   u.power.value=mist?0:day
   sun.position.set(solar.east,Math.max(.08,alt),solar.south).normalize().multiplyScalar(1580)
   u.sun.value.set(solar.east,alt,solar.south)
   sun.color.set(0xfff1d7).lerp(new T.Color(0xffae70),sunset)
   sun.intensity=(mist?.5:2.46)*day
   fill.color.set(0x849dd5).lerp(new T.Color(0xfffbf3),day)
   fill.groundColor.set(0x625f77).lerp(new T.Color(0xd6c5ab),day)
   fill.intensity=.94+day*.74
   scene.fog.color.copy(horizon);scene.fog.density=weather==='mist'?.00165:weather==='rain'?.00115:.00069
   ridges.forEach((mesh,i)=>mesh.material.color.copy(horizon).lerp(new T.Color(day<.5?0x17243e:0x567778),(.78-i*.18)*(mist?.45:.86)))
   model.materials.forEach(mat=>mat.emissive.set(0xffc77b).multiplyScalar((1-day)*.88))
   model.lamps.emissive.set(0xffc37c).multiplyScalar(1-day)
   drops.visible=weather==='rain'
   snow.visible=weather==='snow'
 }
 function update(camera,t){
   sky.position.copy(camera.position)
   for(const mesh of ridges){
     mesh.position.set(camera.position.x,0,camera.position.z)
     mesh.material.opacity=clamp(1-(camera.position.y-18)/145,0,1)
     mesh.visible=mesh.material.opacity>0
   }
   drops.position.copy(camera.position)
   if(snow.visible){
     snow.position.copy(camera.position)
     const a=flakes.attributes.position
     // Keep flakes in world space as the camera moves, recycling each
     // particle when it leaves the box around the viewer.
     const wrap=v=>v-54*Math.floor(v/54+.5)
     const {x,y,z}=camera.position
     for(let i=0;i<a.count;i++){
       const drift=t*.78+rain[i*6+1]
       const dx=rain[i*6]+t*.52+.56*Math.sin(drift)-x
       const dy=rain[i*6+1]-t*(1.3+i%9*.12)-y
       const dz=rain[i*6+2]+.38*Math.cos(drift)-z
       a.setXYZ(i,wrap(dx),wrap(dy),wrap(dz))
     }
     a.needsUpdate=true
   }
   if(drops.visible){
    const a=stratus.attributes.position
    for(let i=0;i<a.count;i+=2){
     const y=((rain[i*3+1]+29-(t*19)%58+58)%58)-29
     a.setY(i,y);a.setY(i+1,y-.64)
    }
    a.needsUpdate=true
   }
 }
 return {set,update}
}
