import * as T from 'three'

// The West Gate follows its mapped orientation and three openings.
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
