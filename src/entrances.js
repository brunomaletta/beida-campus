// Local X runs along the gate. Positive local Z faces out towards the street.
// The angles point the walker along the mapped approach into campus.
const modern=[
 ['south','South Gate','南门',153,427,-.127,7.7,7.3,0],
 ['east','East Gate','东门',520.06,-245.19,-1.70,5.15,5.75,2264189246],
 ['north','North Gate','北门',-120.08,-392.08,-Math.PI+.011,3.8,4.65,0],
 ['southwest','Southwest Gate','西南门',-575.06,43.95,-.14,3.1,4.15,0]
]
const classic=[
 ['south','South Gate','南门',256.42,247.2,.134,5.3,5.25,9105575807],
 ['north','North Gate','北门',16.79,-248,Math.PI+.13,4.85,4.8,10252328344]
]
export function gates(old,ground){
 return (old?classic:modern).map(([id,name,zh,x,z,yaw,span,height,node])=>{
   const c=Math.cos(yaw),s=Math.sin(yaw)
   const center=[x,z],grand=!old&&id==='south'
   const side=grand?8.1:3.75,outer=span+side,width=outer+(grand?9:7)
   const local=(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]
   const pos=(lateral,depth)=>[x+lateral*c-depth*s,z+lateral*s+depth*c]
   const approach=grand?26:old&&id==='north'?13:16
   const corridor=(X,Z)=>{
     const [l,r]=local(X,Z)
     return r>=-9&&r<=approach+7&&Math.abs(l)<(r<3?outer+1:outer+3)
   }
   // Leave the three openings free. Columns and railings stay solid.
   const support=(X,Z)=>{
    const [l,r]=local(X,Z),a=Math.abs(l)
    if(a>width+.3||Math.abs(r)>1.55)return 0
    if(Math.abs(a-span)<(grand?1.44:1.07))return height
    if(Math.abs(a-outer)<1.04)return height*.81
    if(a>outer&&Math.abs(r)<.47)return 1.9
    return 0
   }
   return {key:id+'-gate',gate:true,name,zh,center,icon:'gate',top:ground(x,z)+height,radius:width,
     yaw,span,side,outer,height,width,node,grand,local,pos,approach,corridor,support,
     alias:id+' gate '+id+'gate '+(grand?'main gate 正门':'')+(id==='southwest'?' west gate 西门':'')}
 })
}
