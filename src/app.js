import {closest,inspectionView} from './sight.js'
import * as T from 'three'
import {clamp,geography,inside,distance,along} from './geography.js'
import {beijing,clockText,sunAt,seasonAngle} from './clock.js'
import {motion,keyName,eye,onFoot,campusView} from './movement.js'
import {model} from './model.js'
import {sky} from './sky.js'
import {campusMap,mapLabels,mapScale,mapKey} from './campus-map.js'
import {ico,icon} from './icons.js'

const $=id=>document.getElementById(id),all=q=>Array.from(document.querySelectorAll(q))
const world=$('world'), plan=$('plan'), search=$('search'),dialog=$('dialog')
const touch=()=>matchMedia('(pointer:coarse),(max-width:760px)').matches
let renderer,scene,data,env,buildings,atlas,pins=[],picked=null,selectedLine=null
const camera=new T.PerspectiveCamera(53,1,.28,9000),ray=new T.Raycaster()
camera.rotation.order='YXZ'
const pi=Math.PI,lim=clamp
let state={mode:'orbit',x:0,z:0,yaw:0,pitch:0,dist:0,alt:0,zoom:0}
let beforeMap,dirty=true,lastTime=0,noticeTimeout,transition=null,tour=0,leg=-1
const player=motion(),{keys,stick}=player,pointer=new Map()
let centerY=0,physicsTime=0
const pressDistance=new Map()
const params=new URLSearchParams(location.search)
function note(s,ms=2400){
 clearTimeout(noticeTimeout);$('notice').textContent=s;$('notice').hidden=false
 noticeTimeout=setTimeout(()=>$('notice').hidden=true,ms)
}
function dispose(){
 if(!scene)return
 const items=new Set()
 scene.traverse(o=>{
   for(const q of [o.geometry,o.material,o.material?.map,o.material?.bumpMap,o.material?.emissiveMap,o.material?.userData.detail,o.material?.userData.mask,o.isInstancedMesh?o:null,o.shadow])if(q)items.add(q)
 })
 for(const m of items){
   m.dispose()
   if(m.isCanvasTexture)m.image.width=m.image.height=1
 }
 if(atlas)atlas.mini.width=atlas.mini.height=1
 renderer.renderLists.dispose()
}
function resetCamera(){
 const [x,z,yaw,pitch,dist]=data.home
 return {x,z,yaw,pitch,dist:dist*Math.max(1,Math.min(1.5,1.24/camera.aspect)),alt:0,zoom:1,mode:'orbit'}
}
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 renderer?.setSize(innerWidth,innerHeight,false)
 const p=Math.min(devicePixelRatio,2);plan.width=innerWidth*p;plan.height=innerHeight*p
 dirty=true
}
function initCampus(campus,query){
 release();dispose();selectedLine=null
 data=geography(campus);scene=new T.Scene()
 atlas=campusMap(data);env=sky(scene,data);buildings=model(data,scene)
 clearPick();stopTour();closePops();search.value=''
 $('name').textContent=data.name
 all('[data-campus]').forEach(b=>b.classList.toggle('current',campus===b.dataset.campus))
 state=campusView(data,resetCamera(),query);transition=null;beforeMap=null
 $('labels').replaceChildren()
 pins=data.places.map(place=>{
   const el=document.createElement('button');el.className='pin';el.hidden=true
   el.onclick=()=>pick(place);$('labels').append(el)
   return {el,place}
 })
 renderNames();lighting();modesUI();dirty=true
}
function renderNames(){
 for(const {place:p,el} of pins){
   el.innerHTML=ico(p.icon);el.append($('language').value==='中文'&&p.zh?p.zh:p.name)
   el.title=[p.name,p.zh].filter(Boolean).join(' · ')
 }
 dirty=true
}
let liveHour=true,liveSeason=true,dayAngle
function syncBeijing(force=false){
 const now=beijing()
 if(force)liveHour=liveSeason=true
 const changed=(liveSeason&&dayAngle!==now.angle)||(liveHour&&clockText(+$('hour').value)!==clockText(now.hour))||
    (liveSeason&&$('season').value!==now.season)
 dayAngle=now.angle
 if(liveHour)$('hour').value=now.hour
 if(liveSeason)$('season').value=now.season
 if(buildings&&(changed||force))lighting()
}
function lighting(){
 const n=Number($('hour').value),time=clockText(n)
 const live=liveHour&&liveSeason
 $('now').classList.toggle('live',live)
 $('now').textContent=live?'Beijing · Live time & season':'Use Beijing time & season'
 $('clock').title=live?'Beijing · '+$('season').value+' · '+time:'Time, season and weather'
 $('timeText').textContent=$('clock').lastElementChild.textContent=time
 const solar=sunAt(data.origin,liveSeason?dayAngle:seasonAngle($('season').value),n)
 $('clock').querySelector('i').innerHTML=icon(n>=solar.dawn&&n<solar.dusk?'sun':'moon')
 for(const key of ['dawn','dusk']){
   const button=$(key)
   button.dataset.time=solar[key]
   button.title=clockText(solar[key])
 }
 env.set(solar,$('weather').value.toLowerCase(),buildings)
 buildings.season($('season').value.toLowerCase())
 renderer.shadowMap.enabled=$('shadows').checked;renderer.shadowMap.needsUpdate=true
 dirty=true
}
function cameraUpdate(){
 const {mode,x,z,yaw,pitch,dist,alt}=state
 camera.fov=mode==='orbit'?53:72
 // Keep the building in the visible area beside or above its card.
 if(mode==='orbit'&&picked?.rings&&innerWidth<=760&&innerHeight>560)
   camera.setViewOffset(innerWidth,innerHeight,0,Math.min(145,innerHeight*.17),innerWidth,innerHeight)
 else if(mode==='orbit'&&inspectable(picked)&&innerWidth>760)
   camera.setViewOffset(innerWidth,innerHeight,-Math.min(114,.11*innerWidth),0,innerWidth,innerHeight)
 else if(camera.view?.enabled)camera.clearViewOffset()
 else camera.updateProjectionMatrix()
 if(mode==='orbit'){
   const r=dist*Math.cos(pitch)
   centerY=data.ground(x,z)+alt
   camera.position.set(x-r*Math.sin(yaw),centerY+dist*Math.sin(pitch),z+r*Math.cos(yaw))
   const minY=data.ground(camera.position.x,camera.position.z)+1.8
   if(camera.position.y<minY)camera.position.y=minY
   camera.lookAt(x,centerY,z)
 }else{
   camera.position.set(x,data.ground(x,z)+alt-(state.sneak?.38:0),z)
   camera.rotation.set(-pitch,-yaw,0,'YXZ')
 }
 camera.updateMatrixWorld()
}
function modesUI(){
 const m=state.mode, map=m==='map',first=m==='explore'
 for(const b of all('[data-mode]')){
  const on=b.dataset.mode===m;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)
 }
 document.body.classList.toggle('first',first)
 document.body.classList.toggle('map',map)
 world.hidden=map;plan.hidden=!map
 $('mini').hidden=map||!$('showMini').checked
 $('pad').hidden=!first;$('altitude').hidden=!first
 $('toggleFly').classList.toggle('air',!!state.flying)
 $('toggleFly').innerHTML=ico(state.flying?'walk':'fly')
 $('crosshair').hidden=!(first&&document.pointerLockElement===world)
 document.querySelector('[data-mode="explore"] i').innerHTML=icon(first&&state.flying?'fly':'walk')
 if(!first&&document.pointerLockElement===world)document.exitPointerLock()
 $('clock').hidden=map;$('compass').hidden=map
 const k=t=>'<kbd>'+t+'</kbd>',dot='<b>·</b>'
 const directionKeys=['w','a','s','d'].map(k=>'<kbd data-key="'+k+'">'+k.toUpperCase()+'</kbd>').join('')
 const status=state.flying?'Flying':'Walking'
 const hint=touch()?(first?status+dot+'Double-tap ↑ to '+(state.flying?'land':'fly'):'Drag to '+(map?'pan':'orbit')+dot+'Pinch to zoom'):
 m==='orbit'?ico('mouse')+'Drag to orbit'+dot+'Right-drag to pan'+dot+'Scroll to zoom':
 map?'Drag to pan'+dot+'Scroll to zoom'+dot+k('M')+' Return':
 '<strong>'+status+'</strong>'+dot+'<span>'+directionKeys+'</span>'+dot+'<kbd data-key="r">R</kbd> Sprint'+dot+k('Space')+' ×2 '+(state.flying?'Drop':'Fly')+dot+(state.flying?'Space ↑  Shift ↓':document.pointerLockElement?'Esc for cursor':'Click to look')
 $('guide').innerHTML=tour?'Tour in progress'+dot+'Select a view or press Esc to stop':hint
 $('tour').innerHTML=ico(tour?'stop':'play')+'<span>'+(tour?'End tour':'Auto tour')+'</span>'
 highlightKeys()
 $('tour').title=tour?'End tour':'Auto tour'
 dirty=true
}
function animateTo(next,duration=680){
 const a={...state},b={...state,...next}
 b.yaw=a.yaw+Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw))
 transition={a,b,start:performance.now(),duration:matchMedia('(prefers-reduced-motion:reduce)').matches?1:duration}
 dirty=true
}
function advance(t){
 if(!transition)return
 const {a,b,start,duration}=transition,u=lim((t-start)/duration,0,1),r=u*u*(3-2*u)
 for(const k of ['x','z','yaw','pitch','dist','alt','zoom'])state[k]=a[k]+(b[k]-a[k])*r
 dirty=true
 if(u>=1)transition=null
}
function stopTour(){
 if(tour){tour=0;transition=null;$('notice').hidden=true;modesUI()}
}
function interrupt(){stopTour();transition=null;dirty=true}
function overview(){
 interrupt();clearPick();closePops();release()
 const next=resetCamera()
 if(state.mode==='orbit')animateTo(next)
 else state=next
 modesUI()
}
function changeMode(m){
 interrupt();closePops();release()
 if(m==='map'&&state.mode==='map'){
   state=beforeMap||resetCamera()
   if(state.mode==='explore')clearPick()
   modesUI();return
 }
 if(m===state.mode)return
 if(m==='map'){
   const fit=state.mode==='orbit'?state.dist>350:distance([state.x,state.z],data.start)<25
   beforeMap={...state};state={...state,mode:m,yaw:0,zoom:fit?1:2.6}
   if(fit)fitMap()
 }else if(m==='orbit'){
   if(state.mode==='map')state={...resetCamera(),x:state.x,z:state.z,dist:lim(data.size/(state.zoom*2),65,1000)}
   else{
    const d=!state.flying?95:lim(state.alt*1.7,75,740)
    state={...state,x:state.x+Math.sin(state.yaw)*d*.36,z:state.z-Math.cos(state.yaw)*d*.36,mode:m,dist:d,pitch:.54,alt:0}
   }
 }else{
   if(state.mode==='map'&&beforeMap?.mode==='explore'&&!picked){
     state=beforeMap;modesUI();return
   }
   const was=state.mode
   const useStart=was==='orbit'&&state.dist>400&&!picked&&distance([state.x,state.z],data.home)<20
   state={...state,...onFoot(useStart?data.start:[...data.clear(state.x,state.z),state.yaw])}
   if(picked)walkTo(picked)
 }
 modesUI()
}
function fitMap(){
 state.x=atlas.frame.x
 // The desktop dock is taller than the header.
 state.z=atlas.frame.z+(innerWidth>760?18:0)/scale()
}
function displayPlan(){
 const g=plan.getContext('2d'),s=scale(),w=innerWidth,h=innerHeight
 g.setTransform(plan.width/w,0,0,plan.height/h,0,0)
 atlas.draw(g,state.x,state.z,s,w,h,picked)
 mapLabels(g,atlas,data,pins,state,s,picked,beforeMap,$('showLabels').checked,$('language').value==='中文',w,h,picked?$('poi').getBoundingClientRect():null)
 if(beforeMap)arrow(g,(beforeMap.x-state.x)*s+w/2,(beforeMap.z-state.z)*s+h/2,beforeMap.yaw,1)
 mapKey(g,s,w,h)
}
function scale(){
 return state.zoom*mapScale(atlas.frame,innerWidth,innerHeight)
}
function arrow(g,x,z,angle,k){
 g.save();g.translate(x,z);g.rotate(angle);g.scale(k,k)
 g.beginPath();g.arc(0,0,18,0,2*pi);g.fillStyle='#b22e242b';g.fill()
 g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,6);g.lineTo(-9,10);g.closePath()
 g.lineJoin='round';g.strokeStyle='white';g.lineWidth=3.5;g.stroke();g.fillStyle='#ad302e';g.fill();g.restore()
}
function locator(){
 if($('mini').hidden||$('mini').offsetWidth===0)return
 const c=$('locator'),g=c.getContext('2d'),s=state.mode==='orbit'?clamp(163/state.dist,.245,.79):.88
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#e9e8de';g.fillRect(0,0,c.width,c.height)
 const x=state.mode==='orbit'&&state.dist>450?0:state.x,z=state.mode==='orbit'&&state.dist>450?(data.isOld?0:47):state.z
 g.translate(200,140);g.scale(s,s);g.translate(-x,-z)
 g.drawImage(atlas.mini,-data.size/2,-data.size/2,data.size,data.size)
 arrow(g,state.x,state.z,state.yaw,2/s)
}
function labels(){
 const W=innerWidth,H=innerHeight,small=W<761
 const p=new T.Vector3(),screen=new T.Vector3(),used=[],candidate=[]
 const max=small?5:9
 for(const pin of pins){
   const {place:b,el}=pin
   let [x,z]=b.center,pr=data.landmarks.indexOf(b)
   if(b===picked)pr=-2
   const range=Math.hypot(state.x-x,state.z-z)
   if(b.gate&&b!==picked&&!b.west)pr=range<160?-.5:7.5
   if(state.mode==='orbit'&&picked?.rings&&(b!==picked||b.boya)){el.hidden=true;continue}
   if(state.mode==='explore'&&((b.gate&&range<42)||(b.yanyuanLibrary&&range<155)||(b.boya&&range<72))){el.hidden=true;continue}
   const detail=state.mode!=='orbit'||state.dist<280
   if((!$('showLabels').checked&&b!==picked)||(pr===-1&&(!detail||!b.zh||range>260))){el.hidden=true;continue}
   const explore=state.mode==='explore'
   if(explore&&range>(state.flying?state.alt*2+250:150)){el.hidden=true;continue}
   p.set(x,b.top+(explore&&!state.flying?11:1.6),z)
   screen.copy(p).project(camera)
   if(screen.z>1||screen.z<0||Math.abs(screen.x)>1||Math.abs(screen.y)>1){el.hidden=true;continue}
   x=(1+screen.x)*W/2;z=(1-screen.y)*H/2-19
   const w=($('language').value==='中文'&&b.zh?b.zh.length*13:b.name.length*7)+38
   if(x<w*.5+4||x>W-w*.5-4||z<(small?145:120)||z>H-(small?132:143)||
    (x>W-95-w*.5&&z>H-340)||(x<205+w*.5&&z>H-196)){el.hidden=true;continue}
   if(state.mode==='explore'&&state.alt<45){
     const dist=p.distanceTo(camera.position)
     if(dist>400){el.hidden=true;continue}
     ray.set(camera.position,p.sub(camera.position).normalize())
     const q=closest(buildings.index,ray.ray,dist)
     if(q&&q.object.userData.place!==b){el.hidden=true;continue}
   }
   candidate.push({el,x,z,w,b,priority:(pr===-1?45:pr)+range*.003})
 }
 candidate.sort((a,b)=>a.priority-b.priority)
 for(const {el,x,z,w,b} of candidate){
  if(used.length>=max||used.some(q=>Math.abs(x-q.x)<(q.w+w)/2+14&&Math.abs(z-q.z)<59)){
   el.hidden=true;continue
  }
  used.push({x,z,w});el.style.left=x+'px';el.style.top=z+'px';el.classList.toggle('active',picked===b);el.hidden=false
 }
}
function clearPick(){
 picked=null;$('poi').hidden=true
 if(selectedLine){scene.remove(selectedLine);selectedLine.geometry.dispose();selectedLine.material.dispose();selectedLine=null}
 dirty=true
}
function walkTo(place){
 if(place.gate){
   state={...state,...onFoot([...place.pos(0,place.approach),place.yaw,-.075])}
   clearPick();modesUI();return
 }
 const [a,b]=place.focus||place.center
 if(place.walk){
   const [x,z,pitch]=place.walk
   state={...state,mode:'explore',x,z,yaw:Math.atan2(a-x,z-b),alt:eye,pitch,flying:false,vy:0,lastFloor:0,sneak:false}
   clearPick();modesUI();return
 }
 const candidates=[]
 for(let t=0;t<2*pi;t+=pi/24){
  for(let r=14;r<place.radius+55;r+=3){
   const x=a+Math.sin(t)*r,z=b+Math.cos(t)*r
   if(data.blocked(x,z))continue
   const standOff=place.rings?Math.min(21,place.height+3):4
   if(place.rings?.some(ring=>along(x,z,ring,standOff,true)))continue
   if(data.buildings.some(b=>b!==place&&distance(b.center,[x,z])<b.radius+4&&b.rings.some(poly=>along(x,z,poly,3,true))))continue
   const rd=data.roads.some(road=>along(x,z,road.path,road.width*.5+.2))
   const tree=data.nature.trees.some(([u,v])=>Math.abs(u-x)<1.8&&Math.abs(v-z)<1.8)
   const score=Math.abs(r-place.radius*.7-standOff)+(rd?-14:0)-Math.cos(t)*6+(tree?70:0)
   candidates.push({x,z,score})
   if(rd&&!tree)break
  }
 }
 const best=candidates.sort((a,b)=>a.score-b.score)[0]
 const [x,z]=place.key==='lake'?[83,183]:place.key==='b28'&&data.isNew?[107,-90]:best?[best.x,best.z]:data.clear(a,b)
 const [px,pz]=data.clear(x,z)
 state={...state,mode:'explore',flying:false,vy:0,lastFloor:0,sneak:false,x:px,z:pz,yaw:Math.atan2(a-px,pz-b),alt:1.68,pitch:place.rings?-.12:0}
 clearPick();modesUI()
}
function inspectable(b){
 return b?.rings&&!b.yanyuanLibrary&&!b.boya
}
function compareLinks(b){
 const links=b.comparisons
 if(!links?.length)return ''
 const anchor=({url},text)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+' ↗</a>'
 if(links.length===1){
   const what=links[0].label==='Complex'?'Compare complex':'Compare'
   return '<p class="compare">'+anchor(links[0],what+' in PKU-3D')+'</p>'
 }
 return '<p class="compare">PKU-3D '+links.map(l=>anchor(l,l.label)).join(' ')+'</p>'
}
function pick(b){
 interrupt();clearPick();closePops();search.value=''
 picked=b
 if(b.rings&&!b.parts.length&&!b.base.rise){
  const pts=[]
  for(const ring of b.rings)ring.forEach(([x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length]
   pts.push(x,b.top+.65,z,u,b.top+.65,v)
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  selectedLine=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc83125}))
  scene.add(selectedLine)
 }
 const [x,z]=b.yanyuanLibrary&&state.mode!=='map'?b.focus:b.center
 if(state.mode==='map'){
   const zoom=Math.max(state.zoom,2)
   const lift=innerWidth<=760&&innerHeight>560?Math.min(145,innerHeight*.17):0
   animateTo({x,z:z+lift/(scale()*zoom/state.zoom),zoom})
 }
 else if(state.mode==='explore')walkTo(b)
 else if(inspectable(b)){
   const yaw=b.entry||b.complex?b.yaw+.42:b.yaw
   animateTo(inspectionView(buildings.index,b,innerWidth/innerHeight,yaw,b.entry?.59:.5))
 }
 else{
   const dist=b.yanyuanLibrary?Math.max(100,145/camera.aspect):b.boya?Math.max(68,27/camera.aspect):b.gate?b.radius*2.25:lim(b.radius*2.65+48,85,360)
   animateTo({x,z,dist,pitch:b.yanyuanLibrary?.15:b.gate?.215:b.boya?.12:.57,alt:(b.height||0)*.42,yaw:b.yaw||0})
 }
 if(!picked)return
 $('poi').innerHTML='<button class="close" aria-label="Close place">'+ico('close')+'</button><small>'+data.name+'</small><h2>'+b.name+'</h2><span>'+b.zh+'</span>'+
 (b.gate?'<p>'+(b.node?'Mapped entrance':'Approximate location')+' · Modeled exterior</p>':'')+
 (b.rings?'<p>'+(b.boya?'13 tiers':b.xinyanLibrary?'7 floors, 9 in part':b.entry?'2 floors, 1 in wings (est.)':b.floors+(b.floors===1?' floor':' floors')+(b.levelSource?'':' (est.)'))+' · '+(b.measured?b.height+' m':'~'+Math.round(b.height*10)/10+' m')+'</p><p>'+b.source+(b.yanyuanLibrary?' · East & West buildings':b.boya?'':b.id===240832216?' · 24 m center':b.parts.length?' · '+b.parts.length+' mapped sections':' · Modeled exterior')+'</p>':'')+
 compareLinks(b)+
 '<div class="tags"><button data-view="front">Front</button><button data-view="side">Side</button><button data-view="back">Back</button><button data-view="roof">Top</button></div>'+
 '<button class="primary">'+ico('walk')+'Walk here</button>'
 $('poi').hidden=false
 $('poi').querySelector('.close').onclick=clearPick
 $('poi').querySelector('.primary').onclick=()=>{interrupt();walkTo(b)}
 all('[data-view]').forEach(el=>el.onclick=()=>{
  const view=el.dataset.view
  if(state.mode!=='orbit')state={...resetCamera(),x,z,dist:220}
  const front=b.yanyuanLibrary&&view==='front'
  const [cx,cz]=front?b.focus:b.center
  const yaw=(b.yaw||0)+(view==='side'?pi/2:view==='back'?pi:0)
  // Residence 5 sits just across the short forecourt from Xinyuan's doors.
  const pitch=view==='roof'?1.567:view==='front'&&b.id===1013065599?.65:b.entry?.32:.17
  if(inspectable(b))animateTo(inspectionView(buildings.index,b,innerWidth/innerHeight,yaw,pitch))
  else animateTo({x:cx,z:cz,pitch,yaw,dist:front?Math.max(100,145/camera.aspect):b.boya&&view!=='roof'?Math.max(68,27/camera.aspect):b.gate?b.radius*2.05:b.radius*2.5+47,alt:(b.height||0)*.5})
  modesUI()
 })
 modesUI()
}
function closePops(except){
 if(document.activeElement?.matches('#menus input,#menus select'))document.activeElement.blur()
 all('#menus .pop').forEach(p=>{if(p.id!==except)p.hidden=true})
 if(except!=='results'&&document.activeElement===search)search.blur()
}
function toggle(id){
 const open=$(id).hidden
 closePops()
 $(id).hidden=!open
}
function results(){
 closePops('results')
 const word=search.value.trim().toLowerCase().replace(/^gates$/,'gate')
 const set=word?data.places.filter(p=>(p.name+' '+p.zh+' '+(p.alias||'')).toLowerCase().includes(word)):[...data.entrances,...data.landmarks.filter(b=>!b.gate)]
 if(word){
   const rank=p=>p.name.toLowerCase()===word||p.zh===word?0:p.yanyuanLibrary?1:2
   set.sort((a,b)=>rank(a)-rank(b))
 }
 $('results').hidden=false
 $('results').innerHTML='<h2>'+(word?'Search results':'Campus gates')+'</h2>'
 if(set.length===0)$('results').innerHTML+='<p>No matching places on this campus.</p>'
 for(const p of set){
  if(!word&&p===data.landmarks[0])$('results').insertAdjacentHTML('beforeend','<h2>Explore '+data.name+'</h2>')
  const b=document.createElement('button')
  b.innerHTML=ico(p.icon)+'<span>'+p.name+'<small>'+p.zh+'</small></span>'
  b.onclick=()=>pick(p);$('results').append(b)
 }
}
function credits(){
 dialog.querySelector('article').innerHTML=`<h2>About the campuses</h2>
 <p>An independent 3D interpretation of Peking University in Haidian and Changping, Beijing. Building outlines, streets, water and fields are based on <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a>. Data are available under <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank">ODbL 1.0</a> in the <a href="https://github.com/brunomaletta/beida-campus/tree/main/src" target="_blank">project repository</a>.</p>
 <p>The <a href="https://github.com/brunomaletta/beida-campus/blob/main/BUILDINGS.md" target="_blank" rel="noreferrer">building register</a> links each model to its sources. Most heights are estimates. Façades and roof details are approximate. Use this model for exploration only. It does not show reliable access routes.</p>
 <p>Tree cover adapted from <a href="https://registry.opendata.aws/dataforgood-fb-forestsv2/" target="_blank">Meta & WRI CHMv2</a> (2026, CC BY 4.0). Source imagery for CHM © 2016 Vantor. Elevations and mountain silhouettes adapted from the Copernicus DEM.</p>
 <p>Produced using Copernicus WorldDEM™-30 and WorldDEM™-90 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus DEM.</p>
 <p>Links on Yanyuan cards open <a href="https://sldyns.github.io/PKU-3D/?view=campus" target="_blank" rel="noreferrer">Kun Qian’s PKU-3D</a> for comparison. Its public building descriptions informed some roof shapes, façades and floor estimates. Both models use approximations. Built using Three.js and Manrope. <a href="https://github.com/brunomaletta/beida-campus" target="_blank">Source & credits</a>.</p>`
 closePops();if(!dialog.open)dialog.showModal()
}
function help(){
 const rows=[['Orbit / Explore','1 / 2'],['Move','W A S D or arrows'],['Look around','Click scene, then move mouse'],['Jump / toggle flight','Space / double-tap Space'],['Fly up or down','Space / Shift'],['Sprint','Hold R or double-tap W'],['Sneak','Hold Shift on the ground'],['Pan in Orbit','Right drag or Shift + drag'],['Zoom or move forward','Scroll or + / −'],['Map / return','M'],['Campus overview','H'],['Face north','N'],['Find a place','/'],['Release cursor or close','Esc']]
 dialog.querySelector('article').innerHTML='<h2>Explore the campus</h2>'+rows.map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'<p>In Explore, double-tap Space or press F to toggle flight. Hold Shift to land. Hold R to move faster on foot or in flight. Ctrl+W closes the browser tab.</p><p>On touchscreens, use the joystick and drag to look. Tap ↑ to jump, double-tap it to toggle flight and hold ↑ or ↓ to change altitude. Select a place in Orbit or Map to walk there.</p><button>Data & credits</button>'
 release()
 dialog.querySelector('article button').onclick=credits;closePops();dialog.showModal()
}
function limitCenter(){
 const r=data.isOld?520:760
 state.x=lim(state.x,-r,r);state.z=lim(state.z,-r,r)
}
function pan(dx,dy){
 const {mode,dist,yaw}=state
 const k=mode==='map'?1/scale():dist/innerHeight
 state.x-=k*(Math.cos(yaw)*dx-Math.sin(yaw)*dy)
 state.z-=k*(Math.sin(yaw)*dx+Math.cos(yaw)*dy)
 limitCenter();dirty=true
}
function step(horizontal,forward){
 if(state.mode==='explore')player.move(state,data,horizontal,forward)
 else{
  const k=state.mode==='map'?scale():innerHeight/state.dist
  pan(-horizontal*k,forward*k)
 }
 dirty=true
}
function zoom(power,x=innerWidth/2,y=innerHeight/2){
 interrupt()
 if(state.mode==='map'){
  const s=scale();state.zoom=lim(state.zoom*Math.exp(power),.65,14)
  const k=1/s-1/scale();state.x+=(x-innerWidth/2)*k;state.z+=(y-innerHeight/2)*k;limitCenter()
 }else if(state.mode==='orbit')state.dist=lim(state.dist*Math.exp(-power),12,2050)
 else step(0,power*(state.flying?46:9))
 dirty=true
}
function look(dx,dy){
 const orbit=state.mode==='orbit'
 state.yaw+=dx*(orbit?.005:.004)
 state.pitch=lim(state.pitch+dy*(orbit?.005:.004),orbit?.038:-1.46,1.566)
 dirty=true
}
function highlightKeys(){
 for(const b of all('#guide [data-key]'))b.classList.toggle('held',keys.has(b.dataset.key))
}
function release(){
 physicsTime=performance.now()
 player.release();pressDistance.clear()
 $('pad').firstElementChild.style.transform=''
 highlightKeys()
}
function press(k,t){
 physicsTick()
 if(['a','s','w','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))pressDistance.set(k,0)
 const toggled=player.down(state,k,t)
 if(toggled)modesUI()
 highlightKeys();dirty=true
}
// Account for input between animation frames, including a press and release
// that both arrive before the next frame on a slow GPU.
function physicsTick(){
 const now=performance.now()
 const dt=lim((now-physicsTime)/1000,0,.115)
 physicsTime=now
 for(const [k,d] of pressDistance)pressDistance.set(k,d+dt)
 if(dt>0)keysMove(dt)
}
function keyUp(k){
 if(keys.has(k)){
   physicsTick()
   const held=pressDistance.get(k)
   if(held!==undefined&&held<.035)keysMove(.035-held)
   pressDistance.delete(k)
 }
 player.up(k);highlightKeys()
}
function keysMove(dt){
 if(state.mode==='explore'){
   for(let left=dt;left>0;left-=1/90){
    const result=player.update(state,data,Math.min(left,1/90),Number($('speed').value))
    if(result.changed)dirty=true
    if(result.toggled)modesUI()
   }
 }else{
   const [h,f]=player.axes()
   if(!h&&!f)return
   const speed=state.mode==='map'?320/scale():state.dist*.6
   const k=dt*speed*(keys.has('shift')?2.75:1)/Math.max(1,Math.hypot(h,f))
   step(h*k,f*k)
 }
}
function hit(x,y){
 if(state.mode==='map'){
   const X=state.x+(x-innerWidth/2)/scale(),Z=state.z+(y-innerHeight/2)/scale()
   return data.entrances.find(g=>distance(g.center,[X,Z])<Math.max(9,9/scale()))||data.buildings.find(b=>b.rings.some(r=>inside(X,Z,r))&&!b.courts?.some(r=>inside(X,Z,r)))
 }
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
 return closest(buildings.index,ray.ray)?.object.userData.place
}
function bindPointers(el){
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{
   if(document.pointerLockElement)return
   if(document.activeElement?.matches('input,select'))document.activeElement.blur()
   interrupt();el.setPointerCapture(e.pointerId)
   pointer.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey,move:0})
   if(pointer.size>1)for(const p of pointer.values())p.move=10
 }
 el.onpointermove=e=>{
  if(document.pointerLockElement)return
  const p=pointer.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  p.move+=Math.hypot(dx,dy)
  if(pointer.size===2){
    const other=Array.from(pointer.values()).find(v=>v!==p)
    const dist=Math.hypot(other.x-p.x,other.y-p.y),next=Math.hypot(other.x-e.clientX,other.y-e.clientY)
    if(dist>3&&next>3)zoom(Math.log(next/dist),(p.x+other.x)/2,(p.y+other.y)/2)
    if(['orbit','map'].includes(state.mode))pan(dx*.5,dy*.5)
  }else if(state.mode==='map'||(p.pan&&state.mode==='orbit'))pan(dx,dy)
  else look(dx,dy)
  p.x=e.clientX;p.y=e.clientY
 }
 el.onpointerup=e=>{
  const p=pointer.get(e.pointerId);pointer.delete(e.pointerId)
  if(p&&p.move<5&&!p.pan&&e.detail<2){
   const b=state.mode==='explore'?null:hit(e.clientX,e.clientY)
   if(state.mode==='explore'&&e.pointerType==='mouse'&&e.button===0){
    try{world.requestPointerLock()?.catch(()=>note('Drag to look around'))}catch{note('Drag to look around')}
   }else if(b&&(state.mode==='orbit'||state.mode==='map'))pick(b)
   else clearPick()
  }
 }
 el.onlostpointercapture=el.onpointercancel=e=>pointer.delete(e.pointerId)
 el.onwheel=e=>{e.preventDefault();zoom(-lim(e.deltaY*(e.deltaMode?18:1),-200,200)*.0018,e.clientX,e.clientY)}
}
function controls(){
 bindPointers(world);bindPointers(plan)
 $('labels').onwheel=e=>{if(state.mode==='map')plan.onwheel(e)}
 world.ondblclick=()=>{if(state.mode==='orbit')zoom(.46)}
 document.addEventListener('mousemove',e=>{
   if(document.pointerLockElement===world&&state.mode==='explore')look(e.movementX*.60,e.movementY*.60)
 })
 document.addEventListener('pointerlockchange',()=>{
   if(document.pointerLockElement===world)note('Move the mouse to look · Esc for cursor')
   else release()
   modesUI()
 })
 window.onblur=release
 window.addEventListener('keydown',e=>{
   const k=keyName(e)
   if(dialog.open||e.metaKey||e.altKey)return
   if(k==='escape'){closePops();clearPick();interrupt();release();return}
   if(e.target===search){
    if(k==='enter')$('results').querySelector('button')?.click()
    if(k==='arrowdown'){$('results').querySelector('button')?.focus();e.preventDefault()}
    return
   }
   const explore=state.mode==='explore'
   if(e.ctrlKey){
    if(explore&&k==='control'&&!e.repeat)note('Hold R to sprint · Ctrl+W closes the tab')
    return
   }
   if(e.target.matches('select,input')&&!e.target.closest('[hidden]')&&!(explore&&/^[wasd]$/.test(k)))return
   if(k==='/'||k==='?'){
    if(document.pointerLockElement)document.exitPointerLock()
    e.preventDefault()
    if(k==='?')help()
    else{search.focus();search.select()}
    return
   }
   if(['1','2','3','m','h','n'].includes(k)){
    if(e.repeat)return
    if(k==='h')overview()
    else if(k==='n')$('compass').click()
    else changeMode(({'1':'orbit','2':'explore','3':'explore',m:'map'})[k])
    return
   }
   if(['+','=','-','_'].includes(k))zoom(k==='-'||k==='_'?-.16:.16)
   if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)||
       (explore&&['r',' ','f'].includes(k))){
    if(k!=='shift')e.preventDefault()
    if(e.repeat)return
    if(explore&&k!=='shift')closePops()
    interrupt();press(k,e.timeStamp)
   }
 })
 window.addEventListener('keyup',e=>keyUp(keyName(e)))
 const pad=$('pad')
 function drag(e){
   if(!pad.hasPointerCapture(e.pointerId))return
   const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,k=Math.max(36,Math.hypot(x,y))
   stick[0]=x/k;stick[1]=y/k
   pad.firstElementChild.style.transform='translate('+x/k*34+'px,'+y/k*34+'px)'
 }
 pad.onpointerdown=e=>{interrupt();pad.setPointerCapture(e.pointerId);drag(e)}
 pad.onpointermove=drag;pad.onlostpointercapture=()=>{stick[0]=stick[1]=0;pad.firstElementChild.style.transform=''}
 all('[data-vertical]').forEach(b=>{
   b.onpointerdown=e=>{interrupt();b.setPointerCapture(e.pointerId);press(b.dataset.vertical,e.timeStamp)}
   b.onlostpointercapture=()=>player.up(b.dataset.vertical)
 })
 $('toggleFly').onclick=()=>{press('f',performance.now());player.up('f')}
 document.addEventListener('pointerdown',e=>{
   if(!e.target.closest('header,#menus'))closePops()
 })
 $('campus').onclick=()=>toggle('sites');$('settings').onclick=()=>toggle('options')
 $('clock').onclick=()=>toggle('light')
 $('finder').onclick=()=>search.focus()
 search.onfocus=()=>{release();results()};search.oninput=results
 all('[data-campus]').forEach(b=>b.onclick=()=>{
   const campus=b.dataset.campus
   closePops()
   if(campus===data.campus)return
   $('load').hidden=false
   requestAnimationFrame(()=>requestAnimationFrame(()=>{initCampus(campus);replaceURL()}))
 })
 $('showLabels').onchange=()=>dirty=true;$('showMini').onchange=modesUI
 $('shadows').onchange=lighting;$('language').onchange=renderNames
 $('quality').onchange=()=>{
   const k=$('quality').value
   renderer.setPixelRatio(k==='Light'?.7:k==='Balanced'?1:Math.min(devicePixelRatio,1.7))
   $('shadows').checked=k!=='Light'
   resize();lighting()
 }
 $('now').onclick=()=>syncBeijing(true)
 $('hour').oninput=()=>{liveHour=false;lighting()}
 $('season').onchange=()=>{
   liveSeason=false;lighting()
   if($('season').value==='Winter')note('Winter · You can walk on the simulated ice')
 }
 $('weather').onchange=lighting
 all('[data-time]').forEach(b=>b.onclick=()=>{liveHour=false;$('hour').value=b.dataset.time;lighting()})
 $('full').onclick=async()=>{
  closePops()
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{note('Use your browser’s full-screen command')}
 }
 $('help').onclick=help;$('about').onclick=$('source').onclick=credits
 $('close').onclick=()=>dialog.close()
 $('share').onclick=async()=>{
   closePops();let url=replaceURL(true)
   try{await navigator.clipboard.writeText(url);note('Link to this view copied')}
   catch{window.prompt('Copy the view link',url)}
 }
 $('home').onclick=overview
 $('compass').onclick=()=>{interrupt();animateTo({yaw:0},380)}
 $('plus').onclick=()=>zoom(.27);$('minus').onclick=()=>zoom(-.27)
 $('expandMap').onclick=()=>changeMode('map')
 all('[data-mode]').forEach(b=>b.onclick=()=>changeMode(b.dataset.mode))
 $('tour').onclick=()=>{
  if(tour){stopTour();return}
  overview();transition=null;leg=-1;tour=performance.now();modesUI();nextStop()
 }
 window.addEventListener('resize',()=>{resize();modesUI()})
}
function replaceURL(full=false){
 const u=new URL(location.href);u.search='';u.searchParams.set('campus',data.campus)
 if(full){
   u.searchParams.set('view',state.mode)
   if(state.mode==='explore'&&state.flying)u.searchParams.set('flying','1')
   for(const k of ['x','z','yaw','pitch','dist','alt','zoom'])u.searchParams.set(k,+state[k].toFixed(4))
   if(!liveSeason)u.searchParams.set('season',$('season').value)
   if(!liveHour)u.searchParams.set('hour',$('hour').value)
   u.searchParams.set('weather',$('weather').value)
 }
 if(location.protocol==='file:'){
  u.pathname='/beida-campus/'
  return 'https://brunomaletta.github.io'+u.pathname+u.search
 }
 if(!full)history.replaceState({},'',u)
 return u.href
}
function restore(){
 const mode=params.get('view')
 for(const key of ['weather','season'])if(Array.from($(key).options).some(o=>o.value===params.get(key))){
   $(key).value=params.get(key)
   if(key==='season')liveSeason=false
 }
 if(params.has('hour')&&Number.isFinite(Number(params.get('hour')))){
  $('hour').value=params.get('hour');liveHour=false
 }
 if(!['orbit','explore','fly','walk','map'].includes(mode)){if(params.has('hour')||params.has('season')||params.has('weather'))lighting();return}
 const s=state
 if(mode==='map'){
  beforeMap={...s,...onFoot(data.start)}
  fitMap();s.yaw=0
 }
 for(const [key,min,max] of [['x',-780,780],['z',-780,780],['yaw',-1e5,1e5],['pitch',mode==='orbit'?.04:-1.46,1.57],['dist',12,2050],['alt',0,880],['zoom',.65,14]]){
  const v=Number(params.get(key))
  if(params.has(key)&&isFinite(v))s[key]=lim(v,min,max)
 }
 if(mode==='walk'||mode==='fly'||mode==='explore'){
   s.flying=mode==='fly'||params.get('flying')==='1'
   s.vy=0;s.sneak=false
   const floor=data.support(s.x,s.z,s.alt-eye)
   if(s.flying)s.alt=Math.max(s.alt,eye+.5,Number.isFinite(floor)?eye+floor+.3:0)
   else if(Number.isFinite(floor))s.alt=eye+floor
   else{[s.x,s.z]=data.clear(s.x,s.z);s.alt=eye}
   s.mode='explore'
 }else s.mode=mode
 modesUI();lighting()
}
function nextStop(){
 leg=(leg+1)%7
 const p=data.landmarks[leg], [x,z]=p.center
 animateTo({x,z,dist:p.radius*2.5+120,yaw:leg*.86-.38,pitch:.45,alt:(p.height||0)*.38},2800)
 tour=performance.now();note(p.name,5000)
}
function loop(t){
 const dt=lim((t-lastTime)/1000,0,.09);lastTime=t
 if(tour){
   if(t-tour>6400)nextStop()
   if(!transition){state.yaw+=dt*.095;dirty=true}
 }
 advance(t);physicsTick()
 if(dirty||(state.mode!=='map'&&['Rain','Snow'].includes($('weather').value))){
   if(state.mode==='map')displayPlan()
   else{
    cameraUpdate();buildings.updateTrees(camera.position);env.update(camera,t/1000);renderer.render(scene,camera)
    $('compass').querySelector('svg').style.transform='rotate('+(-state.yaw)+'rad)'
    labels();locator()
   }
   dirty=false;$('load').hidden=true
 }
 requestAnimationFrame(loop)
}
function startupFailed(err){
 console.error(err)
 const message=document.createElement('b'),retry=document.createElement('button')
 message.setAttribute('role','alert')
 message.textContent=renderer
   ?'Could not open the campus. If this keeps happening, try another browser.'
   :'Could not start the 3D viewer. Check that your browser supports WebGL 2.'
 retry.textContent='Try again'
 retry.onclick=()=>location.reload()
 $('load').replaceChildren(message,retry)
 $('load').hidden=false
}
try{
 renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
 syncBeijing()
 setInterval(()=>syncBeijing(),5000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncBeijing()})
 const requested=params.get('campus')
 const campus=requested==='200'||requested==='old'?'200':['new','xinyanyuan'].includes(requested)?'new':'yanyuan'
 resize();initCampus(campus,params);restore();controls()
 const entrance=data.entrances.find(g=>g.key===params.get('gate')+'-gate')
 const requestedBuilding=data.buildings.find(b=>String(b.id)===params.get('building'))
 if(entrance)walkTo(entrance)
 else if(params.get('place')==='library')walkTo(data.buildings.find(b=>b.name==='Library'))
 else if(data.isMain&&params.get('place')==='boya')walkTo(data.buildings.find(b=>b.boya))
 else if(requestedBuilding&&!params.has('view'))pick(requestedBuilding)
 // The first frame runs after the synchronous startup handler has returned.
 requestAnimationFrame(t=>{
   try{loop(t)}catch(err){startupFailed(err)}
 })
}catch(err){startupFailed(err)}
