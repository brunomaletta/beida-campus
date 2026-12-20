import './audit.mjs'
import { build } from 'esbuild'
import { readFileSync as read, writeFileSync as write } from 'node:fs'
const script = await build({entryPoints:['src/app.js'],bundle:true,write:false,format:'iife',legalComments:'inline',target:'es2020',minify:true})
const font = read('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2').toString('base64')
const css = read('src/style.css','utf8').replace('MANROPE',font)
const licenses = ['three','@fontsource-variable/manrope'].map(dep=>read('node_modules/'+dep+'/LICENSE','utf8')).join('\n')
write('index.html',read('src/index.html','utf8').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>script.outputFiles[0].text.replaceAll('</script','<\\/script')).replace('<!--LICENSES-->',()=> '<!--\n'+licenses+'\n-->'))
