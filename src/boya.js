import * as T from 'three'

// Heights follow the 37 m heritage record and the mapped start of the crown
// at 32 m. Radii are visual estimates from PKU's long views, where the upper
// eaves stay almost as wide as the first one. All dimensions are in metres.
export const tiers=Array.from({length:13},(_,i)=>{
 const t=i/12
 return {y:10.1+21.9*t,wall:4.89-.22*t,edge:6.12-.43*t*t+(i===0?.17:0)}
})

export function boyaGeometry(b){
 const [x,z]=b.center,y=b.datum
 const {sin,cos,PI}=Math,step=PI/4,half=step/2,ap=cos(half),corner=sin(half)
 const stone=0xb7ad9b,light=0xd4cbb8,ash=0x998f7f,grey=0x80796e
 const tile=0x777979,trim=0xaaa294,shadow=0x4c4740,soffit=0x655b4f,slot=0x322f2a
 const pos=[],rgb=[],uv=[],colors=new Map()
 function vertex(p,color,u=0){
   if(!colors.has(color))colors.set(color,new T.Color(color))
   const c=colors.get(color)
   pos.push(...p);rgb.push(c.r,c.g,c.b);uv.push(u,0)
 }
 function tri(A,B,C,col){vertex(A,col);vertex(B,col);vertex(C,col)}
 function quad(A,B,C,D,col,l=0,r=0){
   vertex(A,col,l);vertex(B,col,r);vertex(C,col,r)
   vertex(A,col,l);vertex(C,col,r);vertex(D,col,l)
 }
 // Work in each face's tangent and outward-normal frame. At q=±1 the
 // adjacent faces share positions, including the lift at each roof corner.
 for(let side=0;side<8;side++){
   const a=side*step-.042,c=cos(a),s=sin(a)
   const P=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v]
   const at=(r,h,q,lift=0)=>P(q*r*corner,h+lift*q**4,r*ap)
   function band(r,h,R,H,col,lift=0,endLift=lift,count=1,repeats=0){
     for(let k=0;k<count;k++){
       const l=2*k/count-1,q=2*(k+1)/count-1
       quad(at(r,h,l,lift),at(r,h,q,lift),at(R,H,q,endLift),at(R,H,l,endLift),col,k*repeats/count,(k+1)*repeats/count)
     }
   }
   function profile(sections){
     for(let i=1;i<sections.length;i++){
       const [h,r]=sections[i-1],[H,R,col]=sections[i]
       band(r,h,R,H,col)
     }
   }
   function panel(u,h,v,w,H,col){
     quad(P(u-w/2,h,v),P(u+w/2,h,v),P(u+w/2,h+H,v),P(u-w/2,h+H,v),col)
   }
   function block(u,h,v,w,H,d,col){
     const face=(i,j,k)=>P(u+i*w/2,h+j*H,v+k*d)
     for(const i of [-1,1])quad(face(i,0,0),face(i,1,0),face(i,1,1),face(i,0,1),col)
     for(const j of [0,1])quad(face(-1,j,0),face(1,j,0),face(1,j,1),face(-1,j,1),col)
     panel(u,h,v+d,w,H,col)
   }
   // Two recessed stone pedestals with a three-course lotus moulding.
   profile([[-.8,6.2],[.22,6.2,grey],[.35,6.07,light],[.5,6.07,ash],
     [.69,5.66,stone],[.78,5.7,shadow],[1.31,5.7,ash],[1.39,5.81,light],
     [1.68,6.05,stone],[1.77,6.12,soffit],[1.92,6.12,light],[2.02,5.83,grey],
     [2.14,5.85,light],[2.32,5.47,ash],[2.43,5.42,shadow],[3.14,5.42,ash],
     [3.27,5.64,light],[3.47,5.87,stone],[3.6,5.87,grey],[3.72,5.6,light],
     [3.84,5.18,ash],[4.83,5.18,grey],[4.96,5.38,stone],[5.06,5.38,light],
     [5.18,4.89,grey],[9.48,4.89,stone],[9.55,5.04,light],[9.65,5.04,soffit]])
   for(let i=-2;i<=2;i++){
     for(const [h,r] of [[.83,5.7],[2.5,5.42]]){
       panel(i*.77,h,r*ap+.018,.67,.42,grey)
       panel(i*.77,h+.04,r*ap+.029,.58,.34,stone)
     }
   }
   for(let j=0;j<3;j++)for(let i=0;i<9;i++){
     const u=(i-4)*.435,h=3.85+j*.329,v=5.18*ap
     const L=P(u-.218,h+.18,v+.08),R=P(u+.218,h+.18,v+.08)
     const top=P(u,h+.41,v+.24),mid=P(u,h+.15,v+.29),base=P(u,h-.02,v)
     tri(L,mid,top,stone);tri(mid,R,top,light)
     tri(L,base,mid,ash);tri(mid,base,R,grey)
   }
   const v=4.89*ap
   // Engaged corner columns, with alternating blind arch and lattice bays.
   const cx=4.89*corner
   for(let i=0;i<12;i++){
     const col=(j,h)=>P(cx+.195*sin(j*PI/6),h,v+.195*cos(j*PI/6))
     quad(col(i,5.14),col(i+1,5.14),col(i+1,9.46),col(i,9.46),light)
   }
   if(side%2===0){
     function arch(radius,depth,col){
       panel(0,5.18,v+depth,radius*2,2.02,col)
       const arc=i=>P(radius*cos(i*PI/20),7.2+radius*sin(i*PI/20),v+depth)
       for(let i=0;i<20;i++)tri(P(0,7.2,v+depth),arc(i),arc(i+1),col)
     }
     arch(1.17,.025,ash);arch(1.13,.045,light)
     arch(1.03,.065,grey);arch(.98,.082,stone)
     for(const u of [-.29,.29])for(let i=0;i<8;i++){
       const eye=j=>P(u+.159*cos(j*step),7.29+.159*sin(j*step),v+.103)
       tri(P(u,7.29,v+.103),eye(i),eye(i+1),slot)
     }
     panel(0,5.22,v+.09,.025,2.92,ash)
   }else{
     block(0,5.7,v,2.29,2.47,.08,ash)
     panel(0,5.84,v+.09,2.05,2.15,slot)
     for(let j=-5;j<=5;j++)panel(j*.178,5.84,v+.105,.044,2.15,stone)
     for(let j=0;j<=10;j++)panel(0,5.88+j*.205,v+.12,2.05,.045,stone)
     block(0,5.65,v,2.44,.16,.21,light)
   }
   for(const [i,t] of tiers.entries()){
     const {edge:r,wall:w,y:h}=t,next=tiers[i+1],raise=i===0?.34:.29
     if(next){
       band(w,h+.32,next.wall,next.y-.55,stone)
       const front=w*ap
       panel(0,h+.54,front+.016,.71,.49,grey)
       panel(0,h+.58,front+.023,.57,.38,slot)
       for(const u of [-.14,.14])panel(u,h+.58,front+.033,.039,.38,ash)
       band(next.wall,next.y-.57,next.wall+.16,next.y-.46,trim)
     }
     // Cantilevered brackets under the eight hips. A dark soffit and
     // projecting tile ends keep the narrow eaves visible from the lake.
     band(w,h-.55,w+.38,h-.28,soffit)
     for(let j=-2;j<=2;j++){
       const u=j*w*corner*.422
       block(u,h-.54,w*ap,.21,.22,.45,ash)
       block(u,h-.34,w*ap+.19,.54,.11,.52,trim)
     }
     band(w+.37,h-.29,r-.06,h-.13,shadow,0,raise,8)
     band(r-.06,h-.13,r,h,grey,raise,raise,8,23)
     band(r,h,r,h+.088,trim,raise,raise,8)
     if(next){
       band(r,h+.088,w+.5,h+.22,tile,raise,.09,8,23)
       band(w+.5,h+.22,w-.05,h+.52,tile,.09,0,8,23)
     }else{
       // Curved eight-sided crown with raised seams converging on the finial.
       const roof=k=>{
         const f=k/12
         return [r-(r-.47)*f,h+.088+3.55*f**1.84,raise*(1-f)**2]
       }
       for(let j=0;j<12;j++){
         const [R,H,L]=roof(j),[R1,H1,L1]=roof(j+1)
         band(R,H,R1,H1,tile,L,L1,10,19)
         for(const q of [-1,1]){
           const crest=at(R,H+.09,q,L),end=at(R1,H1+.09,q,L1)
           quad(crest,at(R,H,q*.94,L),at(R1,H1,q*.94,L1),end,trim)
         }
       }
       profile([[35.6,.49],[35.83,.52,soffit],[35.96,.36,trim],[36.08,.38,grey],
         [36.24,.46,ash],[36.54,.42,grey],[36.72,.18,trim],[36.85,.11,shadow],[37,0,grey]])
     }
     const tip=at(r+.09,h+.205,1,raise)
     tri(at(r,h+.01,1,raise),at(r-.65,h+.14,1,.11),tip,grey)
     tri(at(r,h+.01,.91,raise),at(r,h+.01,1,raise),tip,trim)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 return geo
}
