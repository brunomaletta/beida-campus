import {westGate} from './yanyuan.js'
import * as T from 'three'

function inscription(scene,gate,u,h,w,front,base){
 const c=document.createElement('canvas');c.width=160;c.height=768
 const ctx=c.getContext('2d')
 ctx.fillStyle='#f3eee1';ctx.fillRect(0,0,160,768)
 ctx.strokeStyle=gate.machikouEast?'#dfdbcd':'#322f2c';ctx.lineWidth=11;ctx.strokeRect(3,3,154,762)
 ctx.strokeStyle=gate.machikouEast?'#dfdbcd':'#ab8852';ctx.lineWidth=2;ctx.strokeRect(12,12,136,744)
 ctx.font='bold 112px "Kaiti SC","KaiTi","Noto Serif CJK SC",serif'
 ctx.fillStyle=gate.machikouEast?'#bd2528':'#542421';ctx.textAlign='center';ctx.textBaseline='middle'
 Array.from('北京大学').forEach((ch,i)=>ctx.fillText(ch,80,142+i*164))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const sign=new T.Mesh(new T.PlaneGeometry(gate.machikouEast?.19*h:.113*h,gate.machikouEast?.65*h:.54*h),new T.MeshBasicMaterial({map}))
 const [x,z]=gate.pos(u,front*(w*.5+.055))
 sign.position.set(x,base+h*.46,z);sign.rotation.y=-gate.yaw+(front===1?0:Math.PI)
 scene.add(sign)
}

