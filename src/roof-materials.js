import * as T from 'three'

// Eight by eight overlapping clay tiles. The crest, pan and lip share a
// height field so the highlights move with the sun. UV units are tiles.
function surfaceMap(size,sample,repeat=1){
 const data=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const value=sample((i+.5)/size,(j+.5)/size,i,j)
   data.set([...value,255],4*(j*size+i))
 }
 const t=new T.DataTexture(data,size,size)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
const fract=x=>x-Math.floor(x)
const noise=(i,j)=>fract(Math.sin(i*61.77+j*83.1+3.3)*43857.15)
const grey=n=>[n,n,n]
export function ceramicTiles(){
 const clay=surfaceMap(256,(x,y,i,j)=>{
   const u=x*8,v=y*8
   const t=Math.min(fract(u),1-fract(u))
   const cap=Math.exp(-((t/.17)**2))
   const s=fract(v+(t<.2?.32:.07))
   const joint=Math.exp(-((s/.062)**2))
   const shadow=Math.exp(-(((t-.21)/.088)**2))
   const shade=noise(Math.floor(u+(t<.2?.5:0)),Math.floor(v+.07))
   const value=145+cap*79+shade*32-52*joint-39*shadow+noise(i,j)*10+16*(1-s)
   return grey(Math.max(0,Math.min(value,255)))
 },1/8)
 const relief=surfaceMap(256,(x,y)=>{
   const u=fract(8*x),t=Math.min(u,1-u),s=fract(y*8+(t<.2?.32:.07))
   return grey(12+164*Math.exp(-((t/.157)**2))+51*Math.cos(t*Math.PI)**2+25*s)
 },1/8)
 return new T.MeshPhongMaterial({map:clay,bumpMap:relief,bumpScale:.052,
    specular:0x343d44,shininess:26,side:T.DoubleSide,vertexColors:true})
}

// A low-contrast mineral finish with expansion joints for flat roofs.
export function terraceMap(){
 return surfaceMap(256,(x,y,i,j)=>{
   const u=fract(4*x),v=fract(4*y)
   const seams=u<.016||v<.016?-42:u>.984||v>.984?7:0
   const tint=8*noise(Math.floor(4*x),Math.floor(4*y))+11*noise(i,j)
   return grey(230+seams+tint+4*Math.sin(2*Math.PI*(x+y)))
 })
}

export function skylight(){
 // The library dome uses a separate metal grid in latitude/longitude space.
 const map=surfaceMap(512,(x,y)=>{
   const u=fract(x*24),v=fract(y*7)
   if(u<.047||v<.036||y>.955||y<.035)return [188,195,198]
   const gleam=11*noise(Math.floor(x*24),Math.floor(y*7))+y*49
   return [12+gleam,28+gleam,49+gleam*1.35]
 })
 return new T.MeshPhongMaterial({map,shininess:58,specular:0xc7e4fc,side:T.DoubleSide})
}
