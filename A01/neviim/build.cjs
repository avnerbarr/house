const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const tools=require('node:module').createRequire(path.resolve('../render-tools/package.json'))
const code=tools('esbuild').buildSync({entryPoints:['house.js'],bundle:true,minify:true,write:false,
 nodePaths:[path.resolve('../render-tools/node_modules')]}).outputFiles[0].text
fs.writeFileSync('../../HaNeviim-30.html',fs.readFileSync('index.html','utf8').replace('/*bundle*/',()=>code.replaceAll('</script','<\\/script')))
