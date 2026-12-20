// Keep the viewer on Beijing time even when opened in a different time zone.
const formatter=new Intl.DateTimeFormat('en-GB',{
 timeZone:'Asia/Shanghai',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'
})
export function beijing(date=new Date()){
 const fields=Object.fromEntries(formatter.formatToParts(date).map(p=>[p.type,Number(p.value)]))
 const {year,month,day}=fields,start=Date.UTC(year,0,1)
 return {
  angle:2*Math.PI*(Date.UTC(year,month-1,day)-start)/(Date.UTC(year+1,0,1)-start),
  hour:fields.hour+fields.minute/60,
  season:month===12||month<=2?'Winter':month<=5?'Spring':month<=8?'Summer':'Autumn'
 }
}
export function clockText(hour){
 const minutes=Math.max(0,Math.min(1439,Math.round(hour*60)))
 return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
}

// Approximate local solar direction from NOAA's General Solar Position Calculations.
// The scene uses east, up, south. China's standard meridian is 120° east.
export function sunAt([lon,lat],dayAngle,hour){
 const {sin,cos,PI,acos}=Math,rad=PI/180
 const g=dayAngle,phi=lat*rad
 const offset=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
 const decl=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
 const noon=12-(offset+4*(lon-120))/60
 const ha=(hour-noon)*15*rad
 const span=acos((cos(90.833*rad)-sin(phi)*sin(decl))/(cos(phi)*cos(decl)))/(15*rad)
 return {
  east:-cos(decl)*sin(ha),
  up:sin(phi)*sin(decl)+cos(phi)*cos(decl)*cos(ha),
  south:sin(phi)*cos(decl)*cos(ha)-cos(phi)*sin(decl),
  dawn:noon-span,dusk:noon+span
 }
}
export function seasonAngle(season){
 return 2*Math.PI*({Spring:104,Summer:195,Autumn:287,Winter:14}[season])/365
}
