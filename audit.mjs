import { build } from 'esbuild'
import {writeFileSync} from 'node:fs'
import {records} from './src/records.js'

// Generate the reference list from the data that the viewer actually uses.
const bundle=await build({entryPoints:['src/geography.js'],bundle:true,write:false,format:'esm'})
const {geography}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const site='https://brunomaletta.github.io/beida-campus/'
const osm='https://www.openstreetmap.org/'
const rows=[
 '# Campus building register','',
 'Open a building name to inspect its model in daylight. Select **Walk here** for a ground view. The [east entrance of Yanyuan Library]('+site+'?campus=yanyuan&place=library&hour=9.3&season=Autumn) also has a dedicated walking view.','',
 'Each row covers one mapped building outline, sometimes containing multiple wings. The [West Gate]('+osm+'way/226703926) has a separate gate model. The register covers the data in this repository. It is not an inventory certified by PKU.','',
 'Floors count above-ground levels. For a stepped building the table shows the maximum recorded floor count and highest modeled section. Height is in metres above the local foundation. An asterisk marks an estimate. A reported height can refer to a design or map record. It does not establish the as-built dimensions. See the [model notes](README.md#what-the-model-represents) for the assumptions behind the façades and roofs.','',
 'The map links identify the outlines and their individual sections. Other records are linked separately where used. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.',''
]
for(const campus of ['yanyuan','new','200']){
 const {name,buildings}=geography(campus)
 const heights=buildings.filter(b=>b.measured).length
 const levels=buildings.filter(b=>b.levelSource).length
 const matched=buildings.filter(b=>b.comparisons?.length).length
 if(matched)console.log('Comparison links for',matched,'outlines. Exterior adjustments for',buildings.filter(b=>b.reviewed).length)
 console.log(name,'path endpoints',buildings.reduce((n,b)=>n+b.doors.length,0),'at',buildings.filter(b=>b.doors.length).length,'buildings')
 console.log(name,buildings.length,'heights',heights,'floor counts',levels)
 rows.push('## '+name,'',buildings.length+' outlines, '+heights+' with recorded heights and '+levels+' with recorded floor counts.','')
 if(matched)rows.push('The last column links '+matched+' outlines to [Kun Qian’s PKU-3D](https://sldyns.github.io/PKU-3D/?view=campus). Footprints share a map feature or outer boundary. Wing numbers correspond to the numbered map sections. A complex link shows the surrounding building. Landmark links use a distinctive name. A dash means no confident match. Names and dimensions can differ. An asterisk also covers secondary reports from the public viewer.','')
 rows.push('| Building | Floors | Height (m) | Sections | Sources |'+(matched?' PKU-3D |':''),'| --- | ---: | ---: | ---: | --- |'+(matched?' --- |':''))
 for(const b of buildings){
   const record=records[b.id]
   const url=site+'?campus='+campus+'&building='+b.id+'&hour=9.3&season=Autumn'
   const links=['[Map]('+osm+(b.relation?'relation/':'way/')+b.id+')']
   if(record)links.push('['+(record.inferred?'Estimate basis':'Record')+']('+record.url+')')
   if(record?.photos)links.push('[PKU site plan and photographs]('+record.photos+')')
   if(record?.match)links.push('[Matching floor area]('+record.match+')')
   if(record?.levelUrl)links.push('[Floors]('+record.levelUrl+')')
   if(b.boya)links.push('[Photographs](https://www.pku.org.cn/info/1210/5036.htm)')
   if(b.yanyuanLibrary)links.push('[East wing](https://www.chinaasc.org.cn/news/127792.html)')
   for(const [i,p] of b.parts.entries())links.push('['+(i+1)+']('+osm+'way/'+p.id+')')
   const floors=b.xinyanLibrary?'7, locally 9':b.floors+(b.levelSource?'':'\\*')
   const height=b.measured?b.height:Math.round(b.height*10)/10+'\\*'
   const label=[b.name,b.zh].filter(Boolean).join(' · ').replaceAll('|','\\|')
   const comparisons=b.comparisons?.map(l=>'['+l.label+']('+l.url+')').join(' ')||'–'
   rows.push('| ['+label+']('+url+') | '+floors+' | '+height+' | '+(b.parts.length||'–')+' | '+links.join(' ')+' |'+(matched?' '+comparisons+' |':''))
 }
 rows.push('')
}
writeFileSync('BUILDINGS.md',rows.join('\n'))
