// Local X runs along the gate. Positive local Z faces out towards the street.
// The angles point the walker along the mapped approach into campus.
const modern=[
 ['south','South Gate','南门',153,427,-.127,7.7,7.3,0],
 ['east','East Gate','东门',520.06,-245.19,-1.70,5.15,4.25,2264189246],
 ['north','North Gate','北门',-120.08,-392.08,-Math.PI+.011,3.8,4.65,0],
 ['southwest','Southwest Gate','西南门',-575.06,43.95,-.14,3.1,4.15,0]
]
const classic=[
 ['south','South Gate','南门',256.42,247.2,.134,5.3,5.25,9105575807],
 ['north','North Gate','北门',16.79,-248,Math.PI+.13,4.85,4.8,10252328344]
]
const main=[
 ['west','West Gate','西门',-461.01,-178.38,Math.PI/2+.01,3.25,9.4,1422005424],
 ['east','East Gate','东门',452.81,101.52,-1.624,5.5,5.9,2748949454],
 ['south','South Gate','南门',124.22,713.96,-.062,5.3,5.6,380722026],
 ['southeast','Southeast Gate','东南门',463.69,322.29,-1.594,4.2,4.7,6018578781],
 ['west-side','West Side Gate','西侧门',-457.28,.47,1.76,3.5,4.2,380721886],
 ['east-side','East Side Gate','东侧门',446.44,-2.08,-1.63,3.6,4.1,3087450720]
]
export function gates(campus,ground){
 const old=campus==='200'
 return (campus==='yanyuan'?main:old?classic:modern).map(([id,name,zh,x,z,yaw,span,height,node])=>{
   const machikouEast=campus==='new'&&id==='east'
   const c=Math.cos(yaw),s=Math.sin(yaw)
   const center=[x,z],grand=campus==='new'&&id==='south',west=id==='west'
   const side=west?4.9:grand?8.1:3.75,outer=span+side,width=outer+(grand?9:7)
   const local=(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]
   const pos=(lateral,depth)=>[x+lateral*c-depth*s,z+lateral*s+depth*c]
   const approach=west?24:grand?26:old&&id==='north'?13:16
   const corridor=(X,Z)=>{
     const [l,r]=local(X,Z)
     return r>=-9&&r<=approach+7&&Math.abs(l)<(r<3?outer+1:outer+3)
   }
   // Leave the three openings free. Columns and railings stay solid.
   const support=(X,Z)=>{
    const [l,r]=local(X,Z),a=Math.abs(l)
    if(machikouEast){
      if(Math.abs(r)<1&&(Math.abs(a-span)<1.03||Math.abs(a-outer)<.9))return height
      if(a>outer&&a<width+.2&&Math.abs(r)<.35)return 3.35
      if(Math.abs(a-(span-.96))<.25&&r<0&&r> -4.2)return 3.35
      return 0
    }
    if(a>width+.3||Math.abs(r)>(west?4.5:1.55))return 0
    if(Math.abs(a-span)<(grand?1.44:1.07))return height
    if(Math.abs(a-outer)<1.04)return height*.81
    if(a>outer&&Math.abs(r)<.47)return 1.9
    return 0
   }
   return {key:id+'-gate',gate:true,name,zh,center,icon:'gate',top:ground(x,z)+height,radius:width,
     yaw,span,side,outer,height,width,node,grand,west,machikouEast,local,pos,approach,corridor,support,
     alias:id+' gate '+id+'gate '+(grand||west?'main gate 正门':'')+(id==='southwest'?' west gate 西门':'')}
 })
}
