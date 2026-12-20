import * as T from 'three'

// Yanyuan's east façade. Coordinates are relative to the mapped central door.
// Positive u goes toward the north pavilion, v faces the plaza.
const a=-Math.PI/2-Math.PI/72,c=Math.cos(a),s=Math.sin(a)
export const plazaPoint=(u,v)=>[38.1+c*u-s*v,123.76+s*u+c*v]
export function inPlaza(x,z){
 const u=c*(x-38.1)+s*(z-123.76),v=c*(z-123.76)-s*(x-38.1)
 return v>-.3&&v<84&&Math.abs(u)<(v<42?39:17)
}
export function plazaHeight(x,z){
 const u=c*(x-38.1)+s*(z-123.76),v=c*(z-123.76)-s*(x-38.1)
 if(v<0||v>33||Math.abs(u)>34)return 0
 const distance=Math.min(33-v,34-Math.abs(u))
 const terrace=Math.min(5,Math.ceil(distance/.5))*.135
 return terrace+(Math.abs(u)<9&&v<6?Math.min(4,Math.ceil((6-v)/.4))*.148:0)
}

export function eastLibrary(b,scene,box,lights,targets){
 const stone=0xb9ad99,light=0xd5cbb9,mould=0xe0d8c5,base=0xbeb7aa
 const bronze=0x584e43,frame=0x423e38,brown=0x826342,glass=0x547084
 const trim=0xc7aa73,grey=0x51555a,black=0x252f32
 function part(u,y,v,w,h,d,color,tilt=0,yaw=0,lit=false){
   const [x,z]=plazaPoint(u,v)
   ;(lit?lights:box)(x,b.datum+y,z,w,h,d,color,a+yaw,tilt)
 }
 function beam(u,y,v,w,h,t,color){
   part((u+w)/2,(y+h)/2,v,Math.hypot(u-w,y-h),t,.29,color,Math.atan2(h-y,w-u))
 }
 function windowBay(u,y,v,width,h,columns,grid){
   part(u,y,v,width+.17,h+.12,.19,frame)
   part(u,y,v+.097,width-.09,h-.12,.055,glass)
   for(let k=1;k<columns;k++)part(u+width*(k/columns-.5),y,v+.15,.066,h,.08,frame)
   part(u,y+h*.245,v+.151,width,.066,.09,frame)
   if(grid)for(const dir of [-1,1]){
     const ww=width/columns,edge=u+dir*(width-ww)*.5
     for(let j=-1;j<2;j++)part(edge+ww*j/4,y,v+.17,.041,h,.052,frame)
     for(let j=-4;j<=4;j++)part(edge,y+j*h/10,v+.17,ww,.041,.052,frame)
   }
 }
 // Four levels under the upper hall. Carve out the entry visually with a
 // dark glazed ground floor flanked by ashlar piers.
 part(0,10,.19,82,20,.54,stone)
 part(0,3,.58,25.5,4.9,.24,black)
 for(let j=-6;j<=6;j++){
   windowBay(j*1.86,3.12,.78,1.79,3.85,2,false)
   if(Math.abs(j)<5){
     part(j*1.86,3.93,.98,1.84,.12,.1,mould)
     for(const side of [-1,1])part(j*1.86+.14*side,2.45,1.03,.06,1.12,.095,light)
   }
 }
 for(const dir of [-1,1]){
   part(26.9*dir,2.84,1.18,28.5,5.55,2,base)
   for(let j=0;j<7;j++)part(26.9*dir,1+j*.69,2.195,28.5,.032,.035,0x847d74)
   for(let j=0;j<4;j++)windowBay(dir*(18.99+j*6.45),3.08,2.28,4.89,2.91,4,false)
   part(dir*29.9,13.32,2.18,22.4,15.55,3.64,light)
   part(dir*29.9,21.43,2.11,22.6,.9,3.91,stone)
   for(let row=0;row<3;row++){
     const y=8.13+row*5
     for(let col=0;col<3;col++){
      const u=dir*(22.47+col*7.45)
      windowBay(u,y,4.08,6.12,3.37,5,true)
      part(u,y+2.13,4.36,7.47,.29,.84,mould)
      part(u,y-2.1,4.25,7.45,.32,.68,base)
      part(u-dir*3.67,y,4.21,.72,4.12,.53,stone)
     }
     // Faceted glazed return and an open gallery at each inner corner.
     const u=dir*16.48
     part(u,y,.72,4.32,4.95,.33,bronze)
     windowBay(u,y,1.01,4.18,3.74,4,false)
     part(u,y-2.28,2.52,4.48,.38,3.38,base)
     part(u,y-1.31,4.17,4.46,.085,.13,bronze)
     for(let j=0;j<9;j++)part(u+(j-4)*.504,y-1.79,4.14,.045,.92,.065,bronze)
     for(let j of [-1,1])part(u+j*1.95,y,4.06,.18,4.94,.18,mould)
   }
   part(dir*16.48,20.66,2.43,4.61,.51,3.69,mould)
   part(dir*10.27,3.21,5.54,1.13,5.58,1.38,0x545860)
 }
 const spans=[[-9.1,7.3],[0,10.26],[9.1,7.3]]
 for(const [u,w] of spans){
   for(let row=0;row<3;row++){
     const y=8.24+row*4.9
     windowBay(u,y,.75,w-.15,3.56,w>8?7:5,true)
     part(u,y-2.14,1.04,w,.94,1.13,stone)
     part(u,y-1.64,1.23,w+.23,.16,.99,mould)
   }
   for(let i=0;i<5;i++)part(u,19.72+.106*i,1.63-.21*i,w+.16,.14,.42,grey)
   for(let j=0;j<w/.22;j++)part(u-w*.5+j*.22,19.93,1.39,.074,.28,.84,0x736e64)
 }
 for(const u of [-13.51,-5.39,5.39,13.51]){
   const start=Math.abs(u)<6?8.45:5.54
   part(u,(start+23.15)/2,.93,.84,23.15-start,1.66,0x948a7b)
 }
 // Seven bays below the deep eave, including the central name plaque.
 const columns=[-30,-21.7,-13.51,-5.39,5.39,13.51,21.7,30]
 part(0,23.95,-2.24,62,8,1.06,stone)
 for(let i=0;i<7;i++){
   const l=columns[i],r=columns[i+1],u=(l+r)*.5,w=r-l
   windowBay(u,22.11,-1.55,w-.93,3.73,6,true)
   part(u,25.84,-1.33,w-.3,2.89,.13,0x302926)
   part(u,24.48,.68,w,.35,.49,light)
   part(u,26.44,.66,w,.22,.49,trim)
   for(const dir of [-1,1])beam(u,25.84,.73,u+dir*w*.25,24.63,.26,light)
   part(u,26.56,.67,.3,2.52,.35,light)
 }
 for(const u of columns){
   part(u,23.9,.15,.72,7.8,1.47,stone)
   for(let i=0;i<4;i++){
     part(u,26.52+i*.345,.32+i*.22,1.05+i*.57,.29,1.5+i*.61,i%2?trim:brown)
   }
 }
 for(let j=-75;j<=75;j++)part(j*.448,27.68,.39,.19,.28,5.64,brown)
 part(0,27.96,1.61,68,.25,3.23,trim)
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=224
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#2b231d';ctx.fillRect(0,0,1024,224)
 ctx.strokeStyle='#ab8651';ctx.lineWidth=8;ctx.strokeRect(7,7,1010,210)
 ctx.fillStyle='#edc37a';ctx.font='bold 123px "Kaiti SC","KaiTi","Noto Serif CJK SC",serif'
 ctx.textBaseline='middle';ctx.textAlign='center'
 Array.from('北京大学图书馆').forEach((ch,i)=>ctx.fillText(ch,110+i*134,111))
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const sign=new T.Mesh(new T.PlaneGeometry(9.63,2.14),new T.MeshBasicMaterial({map}))
 const [x,z]=plazaPoint(0,1.27)
 sign.position.set(x,b.datum+25.69,z);sign.rotation.y=-a;scene.add(sign)
 sign.userData.place=b;targets.push(sign)
 // Shallow arched metal and glass entry canopy.
 const arch=u=>6.12+2.74*Math.sqrt(Math.max(0,1-(u/7.83)**2))
 for(let j=-14;j<14;j++){
   const l=7.83*j/14,r=l+7.83/14,yl=arch(l),yr=arch(r)
   part((l+r)/2,(yl+yr)/2,5,Math.hypot(r-l,yr-yl)+.06,.18,9.14,0x94a5aa,Math.atan2(yr-yl,r-l))
   for(const v of [2.5,6.4,9.6])beam(l,yl,v,r,yr,.24,0xd6d4cb)
   if(j%3===0)part(l,yl+.04,5,.115,.17,9.2,0xd9d9d5)
 }
 for(const dir of [-1,1]){
   part(9.45*dir,6.12,5.07,3.23,.36,9.06,0xd6d7ce)
   part(9.45*dir,5.86,5,3.18,.14,9.12,grey)
   for(const u of [15.8,25.6,33.3]){
     part(dir*u,2.96,10,.43,4.6,.43,base)
     part(dir*u,5.31,10,.62,.2,.62,bronze)
     part(dir*u,5.77,10,.43,.76,.43,light,0,0,true)
     part(dir*u,6.17,10,.74,.16,.74,bronze)
   }
 }
 // Terraces ascend toward the door. Heights are shared with movement.
 for(let j=0;j<5;j++){
   const v=33-.5*j
   part(0,.135*(j+1)-.41,v*.5,68-j,.82,v,0xc5bfb3)
   part(0,.135*(j+1)-.04,v,68-j,.085,.12,mould)
 }
 for(let i=0;i<4;i++)part(0,.675+.148*i+.074,3-.2*i,18,.148,6-.4*i,light)
 for(const side of [-1,1]){
   part(17*side,.69,20.8,22,.043,14,0x90a15d)
   part(19*side,1.03,29.2,2.8,.71,2.8,stone)
   for(let i=0;i<4;i++)part(19*side,1.39+i*.16,29.2,2.27+i*.55,.17,2.27+i*.55,bronze)
 }
}
