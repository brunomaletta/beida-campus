import * as T from 'three'

// Hand-built interpretations of the two landmarks on their OSM footprints.
export function westGate(scene,gate,part,y){
 const red=0xa42620,deep=0x741f19,tile=0x505861,green=0x195c54,gold=0xe2b96b
 const stone=0xd4d0c6
 for(const sign of [-1,1]){
   for(const u of [gate.span,gate.outer]){
    for(const z of [-3.75,0,3.75]){
     part(sign*u,2.92,z,.62,5.84,.62,red)
     part(sign*u,.22,z,.85,.52,.85,stone)
     part(sign*u,5,z,.98,.18,.98,deep)
     part(sign*u,5.26,z,1.21,.32,1.21,green)
     part(sign*u,5.5,z,1.56,.14,1.46,gold)
    }
    // Open red leaves, with brass studs on the street-facing edges.
    part(sign*u,2.33,-1.38,.38,4.66,3,red)
    for(let j=0;j<8;j++)part(sign*u, .6+j*.5,.18,.13,.13,.12,gold)
   }
   part(sign*8.53,2.52,0,.96,5.04,8.65,red)
   part(sign*12.25,1.29,0,6.9,2.58,.9,red)
   part(sign*12.25,2.62,0,7.22,.29,1.15,tile)
   part(sign*12.25,.34,0,7.22,.68,1,stone)
   const z=sign*3.88
   part(0,5,z,17.4,.93,.68,red)
   part(0,5.63,z,18.45,.36,.85,green)
   for(let i=-9;i<=9;i++){
     part(i,5.97,z,.61,.38,1.78,deep)
     part(i,6.1,z,.81,.19,1.9,green)
     part(i,5.65,z+.47*sign,.44,.09,.11,gold)
   }
   const c=document.createElement('canvas');c.width=768;c.height=224
   const ctx=c.getContext('2d')
   ctx.fillStyle='#142330';ctx.fillRect(0,0,768,224)
   ctx.strokeStyle='#c59e58';ctx.lineWidth=11;ctx.strokeRect(6,6,756,212)
   ctx.lineWidth=2;ctx.strokeRect(20,20,728,184)
   ctx.font='bold 151px "Kaiti SC","KaiTi","Noto Serif CJK SC",serif'
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f0d38b'
   ctx.fillText('北京大学',384,116)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   const plaque=new T.Mesh(new T.PlaneGeometry(5.34,1.56),new T.MeshBasicMaterial({map}))
   const [px,pz]=gate.pos(0,sign*4.99)
   plaque.position.set(px,y+5.12,pz);plaque.rotation.y=-gate.yaw+(sign===1?0:Math.PI);scene.add(plaque)
 }
 // Overlapping tile courses sweep up at the corners and narrow at the ridge.
 for(let j=0;j<32;j++){
   const t=j/32,h=6.25+2.65*t**1.58,z=(1-t)*5.46,w=10.52-t*3.3
   for(const sign of [-1,1]){
    part(0,h,sign*z,2*w-.2,.34,.26,j%4===0?0x434b52:tile)
    for(const side of [-1,1]){
     part(side*(w-.15),h+.22,sign*z,.49,.48,.5,0x636a6d)
     part(side*(w-.16),h+.39+(1-t)**5*.59,sign*z,.3,.42,.39,tile)
    }
   }
 }
 part(0,9,0,15.22,.59,.59,tile)
 for(const s of [-1,1])part(s*7.42,9.3,0,.65,.98,.59,tile)
}

export function boyaTower(b,scene,box,targets){
 const [x,z]=b.center,y=b.top-b.height
 const scale=b.height/31
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 const xyz=[],colors=[]
 // Each tapered octagon has eight faces. The stacked ledges share one draw call.
 function ring(bottom,top,r1,r2,color){
   const tint=new T.Color(color)
   const vertex=(u,h,r)=>{
    const a=(u+.5)*Math.PI/4-.042
    xyz.push(x+Math.sin(a)*r,y+h*scale,z+Math.cos(a)*r)
    colors.push(tint.r,tint.g,tint.b)
   }
   for(let i=0;i<8;i++){
    vertex(i,bottom,r1);vertex(i+1,bottom,r1);vertex(i+1,top,r2)
    vertex(i,bottom,r1);vertex(i+1,top,r2);vertex(i,top,r2)
   }
 }
 ring(-.5,.58,6.9,6.9,0xb7b2a4);ring(.58,1,6.9,5.48,0x938777)
 ring(1,7.62,5.48,5.1,0xb8a996)
 for(let i=0;i<13;i++){
   const v=7.5+1.58*i,r=5.12-.225*i
   ring(v,v+.33,r+.04,r+.91,0x958372)
   ring(v+.33,v+.55,r+.91,r+1,0x544e47)
   ring(v+.55,v+.86,r+1,r-.19,0x79796f)
   ring(v+.86,v+1.59,r-.19,r-.225,0xb9ae9f)
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4-.042,offset=(r-.18)*.924
    box(x+offset*Math.sin(a),y+(v+1.21)*scale,z+offset*Math.cos(a),.37,.6,.075,0x36332c,-a)
    if(i===0){
     const X=x+4.94*Math.sin(a),Z=z+4.94*Math.cos(a)
     box(X,y+3.5*scale,Z,1.53,4.9*scale,.35,0x806c5c,-a)
     box(X,y+3.2*scale,Z,1.17,4.3*scale,.42,0x423832,-a)
     box(X,y+6.25*scale,Z,2.1,.22,.64,0xc0b198,-a)
    }
   }
 }
 ring(28,29.5,2.22,.34,0x686259);ring(29.5,31,.38,0,0x887343)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true
 mesh.userData.place=b;targets.push(mesh);scene.add(mesh)
}
