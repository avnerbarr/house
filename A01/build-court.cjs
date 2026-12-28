// Run from A01 with esbuild 0.25.12 and three 0.170.0 available.
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const alternate=process.argv.find(a=>/^--[LMNOPQRS]$/.test(a))?.slice(2);
const rear=alternate|| (process.argv.includes('--large-court')?'J':process.argv.includes('--large-living')?'K':null);
const patio=rear||process.argv.includes('--patio');
const stepped=patio||process.argv.includes('--stepped');
const gallery=process.argv.includes('--gallery');
const wide=process.argv.includes('--wide');
const unit=stepped||gallery||wide||process.argv.includes('--unit');
const open=process.argv.includes('--open');
const compact=open||process.argv.includes('--compact');
const source=read('src/main.js')
  .replace("const asset=name=>'./data/finishes/'+name;",line=>{
    if(!compact&&!unit)return line;
    const assets={};
    for(const name of fs.readdirSync('data/finishes').sort()){
      if(name.endsWith('.webp'))assets[name]='data:image/webp;base64,'+fs.readFileSync('data/finishes/'+name).toString('base64');
    }
    return 'const assets='+JSON.stringify(assets)+',asset=name=>assets[name];';
  })
  .replace(/const props=.*;/,line=>compact&&!open?line:'const props=null;')
  .replace(/const bake=.*;/,compact?"const bake=import('./irradiance"+(open?'D':'')+".js');":"const bake=null;")
  .replace("import {indirect} from './indirect.js';",line=>compact?line:'const indirect=()=>{};').replace(/const \[data,items\][\s\S]*?\}\)\);/,
  ()=>'const data='+read('data/structure.json')+',items='+read('data/furniture.json')+';');
const tools=compact||unit?require('node:module').createRequire(__dirname+'/render-tools/package.json'):require;
const js=tools('esbuild').buildSync({
  stdin:{contents:source,resolveDir:__dirname+'/src'},bundle:true,minify:true,write:false,
  nodePaths:[require('node:path').resolve(tools.resolve('three'),'../../..')]
}).outputFiles[0].text;
const option=rear|| (patio?'I':stepped?'H':gallery?'G':wide?'F':unit?'E':open?'D':compact?'C':process.argv.includes('--original')?'A':'B');
const output={A:'Two-Blocks',B:'Olive-Court',C:'Olive-Court-C',D:'Olive-Court-D',E:'Olive-Court-E',F:'Olive-Court-F',G:'Olive-Court-G',H:'Olive-Court-H',I:'Olive-Court-I',J:'Olive-Court-J',K:'Olive-Court-K'};
fs.writeFileSync('../'+(output[option]??'Olive-Court-'+option)+'.html',read('index.html')
  .replace('<body>',`<body data-option="${option}">`)
  .replace(/<link rel="stylesheet".*\n<script id="libraries">[\s\S]*?<\/script>/,()=>'<style>'+read('styles.css')+'</style>')
  .replace(/<script type="module".*/,()=>'<script>'+js+'</script>'));
