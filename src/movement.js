// The first-person camera and movement share a heading. Zero points north,
// positive yaw turns clockwise. World X is east and Z is south.
export const eye=1.68
export function onFoot([x,z,yaw,pitch=-.035]){
 return {mode:'explore',x,z,yaw,pitch,alt:eye,vy:0,lastFloor:0,sneak:false,flying:false}
}
export function campusView(data,overview,query){
 const mode=query?.get('view')
 const building=query?.get('building')
 if(mode==='orbit'||mode==='map'||(mode==null&&building&&data.buildings.some(b=>String(b.id)===building)))return overview
 return {...overview,...onFoot(data.start)}
}
export const forward=(yaw)=>[Math.sin(yaw),-Math.cos(yaw)]
export const right=(yaw)=>[Math.cos(yaw),Math.sin(yaw)]
const tapWindow=330
// Only an intentional exit from flight uses the faster descent.
const gravity=22.6, flightExitGravity=32
const physical={Space:' ',ShiftLeft:'shift',ShiftRight:'shift'}
export function keyName(e){
 if(physical[e.code])return physical[e.code]
 if(/^Key[WASDFR]$/.test(e.code))return e.code.slice(-1).toLowerCase()
 return e.key.toLowerCase()
}

export function motion(){
 const keys=new Set(),stick=[0,0]
 let jumpAt=-Infinity,forwardAt=-Infinity,run=false
 function release(){
  keys.clear();stick.fill(0);run=false;jumpAt=forwardAt=-Infinity
 }
 function lift(s){
  s.flying=!s.flying
  s.fallFromFlight=!s.flying
  s.vy=0
  s.sneak=false
  s.sprinting=false
  // A double tap without holding the second press still gives lift-off.
  if(s.flying)s.alt=Math.max(s.alt,(s.lastFloor||0)+eye+1.32)
  jumpAt=-Infinity
 }
 function down(s,k,t){
  if(keys.has(k))return false
  keys.add(k)
  if(s.mode!=='explore')return false
  if(k==='f'){lift(s);return true}
  if(k===' '){
   if(t-jumpAt<tapWindow){lift(s);return true}
   jumpAt=t
   if(!s.flying&&s.alt<=eye+(s.lastFloor||0)+.035)s.vy=7.6
  }
  if(k==='w'){
   if(t-forwardAt<tapWindow)run=true
   forwardAt=t
  }
  return false
 }
 function up(k){keys.delete(k);if(k==='w')run=false}
 function axes(){
  const has=(...a)=>Number(a.some(k=>keys.has(k)))
  return [has('d','arrowright')-has('a','arrowleft')+stick[0],has('w','arrowup')-has('s','arrowdown')-stick[1]]
 }
 function move(s,d,rightward,ahead){
  const [rx,rz]=right(s.yaw),[fx,fz]=forward(s.yaw)
  const dx=rx*rightward+fx*ahead,dz=rz*rightward+fz*ahead
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.45))
  // Sweep each axis separately so forward motion against a wall still allows strafing.
  function tryMove(x,z){
    if(Math.abs(x)>d.size*.49||Math.abs(z)>d.size*.49)return
    // Compare both head and feet to the destination terrain. While flying
    // along a level beam, even a small uphill step used to block the player.
    const airborne=s.flying||s.alt>eye+(s.lastFloor||0)+.1
    const alt=airborne?s.alt+(d.ground(s.x,s.z)-d.ground(x,z)):s.alt
    const feet=alt-eye
    const ceiling=d.ceiling?.(x,z)??Infinity
    if(feet<ceiling&&alt>ceiling+1e-6)return
    const floor=d.support(x,z,feet)
    const onLand=Number.isFinite(floor)
    if(!onLand&&(!s.flying||feet<.25))return
    if(onLand&&floor>feet+.37)return
    if(s.sneak&&feet-floor>.52&&Math.abs(s.alt-eye-(s.lastFloor||0))<.1)return
    s.x=x;s.z=z
    s.lastFloor=onLand?floor:0
    s.alt=Math.max(feet<ceiling?Math.min(alt,ceiling):alt,eye+s.lastFloor)
  }
  for(let i=0;i<n;i++){
   if(dx)tryMove(s.x+dx/n,s.z)
   if(dz)tryMove(s.x,s.z+dz/n)
  }
 }
 function update(s,d,dt,flySpeed){
   const [h,f]=axes()
   const was=s.flying,alt=s.alt,sneak=s.sneak
   const rising=keys.has(' '),lowering=keys.has('shift')
   s.sneak=lowering&&!s.flying
   const sprint=run||keys.has('r')
   const speed=(s.flying?flySpeed:s.sneak?1.35:4.32)*(sprint&&!s.sneak?(s.flying?2.1:1.55):1)
   const v=dt*speed/Math.max(1,Math.hypot(h,f))
   const floor=d.support(s.x,s.z,s.alt-eye)
   const ceiling=d.ceiling?.(s.x,s.z)??Infinity
   if(!Number.isFinite(floor)&&!s.flying){
     // A landing above open water or outside the modeled site returns to shore.
     const [x,z]=d.clear(s.x,s.z)
     s.x=x;s.z=z;s.lastFloor=0
   }else s.lastFloor=Number.isFinite(floor)?floor:0
   const base=s.lastFloor+eye
   if(s.flying){
     const rise=Number(rising)-Number(lowering)
     s.alt=Math.min(820,s.alt+rise*dt*flySpeed*.8)
     if(s.alt<=base){
      if(Number.isFinite(floor)){s.alt=base;s.flying=false;s.vy=0}
      else s.alt=base+.35
     }
   }else{
     if(s.alt<=base+.016)s.fallFromFlight=false
     if(s.alt<=base+.016&&rising&&!(s.vy>0))s.vy=7.6
     s.vy=(s.vy||0)-(s.fallFromFlight?flightExitGravity:gravity)*dt
     s.alt+=s.vy*dt
     if(s.alt<=base){s.alt=base;s.vy=0;s.fallFromFlight=false}
   }
   if(alt-eye<ceiling&&s.alt>ceiling){
     s.alt=ceiling
     s.vy=Math.min(0,s.vy)
   }
   if(h||f)move(s,d,h*v,f*v)
   return {changed:!!(h||f||alt!==s.alt||sneak!==s.sneak||was!==s.flying),toggled:was!==s.flying}
 }
 return {keys,stick,down,up,release,axes,move,update}
}