export function gatesModel(d,scene,box,bulb,targets){
 const iron=0x29373a,cream=0xe8e3d6,steel=0x424a49,gold=0xcaa05c
 for(const gate of d.entrances){
   const {grand,yaw,span,outer,height:h,side,pos}=gate
   const brick=d.isOld?0x975040:0x797973
   const y=d.ground(...gate.center)
   function part(l,v,r,w,h,depth,color,slope=0,glow=false){
     const [x,z]=pos(l,r)
     ;(glow?bulb:box)(x,y+v,z,w,h,depth,color,yaw,slope)
   }
   function beam(a,b,c,e,depth,thick,color){
     part((a+c)/2,(b+e)/2,depth,Math.hypot(c-a,e-b)+.025,thick,.105,color,Math.atan2(e-b,c-a))
   }
   function tower(u,high,width,main){
     const w=width
     part(u,high*.45,0,w,.9*high,w,brick)
     part(u,.03,0,w*1.23,.95,w*1.23,cream)
     part(u,.58,0,w*1.14,.19,w*1.14,0xc6c1b6)
     for(let i=0;i<14;i++)part(u,.75+(high*.73-.75)*i/14,0,w+.02,.026,w+.02,0x494846)
     for(let i of [-1,1])for(let j of [-1,1])part(u+i*w*.44,high*.42,j*w*.44,w*.17,high*.69,w*.17,0xabab9d)
     part(u,high*.77,0,w*1.09,.16,w*1.09,cream)
     part(u,high*.815,0,w*1.035,high*.077,w*1.035,0xd8d7ce)
     part(u,high*.86,0,w*1.18,.13,w*1.18,0xb2afa6)
     part(u,high*.89,0,w*1.24,.16,w*1.24,cream)
     if(!d.isOld){
       for(let k=0;k<8;k++){
         const size=w*(1.29-k*.13)
         part(u,high*.9+.042*k,0,size,.052,size,cream)
       }
     }
     part(u,high*.9+.4,0,w*.3,.14,w*.3,gold)
     part(u,high*.9+.58,0,w*.22,.3,w*.22,cream,0,true)
     if(main)for(const front of [-1,1])inscription(scene,gate,u,high,w,front,y)
   }
   function arch(center,half,level,rise){
     for(let i=0;i<16;i++){
       const curve=j=>level+rise*(1-(j/8-1)**2)
       const x=center-half+half*i/8,y1=curve(i),y2=curve(i+1)
       for(const dy of [0,.41])beam(x,y1+dy,x+half/8,y2+dy,0,.095,iron)
       beam(x,y1+(i%2?.41:0),x+half/8,y2+(i%2?0:.41),0,.053,steel)
     }
     part(center,level+rise+.37,0,.32,.32,.18,gold,Math.PI/4)
   }
   if(gate.machikouEast){
     // PKU's 2021 completion photographs show square granite posts,
     // stepped caps, red lettering and pale steelwork with no overhead arch.
     const metal=0xc1ced7
     for(const sign of [-1,1]){
       for(const u of [sign*span,sign*outer]){
         const w=Math.abs(u)===span?1.58:1.35
         part(u,h*.46,0,w,h*.92,w,0xc4b9ac)
         for(let k=1;k<=8;k++)part(u,.43*k,0,w+.025,.024,w+.025,0x918579)
         part(u,h-.38,0,w+.17,.14,w+.17,0xf0eadd)
         part(u,h-.21,0,w+.09,.21,w+.09,0xd4cabe)
         part(u,h-.065,0,w+.33,.13,w+.33,0xf3ecdf)
       }
       for(const front of [-1,1])inscription(scene,gate,sign*span,h,1.58,front,y)
       const length=gate.width-outer
       for(let j=0;j<=20;j++){
         const f=j/20,top=3.06+.3*Math.cos(f*Math.PI*2)
         part(sign*(outer+f*length),top/2,0,.065,top,.075,metal)
         if(j<20)beam(sign*(outer+f*length),top,sign*(outer+(f+.05)*length),3.06+.3*Math.cos((f+.05)*Math.PI*2),0,.11,metal)
       }
       for(const v of [.16,1.47,1.65])part(sign*(outer+length/2),v,0,length,.1,.13,metal)
       // Fold the gate leaves back along the driveway for the walk-through.
       const u=sign*(span-.96)
       for(let j=0;j<=13;j++)part(u,1.75,-j*.31,.09,3.27,.073,metal)
       for(const v of [.16,1.47,1.65,3.37])part(u,v,-2.02,.13,.095,4.15,metal)
     }
   }else if(gate.west)westGate(scene,gate,part,y)
   else{
     for(const dir of [-1,1]){
       tower(dir*span,h,grand?1.96:1.28,true)
       tower(dir*outer,h*.79,grand?1.49:1.08,false)
       arch(dir*(span+side/2),side/2,h*.58,grand?1.25:.57)
       const length=gate.width-outer
       part(dir*(outer+length/2),.06,0,length,.67,.63,brick)
       part(dir*(outer+length/2),.44,0,length,.18,.79,cream)
       for(let j=0;j<length;j+=.31)part(dir*(outer+j),1.16,0,.06,1.58,.06,iron)
       for(const v of [.7,1.66,1.81])part(dir*(outer+length/2),v,0,length,.065,.09,iron)
       part(dir*gate.width,.78,0,.66,2.42,.66,brick)
       part(dir*gate.width,2.06,0,.82,.2,.82,cream)
       for(let j=0;j<10;j++){
         const s=dir*(span-(grand?1.14:.78))
         part(s,1.14,-j*.3,.08,2.15,.072,iron)
         part(s,2.24,-j*.3,.1,.11,.1,gold)
       }
       for(const v of [.3,1.65,2.01])part(dir*(span-(grand?1.14:.78)),v,-1.35,.095,.08,2.84,iron)
     }
     if(!grand)arch(0,span,h*.73,.84)
   }
   const pick=new T.Mesh(new T.BoxGeometry(gate.width*2,h,2),new T.MeshBasicMaterial({visible:false}))
   pick.position.set(gate.center[0],y+h/2,gate.center[1]);pick.rotation.y=-yaw
   pick.userData.place=gate;targets.push(pick);scene.add(pick)
 }
}
