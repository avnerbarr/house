// Run from A01 with esbuild 0.25.12 and three 0.170.0 available.
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const source=read('src/main.js').replace(/const \[data,items\][\s\S]*?\}\)\);/,
  ()=>'const data='+read('data/structure.json')+',items='+read('data/furniture.json')+';');
const tools=process.argv.includes('--compact')?require('node:module').createRequire(__dirname+'/render-tools/package.json'):require;
const js=tools('esbuild').buildSync({
  stdin:{contents:source,resolveDir:__dirname+'/src'},bundle:true,minify:true,write:false,
  nodePaths:[require('node:path').resolve(tools.resolve('three'),'../../..')]
}).outputFiles[0].text;
const option=process.argv.includes('--compact')?'C':process.argv.includes('--original')?'A':'B';
const output={A:'Two-Blocks',B:'Olive-Court',C:'Olive-Court-C'};
fs.writeFileSync('../'+output[option]+'.html',read('index.html')
  .replace('<body>',`<body data-option="${option}">`)
  .replace(/<link rel="stylesheet".*\n<script id="libraries">[\s\S]*?<\/script>/,()=>'<style>'+read('styles.css')+'</style>')
  .replace(/<script type="module".*/,()=>'<script>'+js+'</script>'));
